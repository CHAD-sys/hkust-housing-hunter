# Architecture

## System Diagram

```
Browser
  │
  │  POST /api/search {minRent, maxRent}
  │  ← SSE stream (text/event-stream)
  │
Next.js App Router (Node.js runtime)
  │
  ├── app/api/search/route.ts
  │     Reads filters → calls adapter.urls()
  │     Fans out N runTinyFish() calls in parallel (Promise.allSettled)
  │     Emits SSE events as each URL settles:
  │       start | url_progress | url_done | url_failed | listings_batch | complete
  │
  └── lib/
        tinyfish.ts      SSE client → agent.tinyfish.ai/v1/automation/run-sse
        sources/
          types.ts       SiteAdapter interface
          28hse.ts       5 district URLs + goal prompt builder
          adapt.ts       runAdapter: fan-out + Zod validation per listing
        schema.ts        SearchFiltersSchema, ListingSchema (Zod)
        dedupe.ts        Stable dedup by (building|area_sqft|rent_hkd)
```

## Component Table

| File | Role |
|------|------|
| `lib/tinyfish.ts` | Low-level TinyFish SSE client. Handles streaming, unwrapping, markdown fence stripping, heartbeat logging, timeout. |
| `lib/schema.ts` | Zod schemas: `SearchFilters`, `Listing`. Single source of truth for all adapters. |
| `lib/sources/types.ts` | `SiteAdapter` interface — `urls()` + `buildGoal()`. Each site is one file. |
| `lib/sources/28hse.ts` | 28hse adapter: 5 pre-filtered district URLs, concise per-district goal prompt. |
| `lib/sources/adapt.ts` | `runAdapter()` — calls TinyFish per URL, validates with Zod, returns `Listing[]`. |
| `lib/dedupe.ts` | `dedupeListings()` — removes cross-URL duplicates, stable (keeps first seen). |
| `app/api/search/route.ts` | Next.js POST route. Emits SSE as agents complete. Handles client disconnect. |
| `app/page.tsx` | Client component. Reads SSE, drives log + table state. |
| `components/AgentLog.tsx` | Terminal-style live log panel with color-coded event types. |
| `components/ListingsTable.tsx` | Sortable listings table with photo thumbnails and "View" links. |
| `components/SearchForm.tsx` | Min/max rent form with disabled state during search. |

## Data Flow

```
TinyFish agent (HK proxy)
  └─ browses 28hse district page
  └─ extracts up to 10 listings
  └─ returns COMPLETE event with result: { result: [...] }
        │
        ▼
lib/tinyfish.ts
  └─ parses SSE stream
  └─ unwraps double-wrapped result
  └─ strips markdown fences if present
  └─ returns unknown[]
        │
        ▼
app/api/search/route.ts
  └─ validates each item with ListingSchema.parse()
  └─ emits listings_batch SSE to browser
  └─ after all URLs settle: dedupes, emits complete
        │
        ▼
app/page.tsx
  └─ appends to listings state → re-renders table
  └─ appends to logLines state → re-renders agent log
```
