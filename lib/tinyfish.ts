import { configDotenv } from "dotenv";
configDotenv({ path: ".env.local" });

const apiKey = process.env.TINYFISH_API_KEY;
if (!apiKey) {
  throw new Error("TINYFISH_API_KEY is not set. Copy .env.example to .env.local and add your key.");
}

export interface RunTinyFishParams {
  url: string;
  goal: string;
  browserProfile?: "lite" | "stealth";
  countryCode?: string;
  timeoutMs?: number;
}

function extractResult(event: Record<string, unknown>): { value: unknown; field: string } | null {
  // Check top-level fields first
  for (const field of ["result", "output"] as const) {
    if (field in event) return { value: event[field], field: `event.${field}` };
  }
  // Then nested under event.data
  const data = event.data;
  if (data !== null && typeof data === "object") {
    const d = data as Record<string, unknown>;
    if ("result" in d) return { value: d.result, field: "event.data.result" };
    if ("output" in d) return { value: d.output, field: "event.data.output" };
    // event.data itself as fallback
    return { value: data, field: "event.data" };
  }
  return null;
}

function unwrapResult(value: unknown, path: string): { value: unknown; path: string } {
  // Already an array — done
  if (Array.isArray(value)) {
    return { value, path: `${path} -> array(${value.length})` };
  }

  // String: strip markdown fences, then try JSON.parse, then recurse
  if (typeof value === "string") {
    let cleaned = value.trim();
    // Strip ```json ... ``` or ``` ... ``` fences
    cleaned = cleaned
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
    if (cleaned.startsWith("{") || cleaned.startsWith("[")) {
      try {
        const parsed = JSON.parse(cleaned);
        return unwrapResult(parsed, `${path} -> json-parsed`);
      } catch {
        console.error(
          `[tinyfish] JSON.parse failed after fence-strip. First 200 chars: ${cleaned.slice(0, 200)}`
        );
      }
    }
    return { value, path };
  }

  // Object with a single "result" or "output" key — unwrap one level
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>;
    for (const key of ["result", "output"] as const) {
      if (key in obj) {
        return unwrapResult(obj[key], `${path} -> .${key}`);
      }
    }
  }

  return { value, path };
}

export async function runTinyFish(params: RunTinyFishParams): Promise<unknown> {
  const {
    url,
    goal,
    browserProfile = "lite",
    countryCode,
    timeoutMs = 240_000,
  } = params;

  const body: Record<string, unknown> = {
    url,
    goal,
    browser_profile: browserProfile,
  };

  if (countryCode) {
    body.proxy_config = { enabled: true, country_code: countryCode };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const startMs = Date.now();

  function elapsed(): string {
    return ((Date.now() - startMs) / 1000).toFixed(1) + "s";
  }

  let response: Response;
  try {
    response = await fetch("https://agent.tinyfish.ai/v1/automation/run-sse", {
      method: "POST",
      headers: {
        "X-API-Key": apiKey!,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    if ((err as Error).name === "AbortError") {
      throw new Error(`[tinyfish] Timed out after ${timeoutMs}ms for URL: ${url}`);
    }
    throw new Error(`[tinyfish] Request failed for URL: ${url} — ${(err as Error).message}`);
  }

  if (!response.ok) {
    clearTimeout(timer);
    throw new Error(`[tinyfish] HTTP ${response.status} for URL: ${url}`);
  }

  if (!response.body) {
    clearTimeout(timer);
    throw new Error(`[tinyfish] No response body for URL: ${url}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let terminalResult: unknown = undefined;
  let gotTerminal = false;
  const loggedUrls = new Set<string>();

  // Track event counts for end-of-stream diagnostics
  const eventCounts = new Map<string, number>();

  // Heartbeat: log if no SSE data arrives for 20s
  let lastEventAt = Date.now();
  const heartbeat = setInterval(() => {
    if (Date.now() - lastEventAt >= 20_000) {
      console.error(`[tinyfish ${elapsed()}] no events for 20s, still waiting...`);
      lastEventAt = Date.now();
    }
  }, 5_000);

  try {
    outer: while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      lastEventAt = Date.now();
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const raw = line.slice("data:".length).trim();
        if (!raw) continue;

        let event: Record<string, unknown>;
        try {
          event = JSON.parse(raw) as Record<string, unknown>;
        } catch {
          continue;
        }

        lastEventAt = Date.now();
        const type = ((event.type as string | undefined) ?? "unknown").toUpperCase();

        // Track for diagnostics
        eventCounts.set(type, (eventCounts.get(type) ?? 0) + 1);

        const step = event.step !== undefined ? ` step=${event.step}` : "";
        const action =
          typeof event.action === "string" ? ` action=${JSON.stringify(event.action)}` : "";
        console.error(`[tinyfish ${elapsed()}] event=${type}${step}${action}`);

        // Log screenshot/live URLs once each
        for (const field of ["screenshot_url", "live_url"] as const) {
          const val = event[field];
          if (typeof val === "string" && !loggedUrls.has(val)) {
            loggedUrls.add(val);
            console.error(`[tinyfish ${elapsed()}] ${field}: ${val}`);
          }
        }

        // Terminal: success
        if (type === "COMPLETE" || type === "COMPLETED") {
          console.error(`[tinyfish ${elapsed()}] raw COMPLETE event: ${JSON.stringify(event)}`);
          const extracted = extractResult(event);
          if (extracted) {
            console.error(`[tinyfish ${elapsed()}] result extracted from ${extracted.field}`);
            const unwrapped = unwrapResult(extracted.value, extracted.field);
            console.error(`[tinyfish ${elapsed()}] unwrapped: ${unwrapped.path}`);
            terminalResult = unwrapped.value;
          } else {
            terminalResult = null;
          }
          gotTerminal = true;
          break outer;
        }

        // Terminal: failure
        if (type === "FAILED" || type === "ERROR") {
          console.error(`[tinyfish ${elapsed()}] raw: ${JSON.stringify(event)}`);
          throw new Error(
            `[tinyfish] Agent ${type} for URL: ${url} — ${JSON.stringify(event)}`
          );
        }
      }
    }
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      throw new Error(`[tinyfish] Timed out after ${timeoutMs}ms for URL: ${url}`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
    clearInterval(heartbeat);
    reader.releaseLock();
  }

  if (!gotTerminal) {
    const summary = [...eventCounts.entries()]
      .map(([t, n]) => (n > 1 ? `${t} x${n}` : t))
      .join(", ");
    throw new Error(
      `[tinyfish] Stream ended without terminal event for URL: ${url}. Events seen: ${summary || "none"}`
    );
  }

  return terminalResult;
}
