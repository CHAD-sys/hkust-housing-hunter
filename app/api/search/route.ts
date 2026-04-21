export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { type NextRequest } from "next/server";
import { adapter28hse } from "../../../lib/sources/28hse";
import { runTinyFish } from "../../../lib/tinyfish";
import { ListingSchema, SearchFiltersSchema } from "../../../lib/schema";
import { dedupeListings } from "../../../lib/dedupe";
import type { Listing } from "../../../lib/schema";

export async function POST(req: NextRequest) {
  let filters: ReturnType<typeof SearchFiltersSchema.parse>;
  try {
    const body = await req.json();
    filters = SearchFiltersSchema.parse(body);
  } catch {
    return new Response(JSON.stringify({ error: "Invalid filters" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const signal = req.signal;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      function emit(event: object) {
        if (signal.aborted) return;
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      }

      const targets = adapter28hse.urls(filters);
      emit({ type: "start", totalUrls: targets.length, filters });

      const startMs = Date.now();
      const allListings: Listing[] = [];

      await Promise.allSettled(
        targets.map(async ({ label, url }) => {
          emit({ type: "url_progress", label, url, status: "running" });
          const urlStart = Date.now();

          try {
            if (signal.aborted) return;

            const raw = await runTinyFish({
              url,
              goal: adapter28hse.buildGoal(filters, { label }),
              browserProfile: adapter28hse.browserProfile,
            });

            if (!Array.isArray(raw)) {
              const preview = JSON.stringify(raw);
              throw new Error(
                `Expected array, got ${typeof raw}: ${preview.slice(0, 200)}`
              );
            }

            const listings: Listing[] = [];
            for (const item of raw) {
              try {
                listings.push(
                  ListingSchema.parse({
                    ...item,
                    source: adapter28hse.id,
                    scraped_at: new Date().toISOString(),
                  })
                );
              } catch {
                // skip items that don't match schema
              }
            }

            for (const l of listings) allListings.push(l);

            emit({ type: "url_done", label, listingsCount: listings.length, elapsedMs: Date.now() - urlStart });
            emit({ type: "listings_batch", listings });
          } catch (err) {
            emit({ type: "url_failed", label, error: (err as Error).message });
          }
        })
      );

      if (!signal.aborted) {
        const unique = dedupeListings(allListings);
        emit({
          type: "complete",
          totalListings: allListings.length,
          uniqueListings: unique.length,
          elapsedMs: Date.now() - startMs,
        });
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
