# HKUST Housing Hunter — Hackathon Pitch

**One sentence:** We built a rental aggregator for HKUST students that uses 5 parallel TinyFish agents to scrape live listings across Hong Kong's property sites and surfaces them in a real-time streaming UI.

## The problem

HKUST's housing situation is rough. PG admits and exchange students can't get hall. Hong Kong rental listings are fragmented across 8+ sites, none of them have an API, all of them are JS-rendered and bot-protected, and the same flat appears on 4 sites at 3 different prices. Nobody sorts by commute time to Clear Water Bay.

## The demo (live)

1. Open http://localhost:3000
2. Set budget: HKD 8,000 – 18,000
3. Click **Search**
4. Watch 5 agents fan out across Tseung Kwan O, Hang Hau, Po Lam, Tiu Keng Leng, LOHAS Park in real time — the agent log shows each one working
5. Listings stream into the table as each district completes
6. ~90 seconds later: sortable, deduplicated inventory you couldn't get any other way

## Why this is only possible with TinyFish

Every HK property site is a JS-rendered, filter-heavy, anti-bot mess. 28hse requires clicking district dropdowns, applying rent filters, and scrolling paginated results. There is no API. The only path to real-time inventory is real browser agents. TinyFish handles the browsing, proxies, and session management — we just wrote goal prompts.

## What we built in 24 hours

- Zod schema shared across all adapters (type-safe end-to-end)
- Per-district URL fan-out with `Promise.allSettled` — one timeout doesn't kill the run
- SSE streaming from Next.js API route to browser — users see agents working live
- Stable dedup by (building + area + rent) so the same flat doesn't appear 4 times
- Graceful error handling per URL with full logging

## What's next (if we get in)

- **Spacious, Squarefoot, Centaline** — adapters are a 50-line drop-in
- **Real commute time** via Citymapper agent: for each listing, an agent fetches the actual transit time to HKUST. This is the killer feature — no other tool does it
- **Mapbox** with HKUST pinned and listings colored by commute bucket
- **Telegram bot**: "alert me when a 2BR under 15k appears in Hang Hau"

## Built for
TinyFish $2M Pre-Accelerator Hackathon, April 2026.
