import { runTinyFish } from "../tinyfish.js";
import { ListingSchema } from "../schema.js";
import type { Listing, SearchFilters } from "../schema.js";
import type { SiteAdapter } from "./types.js";

async function runOne(
  adapter: SiteAdapter,
  filters: SearchFilters,
  label: string,
  url: string
): Promise<Listing[]> {
  const raw = await runTinyFish({
    url,
    goal: adapter.buildGoal(filters, { label }),
    browserProfile: adapter.browserProfile,
  });

  if (!Array.isArray(raw)) {
    const preview = JSON.stringify(raw);
    const truncated = preview.length > 300 ? preview.slice(0, 300) + "…" : preview;
    throw new Error(
      `[${adapter.id}/${label}] Expected array response, got ${typeof raw}: ${truncated}`
    );
  }

  const listings: Listing[] = [];
  for (const item of raw) {
    try {
      const listing = ListingSchema.parse({
        ...item,
        source: adapter.id,
        scraped_at: new Date().toISOString(),
      });
      listings.push(listing);
    } catch (err) {
      console.warn(`[${adapter.id}/${label}] Skipping invalid listing:`, (err as Error).message, item);
    }
  }

  console.error(`[${adapter.id}/${label}] ${listings.length} valid listing(s)`);
  return listings;
}

export async function runAdapter(
  adapter: SiteAdapter,
  filters: SearchFilters
): Promise<Listing[]> {
  const targets = adapter.urls(filters);

  const results = await Promise.allSettled(
    targets.map(({ label, url }) => runOne(adapter, filters, label, url))
  );

  let succeeded = 0;
  let failed = 0;
  const all: Listing[] = [];

  for (let i = 0; i < results.length; i++) {
    const result = results[i]!;
    const { label, url } = targets[i]!;
    if (result.status === "fulfilled") {
      succeeded++;
      all.push(...result.value);
    } else {
      failed++;
      console.warn(`[${adapter.id}] FAILED ${label} (${url}):`, result.reason);
    }
  }

  console.error(
    `[${adapter.id}] fan-out complete: ${targets.length} URLs, ${succeeded} succeeded, ${failed} failed, ${all.length} listings total.`
  );

  return all;
}
