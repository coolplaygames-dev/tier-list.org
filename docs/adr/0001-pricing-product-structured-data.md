# ADR 0001 — /pricing marks up one product, and only what it can prove

- **Date**: 2026-10-30
- **Status**: accepted. Amended 2026-11-04: the quote tiers left the page.
  The shelf is Free and the $9 Pro Export. `POST /api/quote` returns 410.
- **Context**: Search Console reported `tier-list.org` twice in one hour —
  Merchant listings (`Missing field "image"` — critical, plus `shippingDetails`
  and `hasMerchantReturnPolicy`) and Product snippets (`Missing field "review"`,
  `Missing field "aggregateRating"`). One item, the `Product` node emitted by
  `src/pages/pricing.js`.

## What the page was saying

The node claimed a single product ("Tier List Pro Export") with three offers:
$9, $299 and $1,299. Two of those are commissioned work quoted per brief, not
a price anyone can pay at the stated number. To a search engine that reads as
one item available from $9 to $1,299 — a range no buyer will ever be offered.

## Decision

1. **One `Product`, one `Offer`.** The node now describes only the tier that
   can be bought in place (`mode === "instant"`), priced from `PLANS`. The
   quote tiers are described by the page copy, the comparison table and the
   FAQ; they are services without a fixed price and gain nothing from product
   markup.
2. **`image` added** (`/og.png`, 1200×630, crawlable, same origin). This is the
   only field Google treats as critical: without it the merchant listing is
   dropped entirely. The site has no product photography, and og.png is the one
   image that shows the artefact being sold — a finished board.
3. **`review` and `aggregateRating` stay absent.** Both are suggestions, both
   can only be added when real buyers have left real ratings, and both are
   reported as spam when invented. `AGENTS.md` already forbids fabricated data;
   this ADR records that the rule outranks a Search Console warning.
4. **`shippingDetails` stays absent.** The unlock is applied in the buyer's
   browser the moment the gateway confirms payment. Google lists offer-level
   shipping as recommended, and only meaningful for physical goods; describing
   a shipment that does not exist to clear a warning is the same lie as a fake
   rating, one field over.
5. **`hasMerchantReturnPolicy` added** — `MerchantReturnNotPermitted`, US.
   A delivered digital unlock is not returned; the refund promised in the FAQ
   covers an unlock that never arrived, which is a delivery failure, not a
   return.

## Consequences

- The critical Merchant listing issue is gone; the two shipping/return
  suggestions reduce to the one that cannot be answered truthfully
  (`shippingDetails`). That warning is expected to persist and is not a defect.
- The Product snippet warnings for `review`/`aggregateRating` persist until
  real reviews exist. If reviews are ever collected, add them here — not
  before.
- `npm test` (`tests/structured-data.test.mjs`) and `npm run audit:seo`
  (`checkProducts`) now fail if a `Product` ships without an image, without a
  positive price, without a return policy, or with a fabricated rating.
