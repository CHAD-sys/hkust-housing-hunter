import type { Listing } from "./schema.js";

export function dedupeListings(listings: Listing[]): Listing[] {
  const seen = new Set<string>();
  const out: Listing[] = [];

  for (const listing of listings) {
    const key =
      listing.area_sqft != null
        ? `${listing.building.toLowerCase()}|${listing.area_sqft}|${listing.rent_hkd}`
        : `${listing.building.toLowerCase()}|${listing.rent_hkd}`;

    if (!seen.has(key)) {
      seen.add(key);
      out.push(listing);
    }
  }

  const removed = listings.length - out.length;
  console.error(`[dedupe] ${listings.length} in, ${out.length} out, ${removed} duplicates removed`);
  return out;
}
