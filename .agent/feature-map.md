# Feature and verification map

| Feature | Runtime path | Implementation | Verification |
|---|---|---|---|
| Maker, draft, undo, rows, uploads | `/tier-list-maker`, `?edit=`, `?remix=` | `public/maker.js`, `src/ui/maker.js`, `src/worker.js` | `scripts/core-e2e.mjs`: editor/persistence/failure-states |
| Anonymous saved board | `/api/lists`, `/t/<id>`, `/embed/t/<id>` | `src/api/lists.js`, `src/db/lists.js`, shared/embed pages | local real D1/R2 E2E; `tests/security-concurrency.test.mjs` |
| PNG and Pro | maker Export, `/pricing`, `/api/checkout`, `/api/webhooks/yito`, `/api/entitlement` | `public/maker.js`, `public/pay.js`, `src/payments`, `src/db/orders.js` | payment unit/SQLite tests; Pro renderer fixture; real Yito/Stripe sandbox separately required |
| Votes and rate limiting | `/api/votes`, keyword community block | `src/api/votes.js`, `src/db/votes.js`, `src/db/rate-limits.js` | unique-vote/threshold/concurrency tests |
| Priority-topic content | `/tier-list/{pokebonk,bfdi-characters,aba,z-universe-energy-burst}` | curated data, `src/content/pages.js`, `src/pages/keyword.js` | `docs/content-evidence-20261109.json`, content QA + browser pages suite |
| Search, aliases, related topics | `/tier-lists?q=`, home topic links | `src/content/search.js`, `src/data/query-aliases.js`, directory/home pages | discovery tests + actual browser search form |
| Metadata/indexability | public pages, robots/sitemap | `src/seo`, `src/pages/facet.js` | `npm run audit:seo`, metadata/schema tests; share/search/edit noindex |
| Content publication | local candidate -> reviewed publish | `scripts/growth/write_pages.py`, `scripts/content-qa.mjs` | content fingerprint gate + Python writer tests |
| Measurement | `/api/events`, server save/checkout/callback events | `public/analytics.js`, `src/analytics`, `src/db/events.js`, migration0032 | `scripts/growth/quality_evidence.py`, analytics/SQLite/Python tests |
| Release | exact version upload/deploy + `/api/health` | `scripts/deploy.mjs`, `scripts/verify-live.mjs`, `scripts/check-release.sh` | CI quality workflow; recorded prior version; release report |

Browser runner uses local isolated state and verifies its browser processes exit.
Launcher completion follows the child `exit` event; inherited stderr can delay
`close` after the launcher and isolated browser group have already exited.
Source edits during a matrix invalidate its result. Never count provider fixtures,
lab viewport measurements or AI source checks as real payments, field p75 or human review.
