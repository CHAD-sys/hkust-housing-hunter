import { adapter28hse } from "../lib/sources/28hse.js";
import { runAdapter } from "../lib/sources/adapt.js";
import { dedupeListings } from "../lib/dedupe.js";
import { SearchFiltersSchema } from "../lib/schema.js";
import type { Listing } from "../lib/schema.js";

const filters = SearchFiltersSchema.parse({ minRent: 8000, maxRent: 18000 });

console.error(`[test] Starting 28hse fan-out at ${new Date().toISOString()}`);
console.error(`[test] URLs:`);
for (const { label, url } of adapter28hse.urls(filters)) {
  console.error(`  ${label}: ${url}`);
}

const t0 = Date.now();
const raw = await runAdapter(adapter28hse, filters);
const listings = dedupeListings(raw);
const elapsed = ((Date.now() - t0) / 1000).toFixed(1);

console.error(`[test] Completed in ${elapsed}s — ${listings.length} unique listing(s)`);

// Breakdown by district
const byDistrict = new Map<string, number>();
for (const l of listings) {
  byDistrict.set(l.district, (byDistrict.get(l.district) ?? 0) + 1);
}
console.error("\n[test] By district:");
for (const [district, count] of [...byDistrict.entries()].sort()) {
  console.error(`  ${district}: ${count}`);
}

// Top 5 cheapest
const top5 = [...listings].sort((a, b) => a.rent_hkd - b.rent_hkd).slice(0, 5);
console.error("\n[test] Top 5 cheapest:");
console.error("  Rent (HKD) | Area (sqft) | Building              | District");
console.error("  -----------|-------------|------------------------|------------------");
for (const l of top5) {
  const rent = String(l.rent_hkd).padStart(10);
  const area = (l.area_sqft != null ? String(l.area_sqft) : "—").padStart(11);
  const building = l.building.slice(0, 22).padEnd(22);
  const district = l.district;
  console.error(`  ${rent} | ${area} | ${building} | ${district}`);
}

console.log(JSON.stringify(listings, null, 2));
