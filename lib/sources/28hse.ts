import type { SiteAdapter } from "./types.js";
import type { SearchFilters } from "../schema.js";

export const adapter28hse: SiteAdapter = {
  id: "28hse",
  browserProfile: "lite",

  urls: (_filters: SearchFilters) => [
    { label: "Tseung Kwan O", url: "https://www.28hse.com/en/rent/district-tseungkwano" },
    { label: "Hang Hau",      url: "https://www.28hse.com/en/rent/district-hanghau" },
    { label: "Po Lam",        url: "https://www.28hse.com/en/rent/district-polam" },
    { label: "Tiu Keng Leng", url: "https://www.28hse.com/en/rent/district-tiukengleng" },
    { label: "LOHAS Park",    url: "https://www.28hse.com/en/rent/district-lohaspark" },
  ],

  buildGoal: (filters: SearchFilters, { label }: { label: string }): string =>
    `The page is already filtered to district: ${label}. Extract up to 10 rental listings with rent between HKD ${filters.minRent} and HKD ${filters.maxRent}. Skip sale-only listings. Return JSON array only, schema: [{"source_id":"string","building":"string","district":"${label}","address":"string|null","rent_hkd":integer,"area_sqft":integer|null,"bedrooms":integer|null,"floor":"string|null","furnished":"Y"|"N"|"P"|null,"agent":"string|null","phone":"string|null","url":"absolute-https-url","photo":"url|null"}]. rent_hkd must be a plain integer (e.g. 12000 not "$12,000"). url must be absolute https://. No commentary.`,
};
