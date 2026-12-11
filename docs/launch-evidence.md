# Launch evidence — tier-list.org

Every line below was exercised on 2026-10-26. A blank field is not a pass.

## Identity

| Item | Value |
|---|---|
| Domain | `tier-list.org` — Spaceship, registered 2026-10-26, expires 2027-10-26, auto-renew **off**, privacy **high** |
| Cloudflare zone | `f820dd6972c50bb2fb4f4f41ba753b7c` — **active** |
| Nameservers | `casey.ns.cloudflare.com`, `jillian.ns.cloudflare.com` (Google DNS answer confirmed) |
| Account | `e9678a567f24c2f41ae40df77744e97e` (Charlie0simmon) |
| Worker | `tier-list-org` |
| D1 | `tier-list-org-d1` / `ea646e39-6bde-43ff-83f9-c744488d9c08` |
| Repository | `CharlieLZ/tier-list-org` — **private** |
| Production URL | <https://tier-list.org> (www 301 → apex) |

## Build and deploy

| Gate | Command | Result |
|---|---|---|
| Unit/regression | `node --test tests/*.test.mjs` | **18/18 pass** |
| Local browser | `node scripts/browser-smoke.mjs` | **PASS** — CSP, tap-to-place, image upload/share, feedback modal, save/share, PNG download, 390px overflow = 0 |
| Production browser | earlier full smoke **PASS** (pre-new-features); after the new features, a targeted production check confirmed image upload=1 and feedback modal submit with no console errors. The full post-feature production smoke is not claimed as complete. |
| SEO crawl | `BASE_URL=https://tier-list.org node scripts/seo-audit.mjs` | **PASS — 46 pages, 84 internal links**, canonical/title/description/JSON-LD/CSP clean |
| Release check | `BASE_URL=https://tier-list.org sh scripts/check-release.sh` | **PASS** — home, maker, directory, keyword, health, sitemap, robots |
| Deployed commit (final) | `3fe3e708c9e279720f32d6423c3e05d48b266d51` | tagged |
| Cloudflare version | `eb0df244-88aa-4c86-9409-312a817bdcba` | live |
| `/api/health` | `status=ready`, `db=true`, `email=true`, `images=true`, `auto_approve=true`, `digest=true`, commit = deployed SHA | **PASS** |

## Data

| Gate | Evidence |
|---|---|
| Curated pages | **35 approved**, each roster ≥10 items (unit test asserts this) |
| Seed queue | **147 candidates auto-approved** (140 seed + 6 first collector run + `wow-forever`); 0 pending. **147 need rosters** and are `noindex`; **35 indexable**, **182 approved total** |
| Local ingest | 5/5 windows, **174 candidates**; `anime adventures codes` skipped; `tier list anime adventures 2026` folded to one canonical term |
| Production collector | LaunchAgent run **exit 0**; 5/5 windows, **173 observations**, **6 new** keywords with `source=local-launchd` |
| Window isolation | `/trending?window=now 1-H` = 38 rows, `now 4-H` = 41, `now 1-d` = 21, `now 7-d` = 33, `today 1-m` = 35; scores are read from each window's own observation |
| Approval gate | manual approve with 0 items → `409`; automatic approval publishes but serves `noindex` until ten named items. Locally, approve with 10 items → 200, page 200, sitemap URL added |
| Rejection | rejected rows stay out of the queue and are not resurrected by ingest |
| Admin roster syntax | `Name \| S` sets a starter tier; unit-tested. The live save is part of T-VERIFY-01 and is not claimed as verified |
| Category fix | pending Roblox/gacha “anime …” rows moved from anime-manga to gaming (migration 0003) |
| WoW Forever | removed from retail WoW aliases; added as its own page (migration 0004) |
| Auto-approve | `AUTO_APPROVE=true`; a test ingest row was approved with `noindex` and excluded from sitemap, then deleted |
| Maker images | R2 `tier-list-org-images`; upload → `/api/images/u_…png` 200; image present in shared board and PNG export; browser local PASS |
| Feedback | bottom-right modal; production POST returned `emailed:true`; row stored in D1; admin table lists it; browser modal closed with no console errors |

## Email / auth

| Gate | Evidence |
|---|---|
| Sending domain | `tier-list.org` Email Sending enabled (`return_path_domain=cf-bounce.tier-list.org`, DKIM selector `cf-bounce`) |
| DNS | `cf-bounce` MX×3, `cf-bounce` SPF, `cf-bounce._domainkey` DKIM; root MX×3 + SPF for Email Routing; one `_dmarc` `p=reject` |
| Inbound | `contact@tier-list.org` → `charlie0simmon@gmail.com` (Email Routing rule created, destination verified) |
| Real delivery | OTP to a `mail.tm` inbox (**not** Charlie’s Gmail); message from `noreply@tier-list.org`, subject “Your Tier List sign-in code”, 6-digit code parsed from the delivered body |
| Real sign-in | `POST /api/auth/verify` → 200 + `tl_session`; `GET /api/auth/me` → `authenticated=true` |
| Admin access | production `/admin` 200 with a temporary admin grant; temp account deleted; no-session `/admin` → 302. **Owner-account OTP, Gmail SPF/DKIM headers and the final live `Name \\| S` save are not verified; see T-VERIFY-01.** |

## Feishu

| Gate | Evidence |
|---|---|
| Signed digest | production `POST /api/admin/digest` → `{"ok":true,"result":{"status":200,"code":0,"message":"success"}}` |
| Stale signal | before the first collector run the card payload had `stale=true`, `lastRun=null`; the card header is red and says `INGEST STALE` |
| One-click decision | production `/d/<token>` with `approve_all` → 200, **147 approved**, result page says “A confirmation card was sent”; second click → **410**. Receipt uses the same signed `DECISION_FEISHU_*` webhook |
| Channel | only `DECISION_FEISHU_*`; no order/signup/credit/error traffic |

## SEO / indexing

| Gate | Evidence |
|---|---|
| robots.txt | allows crawling, disallows `/admin`, `/login`, `/account`, `/t/`, `/api/`; sitemap declared |
| sitemap.xml | 46 URLs (8 static + 35 keyword pages + 3 categories with ≥3 boards) |
| llms.txt / llms-full.txt | served |
| GSC | domain property `sc-domain:tier-list.org` — service account permission **siteOwner**; `submit-sitemap` returned **204**; first inspection returns “URL is unknown to Google” (expected immediately after submission) |
| Bing | site verified via CNAME → `verify.bing.com`; URL batch **48 URLs accepted** |
| IndexNow key file | `https://tier-list.org/f131e289df861f8c7af712468c895b40.txt` → **200**, exact 32-char key |
| IndexNow submission | **not yet accepted**: `403 UserForbiddedToAccessSite` after the key file went live. Bing Webmaster batch is the working channel; IndexNow should be retried after propagation. Do not record this as a pass. |

## Operations

| Item | Evidence |
|---|---|
| Daily collector | `~/Library/LaunchAgents/org.tierlist.trends.plist`, 06:20 local, `runs=1`, `last exit code=0` |
| Cron digest | Worker cron `0 23 * * *` (07:00 Asia/Shanghai) |
| Test data cleanup | browser-smoke lists, acceptance ingest rows, acceptance trend run and test feedback deleted; temporary user and mail.tm account deleted |

## Credential incident (must be read)

The Gmail Draft OAuth refresh token (`GMAIL_DRAFT_REFRESH_TOKEN`) was accidentally
printed in the working transcript while inspecting API.md. It was revoked with
Google's `/revoke` endpoint (`HTTP 200`). Any Gmail Draft automation that used
that token needs a replacement OAuth refresh token from Charlie. No other
credential was printed or committed; `git ls-files` contains no `.dev.vars`,
`production.env` or `ingest.env`.

## 2026-10-27 curation and alignment release

### What changed

| Area | Result |
|---|---|
| D1 keywords | **104 approved**, **36 pending**, **76 rejected**; approved pages with no roster = **0** |
| Sitemap | **131 URLs** (104 keyword pages + 11 static + 6 categories + 10 blog) |
| Curated pages | 40 new full boards from the 2026-10-27 Trends exports (Valorant, Minecraft, WoW Forever, five LoL roles, Reverse: 1999, MCOC, gacha/RPG boards and more) |
| Duplicate slugs | 44 return **301** to the canonical page (e.g. `/tier-list/aa` → `/tier-list/anime-adventures`) |
| Retired slugs | **32 return 410** (verified live, including `mw4-gun`, `mayhem`, `ranking` and `slayer`); the local seed lacked those four, so local checks returned 404. `76 rejected = 44 redirects + 32 410`. |
| Pending queue | 36 real games moved back to `pending` rather than indexing an invented roster (see T-CONTENT-02) |
| Ingest gate | `ingestObservation` now auto-publishes only a curated slug; a brand-new Trends term lands `pending`. The daily run can no longer recreate approved-empty pages. |
| Alignment chart | `/alignment-chart-maker`, `POST /api/alignments`, public `/a/ac_…` share pages (noindex), PNG export |
| Duplicate people | `/tier-list/p5x` no longer lists Kasumi and Sumire together; `/tier-list/bleach-soul-resonance` uses Renji instead of a second Hitsugaya entry. A unit test rejects exact duplicate roster names. |
| Meta descriptions | All 104 keyword pages use a template that fits in 158 characters (longest 147); no more `download a…` truncation. |

### Verification

| Gate | Command | Result |
|---|---|---|
| Unit/regression | `npm test` | **29/29 pass** |
| Local SEO crawl | `BASE_URL=http://localhost:8787 npm run audit:seo` | **PASS — 131 pages, 139 internal links** |
| Production SEO crawl | `BASE_URL=https://tier-list.org npm run audit:seo` | **PASS — 131 pages, 139 internal links** |
| Production release check | `BASE_URL=https://tier-list.org sh scripts/check-release.sh` | **PASS — home, maker, directory, keyword, health, sitemap, robots** |
| Local browser | `BASE_URL=http://localhost:8787 npm run smoke:browser` | **PASS** — desktop + 390px; alignment add-item, PNG download, save and shared page; no horizontal overflow |
| Production health | `curl https://tier-list.org/api/health` | `commit=19e8a37952bd87e97d98f547447510f5a3c8232e`, `version=74e0ea06-502b-4bf8-aab3-bdc7e74ce1de`, `status=ready` |
| Production checks | `BASE_URL=https://tier-list.org EXPECT_SHA=19e8a37… node scripts/verify-live.mjs` | **PASS — 46 checks** |
| Ingest gate live | `POST /api/admin/ingest` with a test term | `inserted:1`; D1 row `status=pending`; test row and run deleted; counts back to 104/36/76 |
| Production curation paths | 76 requests: 44 redirects + 32 retired | **0 failures** (44 × 301, 32 × 410) |
| Sitemap | `curl https://tier-list.org/sitemap.xml` | **131 URLs**, includes `/alignment-chart-maker` |
| IndexNow | `BASE_URL=https://tier-list.org npm run indexnow` | key file **200**, submission **200** for 131 URLs; the two corrected pages were re-submitted with **200** |
| GSC sitemap | `gsc_tools.py submit-sitemap` | **204** |
| Production alignment | `POST /api/alignments` | **200** with `ac_1mzv7aVbsblX`; share page **200** `noindex`; test row deleted, then **404** |
| Domain renewal | Spaceship `get_domain` | `autoRenew=true`, expiration **2027-10-26** |

### Deployment chain

| Step | Commit | Cloudflare version |
|---|---|---|
| Curation + IndexNow + CSP | `a361b46` | `625becc2-e629-4d68-b5fb-a415ac01e4d9` |
| Alignment chart | `8d66219` | `a709e51d-6f8e-42f2-a2e6-942ea8da14a3` |
| Fresh IndexNow key at root | `ae08948` | `847605ed-5fbb-4fd1-8fc0-27f2c290110e` |
| Duplicate roster fix | `1a5a490` | `7c24f79e-8b20-4ed6-bff0-fe7065667ba4` |
| Meta description fix | `c547da1` | `0cd0c8db-0a03-4408-9c63-479294111faa` |
| Ingest gate + alignment readiness | `19e8a37` | `74e0ea06-502b-4bf8-aab3-bdc7e74ce1de` |
| Maker editor + 10 boards | `4aed3aa` | `83dc3603-b63a-438e-9c31-8f3471f52408` |
| Maker interaction fix | `d6894fc` | `e12813aa-12ea-485c-8666-6cac5f882f7e` |

The workers.dev verification in `npm run deploy` failed twice with
`ECONNRESET` (proxy/TLS, not the Worker). Production verification was run
separately against `https://tier-list.org` and passed. Do not record the
workers.dev failure as a release failure without checking production.

### IndexNow history (do not repeat)

- The first key (`f131…`) stayed **403** even though its file was 200.
- The second key (`7113…`) accepted a batch with **202**, but Bingbot had
  fetched the file during a 404 window; later submissions were **403**.
- A subdirectory `keyLocation` (`/indexnow/<key>.txt`) returned **422**.
- The working setup is a fresh key at the root (`/<key>.txt`), verified 200
  before the first submission; the 131-URL batch returned **200**.
- The submitter is `npm run indexnow`; it reads the single 32-hex key file in
  `public/` and the live sitemap.

### Credential note

The Gmail Draft refresh token in `API.md` was tested in memory on 2026-10-27
and still produced an access token, so the earlier revocation had not taken
effect (or the value had been replaced). It was revoked again (`/revoke` 200)
and a second refresh returns `invalid_grant`. The value is dead; T-OPS-01 now
needs Charlie’s OAuth consent for a replacement. No credential is recorded in
this file.

### Maker and coverage follow-up (same day)

| Item | Result |
|---|---|
| Editor | Tier settings (name + token colour), move up/down, delete tier, add tier, undo/reset/save/share/PNG, Names and Compact toggles, unranked count, post-save login prompt. Tier colours survive save, share and embed; arbitrary hex values are rejected. |
| Editor evidence | Desktop and 390px smoke PASS; screenshots in `reports/2026-10-27/maker-desktop.png`, `maker-mobile.png`, `alignment-editor-desktop.png`, `alignment-editor-mobile.png`. |
| New boards | TFT (Set 18 / 18.5, checked against tftcoach), Sailor Piece races (Eurogamer), Universal Tower Defense units (UTDWiki), WoW Midnight, Black Clover M, Halloween Candy, Battle Cats, DBD Killers, Palworld, Graphics Cards. |
| D1 | **114 approved / 36 pending / 76 rejected**; approved pages with no roster = 0. |
| Sitemap | **141 URLs** (114 keyword + 11 static + 6 categories + 10 blog). |
| Coverage | **212 of 316** canonical terms covered; 22 CSV date artefacts; 82 real long-tail terms still uncovered (`docs/keyword-coverage-20261027.md`). |
| Tests | **32/32** unit; production SEO crawl **PASS — 141 pages**; production `verify-live` **46 checks PASS**. |
| IndexNow | **141 URLs, status 200**. |
| Deploy | `4aed3aa3e24b6cbf43a79c83c3c0dab9fc60e038`, version `83dc3603-b63a-438e-9c31-8f3471f52408`; `/api/health` matches. |
| Interaction fix | `d6894fc96f6fa929eb2d777da373185e63fa5647`, version `e12813aa-12ea-485c-8666-6cac5f882f7e`: label rename, multi-word tier names, Remove selected, names toggle and accurate FAQ/login copy. `verify-live` 46 PASS; health matches. |
| GSC | The domain property is visible in Chrome profile 2 (`resource_id=sc-domain:tier-list.org`, account Charlie). The Sitemaps UI redirects to `accounts.google.com` sign-in; the API sitemap submission remains **204**. |
| Handoff | T-OPS-01 Gmail OAuth, T-GSC-01 Sitemaps sign-in, T-VERIFY-01 owner OTP/admin smoke. |

### Template covers + second content batch (same day)

The rows above describe the earlier 114-board deploy. This table supersedes
them for the template library and the 142-board catalogue.

| Item | Result |
|---|---|
| Template covers | `/templates` and `/templates/<category>` render an inline SVG cover with up to one pick per tier (S/A/B/C, not the first four S rows), so each card previews a real tier mix. 40 cards visible on the index (six per non-empty category); all 142 boards remain reachable through category pages and the directory. |
| Template categories | Eight category pages are in the sitemap (`gaming`, `anime-manga`, `movies-tv`, `music`, `food-drink`, `sports`, `tech`, `tabletop-tcg`). `internet` has only two boards, so its category page stays `noindex` and is excluded. |
| Second content batch | **28 new boards** from the high-click SimilarWeb/Trends terms: One Piece arcs, Steel Pokémon, Risk of Rain 2 bosses, MCU power scaling, metal bands, Digimon, Re:Zero, Big 3, football legends, MCU characters, Deltarune, Soul Knight, Apple products, JoJo stands, Vampire Diaries, anime protagonists, Mario games, Danganronpa, Miraculous, PVZ Fusion, math symbols, NFL QBs, Helldivers warbonds, Arknights 5-stars, gacha games, Fortnite skins, Helluva Boss and Rockstar Games. |
| Vote-key regression | Math symbols now use word+symbol names (`Equals (=)`, `Plus (+)`, …); `C# (C Sharp)` and `C++ (C Plus Plus)` no longer share the key `c`. A unit assertion now rejects any curated roster with an empty or duplicate `itemKey`. |
| D1 | **142 approved / 36 pending / 76 rejected**; every curated roster has at least 10 items (test-enforced). |
| Sitemap | **179 URLs** (142 keyword boards + 9 template URLs = index + 8 categories + 9 directory URLs = index + 8 categories + 11 blog URLs = index + 10 posts + 8 other static pages). |
| Local audit | `BASE_URL=http://localhost:8787 npm run audit:seo` → **PASS — 179 pages**, 186 internal links, canonical/title/description/JSON-LD/CSP clean. |
| Production audit | `BASE_URL=https://tier-list.org npm run audit:seo` → **PASS — 179 pages**, same checks. |
| Browser smoke | `BASE_URL=http://localhost:8787 npm run smoke:browser` → **PASS**; `/templates` has >10 cards and covers, `/templates/gaming` has ≥6, both desktop and 390px with no horizontal overflow; maker interaction checks still pass. |
| Tests | **32/32** unit/regression, including the new vote-key uniqueness assertion. |
| Deploy 1 | `351fe53a12d19ebd57fe4befdde2b56fd1524a0d`, version `f91fdcc6-b53b-4548-a9ba-885bca525d71`; `/api/health` matched. |
| Deploy 2 (vote-key fix) | `5c63d75188c1acf3ffb92002b2b40e4bf3916e00`, version `53bdf3b1-0ef1-462a-a480-214bf878ecaa`; `/api/health` matched; production `/tier-list/math-symbols` shows all 18 word+symbol names and 108 vote buttons (6 tiers per item); `/tier-list/programming-languages` shows the distinct C-family names. |
| IndexNow | **179 URLs, status 200** after Deploy 2. |
| Content correction | `/tier-list/arknights-5-stars` listed 6★ Archetto on a page explicitly limited to the 5★ pool. Replaced with 5★ Executor; the production page now has 16 items, **0 Archetto**, 8 Executor mentions and **96 vote buttons** (6 tiers per item). The 112 `data-item` attributes include the 16 board items plus 96 vote buttons. A unit test pins the replacement. |
| Tests after correction | **33/33** pass (the new Archetto guard is the 33rd). |
| Deploy 3 (Archetto fix) | `00b4d5655bffc528b3170a10597ddecdbf2fac2d`, version `a341f1af-115c-4700-9845-ddc7b497ba65`; `/api/health` matched. |
| Feishu decision bot | The daily digest now includes the pending count, the top five waiting terms, **Approve all pending**, and up to three per-item **Approve** buttons. Links are single-use `/d/<token>` URLs with a 7-day TTL; the manual `/api/admin/digest` uses the same path. The existing digest delivery is proven by `digest_sent` at `2026-10-26T23:00:36Z`; no duplicate test card was sent to the group. |
| Tests after decision bot | **35/35** pass, including card-action and token-issuance tests. |
| Deploy 4 (Feishu decision bot) | `7ace772f929ac18471ba7b7624f2550f268df0c2`, version `0c2a458c-883b-4fbe-9b8c-223e716dc026`; `/api/health` matched. |
| Template preview art (pilot) | Seven high-confidence boards now use four downloaded, same-origin WebP previews: Genshin Impact, League of Legends, Pokémon, Marvel Rivals, Overwatch 2, Brawl Stars and Dota 2. 28 files, 348 KB total, no competitor hotlinking; other boards keep the generated tier-band SVG. Low-quality manga-panel screenshots were removed instead of shipped. |
| Art rights | The 28 preview files were downloaded from a public competitor CDN at the owner's direction. **This repository does not own the copyright and the download is not a redistribution licence; rights remain with the original owners.** If a rights holder objects, remove the `TEMPLATE_COVERS` entries or revert `e9c3f0e` / `f1a0ce5`; the pages fall back to generated tier-band SVG. |
| Cover copy | Changed “Each cover previews the starter picks” to “Each cover previews the board's subject”; the images are illustrative, not a claim about tier placement. |
| Tests after cover art | **36/36** pass, including image-grid rendering and 4-image assertions. |
| Deploy 5 (cover assets) | `e9c3f0e929e8e755381646a31f7c560b8f81496b`, version `1e355bcc-651d-4601-837b-292f522e7b0a`; `/api/health` matched. |
| Deploy 6 (feature order) | `f1a0ce50c68394494165990803c6c2dfc43b00fb`, version `1acecc88-1e00-441e-b6c4-d021da8289b1`; `/api/health` matched. Production `/templates` showed 24 loaded cover images and no broken asset responses. |
| Post-merge check | `BASE_URL=https://tier-list.org sh scripts/check-release.sh` → **passed** (`/`, maker, directory, keyword page, `/api/health`, sitemap keyword, robots). |
| Main before cover art | `origin/main` at `e6e59e0`; the cover-art commits are the next two. |
| Remaining | T-CONTENT-02 (36 pending rosters) and T-CONTENT-03 (long-tail coverage; regenerate the report before the next batch). |

## Known limits at launch

- English only.
- No payments, credits or ads.
- No iframe embed.
- Google Trends collection runs on the Mac; a machine that is off produces a
  stale digest rather than a silently empty queue.
- IndexNow acceptance is pending; Bing Webmaster URL submission succeeded.
- Auto-approved pages with fewer than ten items are live but `noindex`; 147
  such pages exist in the initial queue.
- Maker images are public to anyone with the URL, max 5 MB, and are not
  moderated yet. Do not upload private or sensitive images.
- Competitor-only products (alignment charts, image generator, live voting,
  mobile app, blog) are not cloned; see T-COMP-01 for the product decision.


## Release tags / withdrawn build

- `018a232` — `v1.0.0`, `deploy-20261026`: first production launch.
- `3b7d31e` — **WITHDRAWN**, never live. Its build failed because
  `src/worker.js` still imported the removed `html` helper.
- `95fc5db` — `v1.0.1`, `deploy-20261026-final-fixed`.
- `02e1c77` — `v1.1.0`, `deploy-20261026-v1.1.0`: images, feedback,
  one-click decisions, auto-approve.
- `063a431` — `v1.1.1`, `deploy-20261026-v1.1.1`: approve-all counts pending
  before the UPDATE; feedback browser smoke runs outside the login gate.
- `3fe3e70` — `v1.1.2`, `deploy-20261026-v1.1.2`: current live commit, dead
  feedback query exports removed. `/api/health` reports this SHA and version
  `eb0df244`.
- `deploy-20261026-final` was deleted and recreated at `95fc5db` after the
  failed build. That is a process deviation from "do not delete a pushed tag";
  it is recorded here rather than hidden. Use `deploy-20261026-final-fixed` as
  the immutable evidence tag; do not treat `deploy-20261026-final` as history.

## 2026-10-28 — payments through the shared gateway

| Gate | Evidence |
|---|---|
| Deployed commit | `ed350ad14d47d7e9546aa29310f11d6db12f94e6` carries every line of code in this release. `/api/health` reports the tip of `main` (this file included) — the commits after `ed350ad` change nothing but `docs/` — with `checkout=true` and `checkout_callback=true`. Verified live after each deploy, not inferred from the push |
| Unit/regression | `node --test tests/*.test.mjs` → **72/72 pass**, including price-tamper, rate-limit, callback-signature, ledger-transition, CSP and ad-gating tests |
| Release check | `BASE_URL=https://tier-list.org sh scripts/check-release.sh` → **PASS — 55 checks** |
| Production browser smoke | `BASE_URL=https://tier-list.org node scripts/browser-smoke.mjs` → **PASS** — no console errors, no 4xx/5xx, 390px overflow 0 on five pages |
| Gateway registration | app `tier-list-org` in the control API; Stripe Payment Method Domain `pmd_1UVLtaG6vpiuaOqLEabt1b6c` created and enabled for `tier-list.org` before the app would register (the control API answers 422 without it) |
| Worker secrets | `YITO_PAY_APP_KEY`, `YITO_PAY_CALLBACK_SECRET`, `YITO_PAY_CALLBACK_SECRET_VERSION` all reported present by the onboarding verifier |
| Live checkout creation | `POST /api/checkout` with a QA email → **201**, a `pk_live_…` publishable key, a `cs_live_…` client secret and an `order_id`; the ledger row is written `pending` with `amount_cents=900`, `currency=usd` |
| Signature rejection | `POST /api/webhooks/yito` with a forged body → **401** on production |
| Sheet rendering | The inline sheet opened, painted and closed with **no console errors** after the CSP fix in this release; screenshot `docs/evidence/2026-10-28-payments/payment-sheet-desktop.png` |
| Pricing page | Four tiers render on desktop and on 390 px: `docs/evidence/2026-10-28-payments/pricing-desktop.png`, `pricing-mobile.png` |
| QA cleanup | The 6 `pending` ledger rows created while testing were deleted from production D1; `SELECT COUNT(*) FROM orders` = **0**. No card was charged and no Stripe session was paid |

### Two defects this release found and fixed

- **The legal pages denied the ad script they load.** `/about`, `/privacy` and
  `/terms` said the site carries no advertising while `layout.js` loaded
  AdSense and GA4 on every public page. Fixed in `e841ba3`; the ad script is now
  also absent from `/pricing` and the receipt page, which is what the policy
  text now says.
- **A nonce in `style-src` makes `'unsafe-inline'` inert.** The payment sheet
  injects its `<style>` inside a shadow root, which cannot carry the page
  nonce, so the sheet arrived unstyled and logged a CSP violation. Fixed in
  `ed350ad` by dropping the nonce from `style-src` on the two money pages only;
  scripts stay nonce-gated everywhere. A unit test now asserts the pairing, so
  the two directives cannot be recombined by accident.
