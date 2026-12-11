# ADR 0006 — the paid export is offered after the free one, not before it

- **Date**: 2026-11-08
- **Status**: accepted

## Context

Pro Export is one one-time $9 unlock: 3850 px instead of 1400, an optional
transparent background, and no credit line. It is the only thing the site
sells, and it has never produced a paid order.

Two numbers set the shape of the fix. `/pricing` recorded 10 views in the week
to 2026-11-03 while the site took roughly 950 clicks from Google in the same
week, and `/api/events` recorded 7 `png_export` against 1,587 `maker_open`.
The only route to the offer was a toolbar link (`data-maker-pro`) that is
hidden until `/api/entitlement` answers, sits among ten other buttons, and
leads to a page whose first fold is a comparison table rather than a decision.

A second, quieter problem: the offer had no moment. A visitor who has just
exported a 1400 px PNG is holding the exact artifact the paid version
improves. A visitor who has not exported anything is being sold an upgrade to
a file they have never seen.

## Decision

1. The offer is rendered by `renderMaker` in `src/ui/maker.js` and ships
   `hidden`. It is revealed from the `canvas.toBlob` callback in
   `public/maker.js`, which is the same callback that reports `png_export`, so
   the two cannot drift apart.
2. It is never shown when `proExport` is true — the entitlement answer that
   already gates the transparent-background toggle gates this too.
3. It sits in the document flow beside the status line, not in a `position:
   fixed` bar and not in a `<dialog>`. The existing `.maker-next` bar is
   fixed on purpose (it appears mid-drag); this one appears after a download,
   when the board is idle, and a fixed element would cover the last tier row
   on a phone.
4. Dismissal is stored in `sessionStorage` under `tier-list-upsell`, matching
   the coach bar and the next-step bar. Dismissing it is final for the visit
   and does not follow the reader to the next page in the same tab.
5. It names the three entitlements and the price in the markup rather than
   paraphrasing "upgrade", so the claim is testable. A unit test asserts the
   width, the price and the `/pricing#pro-export` target; the browser smoke
   suite asserts it appears after a real export on desktop and mobile, and
   dismisses.

## Consequences

- The toolbar link stays. It is the only path for a visitor who wants the
  paid file before exporting, and it is what `/pricing#pro-export` deep-links
  from elsewhere.
- `cta_click` gains `label: "export-pro"`, which the D1 events table already
  accepts. The effect is measurable within a week: `png_export` rows that are
  followed by a `cta_click`, and `pricing_view` per session.
- Nothing here changes the free export. A visitor who never wants the paid
  file loses one line of text on dismiss.
- The 10 `pricing_view` a week are not fixed by this. They are a symptom of
  the site's traffic being board lookups rather than tool shopping, which is
  an acquisition problem, not a page problem.
