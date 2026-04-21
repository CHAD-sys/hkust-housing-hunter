# HKUST Housing Hunter

Agent-powered rental aggregator for HKUST students. Built on TinyFish.

## The problem
HKUST housing is painful. PG students and late-admits can't get hall, Hong Kong rental listings are scattered across 8+ sites, and none sort by real commute time to campus. Same flat appears on 4 sites at 3 different prices.

## What this does
Enter your budget. 5 TinyFish agents fan out in parallel across HKUST's catchment districts on 28Hse (Tseung Kwan O, Hang Hau, Po Lam, Tiu Keng Leng, LOHAS Park), extract live inventory, deduplicate, and present a sortable table. Runs in ~90 seconds.

## Architecture
- 5 parallel TinyFish agents, one per district URL
- Shared Zod schema for type-safe listings across sources
- Graceful per-URL failure — one timeout doesn't kill the run
- SSE streaming from backend to frontend so users see agents working live
- Stable dedup by (building + area + rent) hash

## Tech stack
Next.js 15 · TypeScript · Tailwind · TinyFish web agents

## Why TinyFish
Every HK property site is a JS-rendered, filter-heavy, bot-protected mess. There is no "HK property API." The only way to build this is with real browser agents. TinyFish handles the browsing, proxies, and retries so we just wrote the goal prompts.

## Roadmap
- Add Spacious, Squarefoot, Centaline (adapters are drop-in)
- Real commute time per listing via Citymapper agent (the killer feature)
- Mapbox view with HKUST pinned, listings colored by commute
- Telegram bot for "new listing matching your filter"

## Run locally
1. `cp .env.example .env.local` and add your TINYFISH_API_KEY
2. `npm install`
3. `npm run dev`
4. Open http://localhost:3000

## Built for
TinyFish $2M Pre-Accelerator Hackathon, April 2026.
