# Open items — tier-list.org

The site is live. These are the only items that are not finished, each with a
stable ID.

Resolved 2026-10-27: T-SEO-01, T-CONTENT-01, T-COMP-01 and T-OPS-02. Evidence
is in `docs/launch-evidence.md` under “2026-10-27 curation and alignment
release”.

## T-OPS-01 — replace the Gmail Draft OAuth token

- **Owner**: Charlie (OAuth consent is required).
- **Why**: the `GMAIL_DRAFT_REFRESH_TOKEN` in `API.md` was tested in memory on
  2026-10-27 and still returned a live access token, even though the earlier
  revocation was recorded as successful. The value had already appeared in a
  transcript, so it was revoked again (`/revoke` → 200); a second in-memory
  refresh now returns `invalid_grant`. The token is dead; do not print or reuse
  it.
- **Action**: re-run OAuth for `charlie0simmon@gmail.com` with
  `gmail.readonly` + `gmail.compose`; replace the value in `API.md` and in any
  automation that reads it.
- **Acceptance**: a draft can be created and listed with the new token; the old
  token returns `invalid_grant`.

## T-GSC-01 — optional Search Console UI access

- **Owner**: Charlie (optional).
- **Why**: the domain property is visible in Chrome profile 2 — the GSC overview
  opened `search.google.com/search-console?resource_id=sc-domain:tier-list.org`
  as Charlie. Navigating to the Sitemaps page redirects to
  `accounts.google.com` sign-in, so the UI sitemap page needs Charlie’s
  password/2FA. The API submission already returns 204.
- **Action**: sign in to Search Console in the browser, open Sitemaps for
  `sc-domain:tier-list.org`, and confirm `sitemap.xml` is listed.
- **Acceptance**: the property and its sitemap are visible after sign-in; the
  API submission remains 204.

## T-VERIFY-01 — owner Gmail OTP + production admin smoke

- **Owner**: Charlie (needs his own inbox and a click-through).
- **Why**: production OTP/admin were exercised with a temporary mailbox and a
  temporary admin grant. The final admin `Name | S` change is unit-tested but
  has **not** been live-smoked on Charlie’s account; his Gmail message headers
  have not been inspected. `/admin` without a session is a 302, which is the
  only part the agent can prove.
- **Action**:
  1. Open <https://tier-list.org/login>, enter `charlie0simmon@gmail.com`, send
     the code.
  2. In Gmail open “Your Tier List sign-in code” → **Show original** → confirm
     `spf=pass`, `dkim=pass`, `dmarc=pass`.
  3. Enter the code, open `/account` (must be 200), then `/admin` (must be 200).
  4. Open an approved page in admin, save the existing roster unchanged (it is
     prefilled as `Name | S`), and confirm the save succeeds.
- **Acceptance**: Gmail headers show SPF/DKIM/DMARC pass; `/account` and
  `/admin` return 200; the roster save returns 200; the feedback test email
  arrives in the inbox; no page is approved without at least 10 items.

## T-CONTENT-02 — 32 real games await verified rosters (two left, both ceilings)

- **Owner**: Charlie / content pass.
- **Why**: the 2026-10-27 curation passes published 142 pages with real rosters
  and moved 36 real games back to `pending` instead of inventing ten names for
  them. Pending pages are not public and are not in the sitemap. Three came off
  the queue on 2026-10-30 with cited rosters — `anime-galaxies` (28 units),
  `anime-zero` (20 weapons) and `candy-kingdom-defense` (22 heroes), see
  `src/data/expansion15.js` — so 33 were left. A fourth, `anime-dimensions`
  (87 characters, togame.io), came off later the same day via
  `src/data/expansion16.js`, leaving 32. The queue is:
  `arknights-endfield`, `aba`, `anime-mysterious`,
  `azeroth-survivors`, `clover-rpg`, `clover-time`,
  `fortress-saga`, `girls-echo`, `heroes-of-history`, `horizon-walker`,
  `make-drama-mad`, `pixel-lineage`, `cloverfall-clan`, `aion-2`,
  `plants-on-fire`, `world-of-stands`, `endfield`,
  `pokebonk`, `fellowship`, `mw4`, `stella-sora`,
  `chaos-zero-nightmare`, `pd2-season-14`, `aram-mayhem`,
  `all-star-tower-defense`, `nte`, `aniimo`, `dragon-traveler`,
  `anime-expeditions`, `riftbound`, `ff-resonance`, `pokemon-champions`.
- **Action**: for each game, add at least ten named items in `/admin` (or a
  new curated entry) from a source that can be cited. Do not copy a competitor
  ranking; use the names and assign the editorial tiers yourself.
- **Known ceiling**: `azeroth-survivors` and `aion-2`, the second and fourth
  highest-demand games left on the queue, each have only nine citable classes.
  They cannot reach `MIN_ITEMS = 10` without inventing a tenth entry, so they
  stay pending on purpose until a source names a tenth role (a new class, or a
  documented starter variant). Do not lower the gate and do not pad the roster.
- **Acceptance**: the page returns 200, appears in `/sitemap.xml`, and the
  admin “Needs roster” count remains 0 because the page is either curated or
  still pending. Reject any game that turns out not to have a stable roster.
- **Refresh 2026-11-01 (closed except the ceiling)**: the research pass turned
  32 queued games into 28 published boards and 1,106 cited names
  (`src/data/expansion19.js`, `migrations/0025_expansion19_pages.sql`). Ten of
  the 32 had already shipped earlier (`arknights-endfield`, `stella-sora`,
  `chaos-zero-nightmare`, `nte`, `riftbound`, `pokemon-champions`, `endfield`,
  plus the three from `expansion15`). What is left of the queue:
  - `azeroth-survivors` and `aion-2` — still nine citable classes each. The only
    remaining pending rows in a clean migration build are these two (the other
    three `pending` rows are duplicates that now redirect).
  - `anime-adventures-trade` — the source lists trade values, not a roster; a
    board of item-for-item prices is a different page type. Refused on scope.
  - `brave-frontier-revive`, `strikeborn`, `anime-frontier` — no source names
    ten items for them yet.
  - `naruto-blazing` — no board, and not pending either: the service ended
    2021-02-09. The slug 301s to `naruto-blazing-revival`, the fan revival whose
    page says what it is (ADR 0003).

## T-CONTENT-03 — long-tail terms still need pages

- **Owner**: content pass.
- **Why**: the first coverage audit (`docs/keyword-coverage-20261027.md`) found
  316 canonical terms and 212 covered at that time. The second 2026-10-27 batch
  added 28 high-click boards (One Piece arcs, Steel Pokémon, Risk of Rain 2
  bosses, MCU power scaling, metal bands, Digimon, Re:Zero, Big 3, football
  legends, MCU characters, Deltarune, Soul Knight, Apple products, JoJo stands,
  Vampire Diaries, anime protagonists, Mario games, Danganronpa, Miraculous,
  PVZ Fusion, math symbols, NFL QBs, Helldivers warbonds, Arknights 5-stars,
  gacha games, Fortnite skins, Helluva Boss and Rockstar Games). The old “82”
  count is therefore stale; regenerate the report before the next batch rather
  than treating it as a live remainder.
- **Action**: add a page only when a real, named roster can be cited; fold
  variants into an existing canonical page instead of creating a duplicate.
  Do not invent ten names to clear the gate. Highest remaining clusters include
  Etheria Restart, Clash of Critters, Cookie Run Crumble, Final Fantasy
  Resonance Vision, Shindo Life and Star Savior, but each needs a verified
  roster before it can leave `pending`.
- **Acceptance**: each new page has ≥10 named items and a source; the coverage
  report is regenerated with the new page count and the uncovered count falls.
- **Refresh 2026-10-30**: the eight Trends drop folders under
  `新站规划/tie-list.org/` (20261026 → 20261030) aggregate to 574 unique
  queries, 287 of them uncovered after slug dedupe, and 202 of those still have
  no alias row. The ten with the most raw hits are `azeroth-survivors` 79,
  `anime-galaxies` 59, `anime-zero` 48, `aion-2` 43, `anime-mysterious` 40,
  `candy-kingdom-defense` 31, `pokebonk` 25, `clash-of-critters` 23. Every one
  of them is already on the T-CONTENT-02 pending queue, so the gap is roster
  verification, not keyword discovery — no page can be added until ten names
  can be cited.
- **Refresh 2026-11-01**: the ten Trends folders (20261026 → 20261101)
  aggregate to 600 raw queries and 519 canonical terms; 145 were uncovered and
  **17 now have pages** — `monster-hunter-outlanders` 13, `clash-of-critters`
  68, `watcher-of-realms` 247, `etheria-restart` 92, `universal-tower-defense-x`
  71, `anime-defenders` 69, `anime-squadron` 33, `anime-paradox` 49,
  `dungeon-lootr` 27, `fortunes-weave` 69, `star-savior` 55,
  `cookie-run-crumble` 79, `star-sailors` 23, `project-slayers-2` 18,
  `grow-a-chicken-fighter` 19, `anime-apocalypse` 14, `evomon` 100 — 1,046
  names, each read off a cited source (`src/data/expansion17.js`,
  `expansion18.js`). Uncovered falls to **128**. `bizarre-lineage` was
  researched and deliberately refused: the game left Roblox and its source
  stopped ranking it (see ADR 0002). Highest-demand terms still uncovered:
  `ai` 41, `wow-forever-race` 15, `fire-emblem` 15, `champion` 13, `ae` 13,
  `shindo-life` 11, `fire-emblem-heroes` 10, `idle-heroes` 9,
  `animal-crossing` 8, `jujutsu-kaisen-phantom-parade` 21 — each still needs a
  citable roster, not a template.
- **Refresh 2026-11-01 (roster pass) — and a correction to the two lines above.**
  The 28 boards in `expansion19.js` move coverage again, but the 145 → 128 pair
  in the previous entry does not reproduce. Re-running the same harness on the
  same ten folders gives different absolute numbers, so the "128" quoted on the
  decision card was measured on a narrower input and understates the remainder.
  The reproducible figures, `node scripts/kw-audit.mjs /Users/project/1B/sites/新站规划/tie-list.org/2026*`:

  | Measure | Before this pass (`dccbfe8`) | After |
  |---|---|---|
  | Canonical terms | 519 | 519 |
  | Covered | 290 | **329** |
  | Uncovered canonical | 229 | **190** |
  | Uncovered raw variants | 240 | **192** |

  Covered rose by 39: 28 new boards plus 15 duplicate slugs that moved from 410
  to 301 (ADR 0003). What is left is mostly not a tier-list intent or not a
  citable roster: `azeroth survivors` family 157 hits and `aion 2` family 195 are
  blocked on the nine-class ceiling; `anime zero codes` 39, `anime adventures
  codes` 34 and `anime galaxies codes` 32 are code queries the boards cannot
  answer; `tier list dps` 18 and `tier list bizarre lineage` 16 are refused
  subjects. Highest uncovered tier-list demand that could still be built with a
  source: `shindo-life` 11, `fire-emblem` 15, `fire-emblem-heroes` 10,
  `idle-heroes` 9, `animal-crossing` 8.
- **Refresh 2026-11-01 (the five subjects above shipped)**: all five now have
  boards with cited rosters (`src/data/expansion20.js`,
  `migrations/0027_expansion20_pages.sql`, `0028_expansion20_identity.sql`):

  | Slug | Items | Source | Term interest |
  |---|---|---|---|
  | `fire-emblem` | 15 | Wikipedia, main-series games table | 15 |
  | `shindo-life` | 164 | Pocket Gamer, Roblox bloodline list | 11 |
  | `fire-emblem-heroes` | 706 | FEH Fandom, `Units` cargo table | 10 |
  | `idle-heroes` | 108 | touchtapplay, character list | 9 |
  | `animal-crossing` | 417 | Nookipedia, `List of villagers` (New Horizons) | 8 |

  Measured with `node scripts/kw-audit.mjs …/2026*`, same input, HEAD (`02abf88`,
  330 covered / 189 uncovered) vs this tree: covered canonical **339**,
  uncovered **180**. The five terms account for five of the nine;
  `feh`, `shindo life bloodline` and `animal crossing villager` follow from
  aliases on the new pages, and `tier list jujutsu kaisen phantom parade` 21 was
  an alias gap on an already-published board (`jjk-phantom-parade`), not a
  missing page. No term left the uncovered set for any other reason. Two boards
  exceed the old 240-item save cap, which is why `MAX_ITEMS` and the vote markup
  changed (ADR 0004).

  Still uncovered and not buildable from a source: `azeroth-survivors` and
  `aion-2` (nine citable classes each), `ai` 41 and `champion` 13 (not a
  subject), `wow-forever-race` 15 (no roster).

- **Refresh 2026-11-04** (eleven Trends folders, 20261026 → 20261104). Before
  this pass the same harness reported 545 canonical terms, 340 covered, 205
  uncovered (131 missing). Five boards shipped from cited rosters
  (`src/data/expansion21.js`, `migrations/0029_expansion21_pages.sql`,
  `0030_expansion21_identity.sql`):

  | Slug | Items | Source | What it answers |
  |---|---|---|---|
  | `wow-midnight-dps` | 27 | Lolumen spec directory, Role = Damage; Devourer confirmed on news.blizzard.com | Midnight DPS queries. Season 2 stays uncovered: no season parse is cited |
  | `sailor-piece-clan` | 19 | sailorpiecewiki.com confirmed-clan table | clan queries. Mugiwara is flagged researching and is left off. The race board is unchanged |
  | `phantom-blade-zero` | 49 | Beebom catalogue, 25 weapons + 24 Phantom Edges | the game and its weapon queries. Stats columns are not copied. The row was already pending editorial, so 0029 left it unpublished; `0031_phantom_blade_zero_approve.sql` approves it only while it is still unreviewed and has no saved roster |
  | `sword-x-staff` | 14 | Pocket Gamer class tree, version 1.0.45 | today's Sword x Staff breakout. The guide's S/A/B table is not copied |
  | `where-winds-meet` | 22 | wwm-compendium.wiki Martial Arts section | the martial-art roster, including the entry printed as Splitcurrent |

  Alias folds, same roster already on the site: `forever` and the class / DPS /
  healer / PvE / leveling word orders → `wow-forever`; `e7` → `epic-seven`;
  `fe heroes` → `fire-emblem-heroes`; `mho` and `mh outlander` →
  `monster-hunter-outlanders` (adventurers); `tatari` → `clash-of-critters`;
  `battle cat` → `battle-cats`; `genshin meta` → `genshin-impact`;
  `zzz maker` → `zenless-zone-zero`; `slayer 2` → `project-slayers-2`.
  `wow-forever-race` is still not folded: the class board does not name races.
  Monster Hunter Outlanders weapons stay pending on purpose. Google Play names
  eight launch types, which is under the ten-item gate, and the craft catalogues
  disagree about Charge Blade, so no named-weapon list is published.

  Measured again with `node scripts/kw-audit.mjs` on the same eleven folders:
  covered canonical **365** (was 340), uncovered **180** (was 205). Missing
  falls from 131 to 104; the two weapon slugs move from missing to pending,
  which is why pending goes from 5 to 7. The next buildable gaps that still
  need a cited roster of at least ten names are `slay-the-spire-2` (15 hits),
  `tower-of-fantasy` (9), `invokers-titan-legacy` (6) and `ae` (4). `ai`,
  `champion` and `bizarre-lineage` stay refused.

## T-ASSET-01 — expand preview art beyond the seven-board pilot

- **Owner**: content/asset pass.
- **Why**: `/templates` now has four same-origin WebP previews for seven boards
  (Genshin, LoL, Pokémon, Marvel Rivals, Overwatch 2, Brawl Stars, Dota 2); the
  other 135 boards still use the generated tier-band SVG. Keyword detail pages
  also do not yet show per-item art. The 28 pilot files are downloaded previews,
  not licensed assets: rights remain with the original owners.
- **Action**: add images board by board, choosing four clean character/unit
  images rather than the first four URLs. Store them under `public/covers/` or
  R2, add only clean entries to `src/data/covers.js`, and keep the SVG fallback.
  Per-item art needs a name→image map; do not guess or hotlink.
- **Acceptance**: each new board has four images that return 200 on desktop and
  390px, no broken-image requests, and the rights note remains in
  `docs/launch-evidence.md`. A board without a clean set keeps the SVG.
- **Decision 2026-10-27 — do not mass-generate the remaining 141 boards.**
  Image relevance is not among the top-weighted ranking factors, the artwork
  would be third-party characters used without a licence, and 148 boards × four
  images is a new asset pipeline for no measured conversion gain. Art stays a
  per-board editorial choice; the SVG fallback is the default.

## T-SEO-02 — external SEO skill sweep (closed 2026-10-27)

Closed. `docs/skill-sweep-2026-10-27.md` carries the 14-repo matrix, the 18-item
evidence battery with the number each check produced, the seven defects it found
(with commit SHAs) and the waivers with the reason no paid source was queried.

## T-SEO-03 — static pages claim today as their `lastmod` (closed 2026-11-01)

Closed. `src/seo/files.js` carries a per-path `lastmod` in `STATIC_PATHS`
(`/` 2026-10-27, `/tier-list-maker` 2026-10-28, `/about` 2026-10-28,
`/contact` 2026-10-26, `/pricing` 2026-10-28), and the undated paths
(`/tier-lists`, `/templates`, `/blog`, `/trending`) derive theirs from real data
— latest `reviewedAt`, latest post, latest `lastSeenAt`. The regression test is
`tests/growth.test.mjs` "sitemap dates describe content changes, not the clock or
a trend observation", which mocks the clock to 2100 and asserts the board date
and `/about` do not move. No code change was needed; the ticket was stale.

## T-PAY-01 — paid orders (live since 2026-10-28, unproven by a real buyer)

- **Owner**: Charlie (refunds, and any change to what is sold) + agent.
- **Status**: **the door is open on production.** Deployment `ed350ad`
  (2026-10-28) charges through the shared Yito Pay gateway
  (`pay.yito.ai`), app `tier-list-org`. The earlier direct-Stripe build
  (`5bdff20`'s predecessor, `migrations/0016_orders.sql`) was removed rather
  than kept alongside: two ways to take money is two ways to double-charge.
  `migrations/0017_yito_orders.sql` dropped and recreated `orders` after the
  remote table was verified empty.

### What is sold

| Tier | Price | Delivery | How |
|---|---|---|---|
| Free | $0 | 1400 px PNG, save, share, votes, all boards | always on, no account |
| **Pro Export** | **$9 once** | 3850 px PNG, transparent background, no credit line | card, unlocks instantly in the buying browser |

The public shelf is Free and Pro Export only. Creator Pack and Brand Ranking Kit
were removed on 2026-11-04: the page was asking visitors to request a quote,
and `quote_requests` had zero rows. `POST /api/quote` now answers 410 and writes
nothing. The gateway catalog is unchanged, so no new product was created.

### What is proven

- `POST /api/checkout` → gateway → `201` with a real `pk_live` +
  `cs_live`; ledger row written **before** the gateway call, so a gateway
  failure leaves a `pending` row rather than an invisible charge.
- `POST /api/webhooks/yito` rejects an unsigned or stale callback with `401`
  (verified with a forged body on production).
- The browser opens, styles and tears down the sheet; a purchase redirect goes
  to `/order/success?order_id=…`, which reads the ledger and never the query
  string.
- 6 QA `pending` rows created during that testing were deleted from production
  D1 on 2026-10-28. The two leftover probe rows
  (`ord__ZW1nUS-1ye7hG6K`, `ord_-EeXv9YrjmmFKSUU`, both pending, both
  `checkout-probe-20261029@example.com`, never paid) were deleted on
  2026-11-04. `orders` is empty again, and paid orders are still 0. Three
  accounts have signed in: the owner, plus `skyler.1@cosmiczeta.com` and
  `elialtizer10@gmail.com` on 2026-11-02.

### Still open

- **A real charge.** Every order so far is our own QA. Nothing here proves a
  stranger will pay $9, and the only way to learn that is traffic plus a
  purchase. Do not read the existence of a checkout as revenue.
- **The refund path is untested.** No refund has been executed, because
  refunding is a payment write and needs Charlie per transaction. The first
  refund is the first test; the ledger moves `paid → refunded` on the
  gateway's `refunded` callback.
- **T-PAY-02** below: the sheet's language.

## T-PAY-02 — the checkout sheet ignores the `locale` the site sends

- **Owner**: pay.yito.ai (shared gateway), not this repository.
- **Why**: `public/pay.js` passes `locale: document.documentElement.lang`
  (`"en"` on every page here). During the 2026-10-28 production check the inner
  Stripe sheet rendered in Chinese — 请选择货币 / 支付方式 / 支付宝 — with a
  ¥62.41 equivalent beside US$9.00, from a `zh-CN` browser. The site is
  English-only and `<html lang="en">` was confirmed on the response, so this is
  the gateway's decision, not this page's markup.
- **Why it is not being "fixed" here**: the same widget is served to all 59
  fleet apps. Pinning a language in this repository would either be ignored or
  would have to bypass the shared widget, and the amount, the currency
  conversion and the card form are the parts that must stay in one place.
- **Action**: confirm in the gateway whether `locale` is forwarded to
  Stripe's Embedded Checkout. If it is forwarded and Stripe still overrides it
  from the browser, the honest options are (a) accept it — a Chinese-reading
  buyer getting a Chinese card form is a feature — or (b) show the currency
  conversion explicitly on our own pricing page so the number is not a
  surprise. **Not (c)**: hiding the total.
- **Acceptance**: either the sheet follows the requested locale in a
  `zh-CN` browser, or this item is closed as intended behaviour with a
  one-line note in `/pricing`.


## T-SEO-03 — the Search Console warnings we are deliberately leaving on

- **Owner**: this repository (revisit only when the inputs change).
- **Why**: on 2026-10-30 Search Console reported `/pricing` twice — Merchant
  listings (`Missing field "image"` — critical; `hasMerchantReturnPolicy`;
  `shippingDetails`) and Product snippets (`review`, `aggregateRating`). The
  critical one and the return policy are fixed (`92a3ec6`, ADR 0001); the page
  now emits one Product with one Offer, an absolute image and
  `MerchantReturnNotPermitted`. The remaining three fields stay absent on
  purpose: nothing ships (the unlock is applied in the browser) and no buyer
  has left a rating, so filling them would be a fabricated record and, for
  ratings, Google-policy spam.
- **Action**: none until the inputs change. `tests/structured-data.test.mjs`
  and `checkProducts()` in `scripts/seo-audit.mjs` fail the build if someone
  "fixes" the warning by inventing a rating, dropping the image, or listing a
  quote tier as an offer.
- **Revisit when**: a review system starts collecting real ratings (then add
  `aggregateRating`/`review` from it, not before), or the product ever ships
  something physical (then `shippingDetails` becomes truthful).
