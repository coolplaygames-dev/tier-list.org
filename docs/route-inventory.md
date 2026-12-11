# Route inventory — 2026-11-09

Source: `src/worker.js`, `src/api/index.js`, baseline `a81705c87bd57e438e45ac83e1129e0cabeece01` and this branch. Parameterized routes below describe existing implementations, not new features.

| Page route | Purpose and access/indexing |
|---|---|
| `/` | home, maker and four topic entrances |
| `/tier-list-maker` | public maker; edit/remix queries noindex; board ID alone never grants API edit permission |
| `/alignment-chart-maker`, `/a/<ac_id>` | existing alignment tool and noindex shared alignment |
| `/tier-lists`, `/tier-lists/<category>` | directory/category; query/category search noindex, base directory canonical |
| `/templates`, `/templates/<category>` | template collections; category threshold controls indexability |
| `/tier-list/<slug>` | published topic; unknown real 404; insufficient content noindex |
| `/tier-list/<slug>/{codes,class,dps}` | sourced facet; minimum source rows gate indexability |
| `/trending` | trend observations; not an editorial review timestamp |
| `/blog`, `/blog/<slug>` | existing guides; unknown article 404 |
| `/t/<tl_id>`, `/embed/t/<tl_id>` | public read-only board and embed; noindex, missing ID 404 |
| `/pricing`, `/order/success?order_id=…` | one-time export offer and recovery; order page noindex, unguessable order capability |
| `/login`, `/account` | OTP/session; private/noindex; unauthenticated account redirects to login |
| `/admin`, `/admin/keyword/<id>` | authenticated configured admin only; noindex |
| `/d/<token>` | existing single-use digest decision capability; never include in analytics/artifacts |
| `/about`, `/contact`, `/privacy`, `/terms` | product/policy pages |
| `/random` | 302 to a published topic |
| `/robots.txt`, `/sitemap.xml`, `/ads.txt`, `/llms.txt`, `/llms-full.txt` | generated discovery/advertising files |
| legacy maker, template, category and topic aliases | 301 to known canonical targets; tested BFDI alias goes to `/tier-list/bfdi-characters` |

| API group | Methods | Permission / protection |
|---|---|---|
| `/api/health` | GET | public readiness and deployment metadata; no secrets |
| `/api/auth/request-code`, `/verify`, `/logout`, `/me` | POST, POST, POST, GET | OTP/rate limit/signed session; no real email sent in this test run |
| `/api/account/delete` | POST | existing authenticated deletion; not exercised against production |
| `/api/alignments` | POST | bounded normalized data and same-origin |
| `/api/lists`, `/api/lists/<tl_id>` | POST; GET/PUT/DELETE | anonymous create returns edit capability once; read omits hash; update/delete require owner session or edit token |
| `/api/votes` | GET/POST | hashed voter identity, atomic rate limit, unique voter/item; three votes per item for public community tier |
| `/api/events` | POST | same-origin, rate limit, field/event whitelist; client cannot submit purchase_completed |
| `/api/uploads`, `/api/images/<u_id>.<ext>` | POST/GET | 5MB stream cap + image magic/type check; only Worker image URLs can be saved |
| `/api/checkout`, `/api/checkout/status` | POST/GET | configured Yito app, fixed SKU/price; provider-paid ledger required for entitlement |
| `/api/webhooks/yito` | POST | exact-body HMAC, five-minute timestamp tolerance, 32KB cap, conditional ledger transitions |
| `/api/entitlement` | GET | signed cookie plus paid ledger state |
| `/api/quote`, `/api/feedback` | POST | existing product forms; bounded/rate-limited; external delivery not exercised |
| `/api/admin/{ingest,digest,daily-report,seed,keywords/approve-all}` | POST | existing ingest/admin authentication and authorization |
| `/api/admin/keywords.csv`, `/api/admin/keywords/<id>/{approve,reject,restore,items}` | GET; POST | authenticated admin/token controls; no production mutation performed |

Configuration names only: Worker `DB`, `IMAGES`, `EMAIL`, `CF_VERSION_METADATA`;
`SESSION_SECRET`, `INGEST_TOKEN`, `SITE_ORIGIN`, `APP_URL`, `ADMIN_EMAILS`,
`YITO_PAY_APP_KEY`, `YITO_PAY_CALLBACK_SECRET`, optional `YITO_PAY_BASE_URL`,
`RESEND_API_KEY`, `DECISION_FEISHU_WEBHOOK_URL`, `DECISION_FEISHU_SECRET`,
`GA_MEASUREMENT_ID`, `PLAUSIBLE_ORIGIN`, `ADSENSE_CLIENT`.
Local E2E uses generated local-only secrets with payment/telemetry disabled.
The canonical checkout's local config contains no Yito/Stripe sandbox settings.
Production secrets are not exportable proof of a sandbox; no values are recorded.
