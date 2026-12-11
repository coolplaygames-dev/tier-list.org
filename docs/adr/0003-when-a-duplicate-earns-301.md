# ADR 0003 — a duplicate earns a 301 only once its target publishes

- **Date**: 2026-11-01
- **Status**: accepted
- **Context**: the 2026-10-27 curation pass found many near-duplicate slugs
  (`ff-resonance-visions`, `clover-rpg-magic`, `mw4-gun`, `astd`, `mayhem` …)
  whose canonical page was still `pending`. `PAGE_REDIRECTS` cannot carry those:
  a 301 whose target is not indexable sends a crawler from one dead URL to
  another, and Search Console reports the pair as a soft 404 rather than a
  consolidation. They were retired with 410 instead, which is at least true.

## Decision

1. **A duplicate redirects only to a page that is published.** `PAGE_REDIRECTS`
   entries are added at the moment the target ships, not when the duplicate is
   spotted. `scripts/kw-audit.mjs` resolves a redirect as covered, so an entry
   added early would also silently overstate coverage.
2. **Until then, the duplicate is retired with 410 and its reason says so.**
   `RETIRED_PAGES` carries "Folded into X, which is waiting for a verified
   roster" — a reader who lands there learns where the content went.
3. **A stale 410 is treated as an unfinished job, not a permanent choice.** Once
   the target publishes, the duplicate moves to `PAGE_REDIRECTS` and the 410
   lines are deleted. Leaving both would be a contradiction the router resolves
   by whichever map it checks first.
4. **A game whose service has ended gets no board, but it may still earn a
   301.** `naruto-blazing` (service ended 2021-02-09) is not a duplicate; the
   only living counterpart is `naruto-blazing-revival`, whose page states that
   it is a fan revival of the same game. The dead slug redirects there because
   a reader can act on that page and on a 410 they cannot. A dead game with no
   living counterpart (a 410 or a plain 404) is retired instead.

## Consequences

- Fifteen duplicates moved from 410 to 301 in the 2026-11-01 pass, exactly the
  set whose targets published here. The aion-2 and azeroth-survivors families
  stay on 410 because both targets remain pending.
- The redirect map and the retired map can be diffed against the published set
  at any time; `tests/keyword-coverage.test.mjs` asserts both directions, so a
  redirect into a pending page fails the suite instead of shipping.
- Every new board creates this obligation for its own duplicate slugs. The
  research notes must record which duplicates a page absorbs.

## Alternatives rejected

- **301 everything to the canonical slug and let the 404 sort it out**: the
  canonical page is a `pending` row, so the chain ends at a 404. Rejected.
- **Keep 410 forever, even after the target ships**: throws away the only
  signal that has accumulated on the duplicate. Rejected once the target is
  indexable.
