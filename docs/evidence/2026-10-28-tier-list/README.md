# 2026-10-28 — post-deploy browser evidence

Captured against https://tier-list.org after deploying `fa764e0` (Worker version
`cb18afe9-97a5-45f1-a9ca-ce600f9079c9`), Chromium via `shoot.py` (Playwright), desktop
1440×900 and mobile 390×844.

| page | URL after load | h1 | robots | overflow | console errors |
|---|---|---|---|---|---|
| genshin | /tier-list/genshin-impact | Genshin Impact Tier List | index,follow | 0 (1440/1440, 390/390) | 0 |
| typed-301 | /tier-list/valorant (typed `/tier-list/valorant-tier-list` 301s here) | Valorant Tier List | index,follow | 0 | 0 |
| order-missing | /order/success?session_id=cs_nope | We could not find that order | noindex,nofollow | 0 | 0 |

The order page proves the ledger decides the message: a session id that was never
paid cannot claim a purchase by being typed into the address bar.
