import { z } from "zod";

export const SearchFiltersSchema = z.object({
  minRent: z.number().int().default(8000),
  maxRent: z.number().int().default(18000),
  minArea: z.number().int().optional(),
  furnished: z.enum(["Y", "N", "P"]).optional(),
});
export type SearchFilters = z.infer<typeof SearchFiltersSchema>;

export const ListingSchema = z.object({
  source: z.enum(["28hse", "spacious", "squarefoot", "centaline"]),
  source_id: z.string(),
  building: z.string(),
  district: z.string(),
  address: z.string().nullable(),
  rent_hkd: z.number().int(),
  area_sqft: z.number().int().nullable(),
  bedrooms: z.number().int().nullable(),
  floor: z.string().nullable(),
  furnished: z.enum(["Y", "N", "P"]).nullable(),
  agent: z.string().nullable(),
  phone: z.string().nullable(),
  url: z.string().url(),
  photo: z.string().url().nullable(),
  scraped_at: z.string(),
});
export type Listing = z.infer<typeof ListingSchema>;
