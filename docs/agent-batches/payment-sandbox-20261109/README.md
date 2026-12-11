# Deferred payment acceptance — BLOCKED

The product release keeps the following six runtime files byte-identical to
production baseline `a81705c87bd57e438e45ac83e1129e0cabeece01`:

- `public/pay.js`
- `src/api/checkout.js`
- `src/api/yito-callback.js`
- `src/config/payments.js`
- `src/db/orders.js`
- `src/payments/reconcile.js`

The hardened versions and their three new SQLite settlement tests are preserved
at `e35ba8668dcbd68eef43000e5d900e60cf572306` and will be carried by the isolated
`quality/payment-sandbox-20261109` candidate. This is a scope split, not a claim
that the original real-provider acceptance passed. No production payment
credentials, prices, subscriptions, charges or refunds are changed.

Deferred changes: strict checkout price/currency rejection, callback identity and
body-size checks, early-revocation handling, order attribution, retry-safe
`purchase_completed` and server `checkout_started`. The six non-payment funnel
milestones can operate independently; reports must not interpret absent financial
events as zero demand or zero revenue. The nullable orders.attribution migration
column is reserved for the later candidate and is not populated by this release.

Retained baseline risks: out-of-order early revocation and gateway price drift
do not yet have the new guards. The current gateway remains the authority for
SKU/price and callback authenticity. Neither local renderer fixtures nor unit
tests certify real Stripe settlement.

Required before accepting the payment candidate: a site-specific Yito/Stripe
Sandbox, USD 9.00 (900 cents) one-time `pro-export` SKU and callback configuration; real success,
cancel, decline, duplicate/late callback and entitlement evidence. Keep keys out
of reports. Never use a production card, initiate a real refund, or change a live
product to manufacture acceptance. Missing configuration is an access blocker,
not a request to repeat the user's existing repository/deployment authorization.
