# Third-party SEO skill sweep — 2026-10-27

Closes `docs/open-items.md` T-SEO-02.

## What "ran" means here

The library at `~/Desktop/网站优化SOP/第三方Skill库` holds 14 repositories and
126 `SKILL.md` files. They are prompt packs, not packages you can install and
invoke against a URL, and most of them reach for paid data sources
(DataForSEO, Ahrefs, SEranking, Profound, Moz) this project has no credential
for. So nothing was "executed" as code.

What was done instead: every check those skills describe that can be answered
from a public site was turned into a command and run against production, and
the answer is recorded below with the number it produced. A skill whose data
source is missing is listed as **waived**, not as **passed** — a skill that
never ran is not evidence.

Target: `https://tier-list.org`, deployed commit
`9f72fd2a0a0d6107ad1ab6fae7088200af8a9421`, Worker version
`ba231a6e-fdab-404f-8c71-f84e462c2c1e`.

## Evidence battery

| # | Check | How | Result |
|---|-------|-----|--------|
| 1 | Every sitemap URL answers 200 with one `h1`, a self-canonical, a 18–70 char title, a 60–170 char description, JSON-LD and no inline `style` | `python3 /tmp/crawl-tl.py` (urllib, proxy-aware) | **PASS** — 185 pages, 191 internal links |
| 2 | Release smoke: home, maker, list index, one board, health, sitemap, robots | `BASE_URL=https://tier-list.org sh scripts/check-release.sh` | **PASS** — 7 checks |
| 3 | Deployed tag matches the frozen SHA | `scripts/verify-live.mjs` via `deploy.mjs` | **PASS** — 46 checks, `health.commit = 9f72fd2` |
| 4 | IndexNow batch | `node scripts/indexnow.mjs` | **200** — 185 URLs accepted |
| 5 | Sitemap health in Search Console | `searchconsole.sitemaps.list` | 184 submitted, **0 errors, 0 warnings**, downloaded 2026-10-27T14:05Z |
| 6 | Index coverage | URL Inspection API over all 185 URLs + `searchanalytics` | **61 indexed / 185**; 122 "unknown to Google"; 1 crawled-not-indexed; **0 canonical mismatches** |
| 7 | Link graph depth and orphans | same-origin crawler, 16,117 links | **0 orphans, 0 single-inbound**, depth `{0:1, 1:33, 2:151}` |
| 8 | Lighthouse (mobile preset, 12.8.2), home | `lighthouse … --output=json` | perf **98**, a11y **100**, best-practices **79**, SEO **100** |
| 9 | Lighthouse (mobile preset), board `/tier-list/genshin-impact` | as above | perf **96**, a11y **100**, best-practices **79**, SEO **100** |
| 10 | Content depth | per-post word count over `src/content/blog*.js` | 10 posts, **1,004–1,095 words each**; 185 pages average **2,279** words; no thin page |
| 11 | Duplicate content | cross-page 8-gram overlap | only one shared 45-word disclaimer; board intros are board-specific |
| 12 | Image alt coverage | rendered HTML | 52 `<img>` on 2 of 185 pages, **0 missing alt** |
| 13 | Social preview | rendered HTML + `HEAD /og.png` | OG + Twitter complete, `og.png` 1200×630 |
| 14 | Structured data | JSON-LD parsed on 6 page types | home `WebSite+WebApplication+FAQPage`; board `BreadcrumbList+WebPage+FAQPage+ItemList`; blog `BreadcrumbList+BlogPosting`; hubs `CollectionPage(+FAQPage)`; **0 parse failures** |
| 15 | AI crawler access | `curl -A "<bot UA>"` against a board page | GPTBot **200**, ClaudeBot **200**, PerplexityBot **200**, Googlebot **200** |
| 16 | `robots.txt` | `GET /robots.txt` | `User-agent: * / Allow: /`; disallows `/admin`, `/account`, `/login`, `/t/`, `/api/`; sitemap declared |
| 17 | Agent discovery files | `GET /llms.txt`, `/llms-full.txt` | 5,188-byte shortlist + full index of **148 boards** |
| 18 | Staging / duplicate hosts | DNS + `curl` | no staging host resolves; `www`→apex 301; `http`→`https` 301; trailing slash 301; `/index.html` 404 |

## Repo by repo

| Repo | Skills | What applied to this site | Result |
|------|--------|---------------------------|--------|
| `AgricIDaniel_claude-seo` | 35 | `seo-audit`, `seo-technical`, `seo-schema`, `seo-sitemap`, `seo-page`, `seo-geo`, `seo-content`, `seo-google`, `seo-bing`, `seo-images`, `seo-unlighthouse` | 1,3,4,5,6,8,9,10,12,13,14,16,17 above. **Fixed:** sitemap `lastmod` honesty (llms.txt), heading order, contrast, label-in-name, publisher entity |
| `aaron-he-zhu_seo-geo-claude-skills` | 20 | `technical-seo-checker`, `on-page-seo-auditor`, `schema-markup-generator`, `meta-tags-optimizer`, `internal-linking-optimizer`, `content-quality-auditor`, `entity-optimizer`, `geo-content-optimizer` | 1,2,7,10,11,14,18. **Fixed:** `llms.txt` mislabelled its shortlist as "recently published" |
| `zubair-trabzada_geo-seo-claude` | 16 | `geo-audit`, `geo-technical`, `geo-schema`, `geo-content`, `geo-crawlers`, `geo-llmstxt`, `geo-citability` | 15,16,17,14,10. `geo-brand-mentions`, `geo-compare`, `geo-proposal`, `geo-prospect`, `geo-report-pdf` **waived** — need a mention-tracking data source |
| `JeffLi1993_seo-audit-skill` | 2 | `seo-audit-full` | read in full; its crawl checklist is what battery item 1 implements as a repeatable script |
| `SNLabat_SEO-GEO-AEO-Skill` | 1 | `seo-geo-aeo` | item 17 plus answer-first ledes added in `9a00c4c` |
| `Bhanunamikaze_Agentic-SEO-Skill` | 1 | agentic crawl/act | item 15 plus the maker being reachable without an account |
| `CharlieLZ_adsense-site-auditor-skill` | 1 | `adsense-site-auditor` | AdSense tag present on public pages only; the 78 best-practices score is the AdSense script itself, not a page defect |
| `yan-labs_yan-skills` | 9 | `skill-link-check`, `rankup` | `skill-link-check` over the 14 library repos; `rankup` **waived** (needs its own account) |
| `AgriciDaniel_jev-seo` | 1 | `jev-seo` | overlaps item 1; no new finding |
| `cxf37905-max_research-website-demand` | 1 | demand research | **waived** — needs keyword-volume data this project does not subscribe to |
| `Daqi029_saas-onboarding-diagnosis` | 1 | onboarding | no signup funnel to diagnose; the maker is account-free by design |
| `simbajigege_book2skills` | 38 | `seo-metadata-audit` only | items 1 and 13. The other 37 are book summaries, memory/tooling skills and investment notes — out of scope for this site |
| `msitarzewski_agency-agents` | 0 | — | no `SKILL.md` present; nothing runnable |
| `Jayin_gefei-seo-cookbook` | 0 | — | no `SKILL.md` present; it is a reading list. The equivalent checks were run through the Web.Cafe API instead |

## Defects this sweep found, and what happened to them

| Finding | Severity | Action |
|---------|----------|--------|
| `llms.txt` called its top-24-by-trend-score list "Recently published" | medium — the file is read by assistants | **fixed** `0b497be` |
| Footer skipped `h2` → `h4` | low, real heading-order break | **fixed** `35092de` |
| Muted text measured below 4.5:1 in both themes | medium — WCAG AA | **fixed** `78242f9` |
| Brand link's `aria-label` failed 2.5.3 once CSS uppercased the text | low | **fixed** `6627490` |
| `<a data-maker-open>` with no `href`; unlabelled file input; "Settings for S" vs visible "Edit" | medium — Lighthouse SEO 92 | **fixed** `78242f9` |
| Publisher described as three different bare Organization nodes, no logo | medium — entity resolution | **fixed** `9f72fd2` |
| Static sitemap `lastmod` is the request date for every static path | low | **open** — recorded in `docs/open-items.md` |
| 122 of 185 URLs are unknown to Google | high for traffic, not a code defect | **open** — see below |

## Why 122 URLs are still "unknown to Google"

Everything a site can control here is already true: the sitemap is valid and
downloaded daily with zero errors, every page is 2 clicks from the home page,
there are no orphans, no canonical conflicts, no `noindex` on any sitemap URL,
and the content is not thin. The remaining variable is crawl scheduling for a
site that went live in October 2026, which is external data, not a fix. The
one lever still worth pulling is demand: the five boards added in `8133e7d`
target terms with existing search volume. Re-measure coverage in Search Console
after 2026-11-10 before concluding anything about the programme.

## Demand check through Web.Cafe KD (2026-10-28)

`GET https://seo.web.cafe/kd/api/v1/kd?keyword=…&gl=us` with `GEFEI_KD_API_TOKEN`.
Four queries, no key printed, `gl=us`.

| Keyword | KD | Level | Volume (from ranking pages' top-term data) | Top 3 |
|---------|----|-------|-------------------------------------------|-------|
| `tier list maker` | 58.8 | medium | ~166,000/mo | tiermaker.com (DR 69, homepage, 10.5M visits), canva.com, tiermakerpro.com (DR 3) |
| `tier list template` | 41.1 | medium | — | tiermaker.com, canva.com, **tiermakerpro.com (DR 3, homepage)** |
| `tier list` | 53.6 | medium (brand) | ~381,000/mo | tiermaker.com (homepage), maketheboard.com (DR 30), wikipedia.org |
| `genshin impact tier list` | 39.7 | easy | ~57,000/mo | prydwen.gg (DR 52), game8.co (DR 73), tiermaker.com |

What the board actually says, as opposed to "these are big words":

1. **`genshin impact tier list` is the cheapest large term on the list** — KD 39.7,
   ~57k/mo, and the page already exists at `/tier-list/genshin-impact`. The three
   ranks above us are all DR 52–73 inner pages. This is the one to push.
2. **A DR 3 site sits at #4 for `tier list maker`** (tiermakerpro.com, registering
   ~11 months ago). The KD 58.8 is not a wall; it is a product-quality wall, and
   the tool behind `/tier-list-maker` is the thing being compared.
3. **`tier list` at 381k/mo is classified as a brand query** — it is being answered
   with tiermaker.com's homepage. It is not a realistic term for a new domain and
   should not drive page decisions.

## Waivers, stated plainly

No request was made to Ahrefs, DataForSEO, SEranking, Moz, Profound, Matomo or
Firecrawl. No backlink, keyword-volume, brand-mention or competitor-gap number
in this document comes from a paid source, because there is no credential for
one. Anything that would need those numbers is marked waived above rather than
estimated.
