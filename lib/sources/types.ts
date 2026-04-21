import type { SearchFilters, Listing } from "../schema.js";

export interface SiteAdapter {
  id: Listing["source"];
  urls: (filters: SearchFilters) => { label: string; url: string }[];
  browserProfile?: "lite" | "stealth";
  buildGoal: (filters: SearchFilters, context: { label: string }) => string;
}
