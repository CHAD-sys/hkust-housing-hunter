# 60-Second Demo Script

*For judges. Spoken while screen-sharing localhost:3000.*

---

**[0–10s] Hook**

"HKUST has no on-campus housing for most postgrad students. Hong Kong rental sites are a mess — JS-rendered, bot-blocked, no APIs, same flat listed 4 times at different prices. So we built a browser agent that does the searching for you."

**[10–20s] Show the UI**

"This is HKUST Housing Hunter. You set your budget — let's say 8 to 18 thousand HKD — and hit Search. That kicks off 5 TinyFish agents simultaneously, one per district near campus."

*[Click Search]*

**[20–40s] Watch it work live**

"You can see the agent log on the left — each agent is browsing a real district page on 28hse, applying rent filters, extracting listings. This is not a scraper hitting an API. These are real browser sessions with HK-origin proxies.

Watch — Hang Hau just came back. 10 listings. Tseung Kwan O done. The table on the right populates as each agent finishes."

**[40–55s] The result**

"Ninety seconds later we have deduplicated, validated, sortable inventory across 5 districts — stuff you can't get any other way. Click rent to sort cheapest first. Every row has a direct link back to the listing.

The schema is shared across adapters, so adding Spacious or Squarefoot is a 50-line file. And the next feature — real transit time to HKUST for each listing — is another TinyFish agent call."

**[55–60s] Close**

"We built this in 24 hours. The only thing that made it possible was TinyFish. Thank you."

---

*Total: ~60 seconds at natural speaking pace.*
