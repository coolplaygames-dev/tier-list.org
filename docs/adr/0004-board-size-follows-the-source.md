# ADR 0004 — a board is as large as its source, and the page has to carry it

- **Date**: 2026-11-01
- **Status**: accepted
- **Context**: every board published before this pass fit inside the 240-item
  save cap, so nothing tested the upper end. The 2026-11-01 research pass could
  cite complete rosters for two large subjects — 706 units from the Fire Emblem
  Heroes `Units` cargo table and 417 villagers from Nookipedia — plus 164
  Shindo Life bloodlines and 108 Idle Heroes heroes. Publishing those boards
  exposed three limits that were invisible at 40 items: a 240-item save cap that
  would silently truncate the roster on the first admin save, a 1.4 MB page
  weight on the 706-item board, and an unranked pool of hundreds of chips that
  nobody can find anything in.

## Decision

1. **The source sets the roster size; the code follows the source.** Do not
   trim a verified roster to fit a cap. `MAX_ITEMS` in `src/lib/list-data.js`
   goes to 1200, and `parseItems()` in `src/lib/validate.js` uses the same
   constant so the save endpoint cannot silently drop what the curated entry
   carries. The real bound on a request is the 64 KB body limit on `/api/lists`,
   which the cap only backstops.
2. **A cap exists to bound a request, not to shape content.** If a future
   roster needs more than 1200 items, raise the constant and the body limit
   together; do not let a curated entry be silently clipped.
3. **Controls that cannot work without JavaScript are built in JavaScript.**
   Six vote buttons per item is 4,236 buttons on the 706-item board — about a
   megabyte of SSR markup for controls that do nothing until `app.js` runs. The
   server now emits an empty `[data-vote-group]` per row (name and slug both
   already in the DOM) and `public/app.js` fills it. Page weight on that board
   falls from 1.39 MB to 618 KB with no change in behaviour, and voting still
   works with the script blocked — by not appearing.
4. **Above 40 pool items the editor offers a filter.** Below that a pool is a
   glance; above it, it is a wall. `FILTER_AT` in `src/ui/maker.js` renders a
   search input that narrows the unranked chips client-side, with a no-match
   message rather than an empty box.

## Consequences

- The five boards publish at full roster size: 706 / 417 / 164 / 108 / 15, all
  verified row-for-row against their cited source.
- Largest page on the site is now 618 KB (Fire Emblem Heroes) versus 174 KB for
  the previous largest (Evomon, 100 items). That is the cost of a complete
  roster; a partial roster would be a different, worse page.
- `tests/unit.test.mjs` asserts the largest curated roster survives
  `normaliseListData` intact, and that the vote markup is one empty group per
  row. A future cap change that clips a roster fails the suite.
- Admin saves of a 700-item roster now round-trip; before, they saved 240 and
  returned 200, which is the worst kind of failure.

## Alternatives rejected

- **Cap boards at 200 and publish "top 200" for the big subjects**: the source
  is not ranked, so "top 200" would be an invented ordering. Rejected.
- **Keep the SSR vote buttons and lazy-load the rows**: the markup cost is paid
  by every reader before any script runs, including crawlers. Rejected.
- **Paginate the record table**: splits one board across URLs for no reader
  benefit; the table is a reference, and a filter already exists on the page.
