# ADR 0002 — a trend term earns a page only when a roster can be cited

- **Date**: 2026-11-01
- **Status**: accepted
- **Context**: the 2026-10-26 → 2026-11-01 Trends drop (10 folders, 600 raw
  queries, 519 canonical terms) left 145 canonical terms uncovered. The obvious
  move — turn the uncovered list into pages — is the one move this site cannot
  make, because `AGENTS.md` forbids invented rosters and every board needs ten
  named items before it can be indexed.

## Decision

1. **Coverage is measured against cited names, not against demand.** A term
   becomes a page only when a source that can be linked names at least ten
   items for it. Demand decides the order we research in; it never decides what
   gets published.
2. **The source's ranking is never republished.** Where the source is a tier
   list, the roster is taken and the tiers are dropped; where the source is a
   dex, a class directory or a units database, only the names travel. The board
   ships unranked and the reader orders it. This is the same rule
   `expansion14`–`16` already follow, now written down.
3. **A partial roster is trimmed, not padded.** Three entries on the Cookie Run
   wiki's Crumble list are costume titles and one row of the Evomon dex is a
   table label; both are excluded and the page says so. `grow-a-chicken-fighter`
   publishes the 19 chickens the catalogue calls confirmed and leaves the
   unconfirmed ones out.
4. **A dead subject gets no page, however good the keyword.** `bizarre-lineage`
   showed Breakout interest, but the game was removed from Roblox and the only
   citable source stopped maintaining its ranking. It stays uncovered and the
   page is not built; a tier list for a game nobody can play is a page that can
   only decay.
5. **Near-duplicate queries fold into the board they describe, and only
   there.** `monster hunter outlander`, `mh outlanders`, `fire emblem fortunes
   weave`, `dungeon lootr class` and `slayers 2 clan` all resolve to the board
   whose roster answers them. `monster hunter outlanders weapon` does not: the
   roster carries Adventurers, not weapons, so folding it would send a reader
   to a page that cannot answer the question.

## Consequences

- The uncovered count falls from 145 to 128 without a single invented name; the
  remaining gap is roster verification, not keyword discovery. **Correction
  (2026-11-01, roster pass):** those two figures were measured on a narrower
  input and do not reproduce. On the full ten-folder set the same harness gives
  229 uncovered canonical terms before the 17-board pass and 190 after the
  28-board pass that followed — see `docs/open-items.md`, T-CONTENT-03.
- Seventeen boards and 1,046 names were added in this pass. Every roster has a
  `sources` entry with a URL and a `checkedAt` date, and `keywordSchema` copies
  those URLs into the page's `citation`.
- Re-research is expected: these are live games, so a roster is a snapshot.
  `contentUpdatedAt` records the snapshot date rather than the deploy date, and
  refreshing a roster means editing one file and bumping that date.
- The rule costs pages. It is meant to.

## Alternatives rejected

- **Publish a page per uncovered term with a template roster**: violates
  `AGENTS.md`, produces thin pages that Google will crawl once and ignore, and
  spends the site's one durable asset — the claim that its rosters are real.
  Rejected.
- **Copy the source's tiers to look more useful**: a copied ranking ages into a
  claim nobody here can defend, and the first balance patch makes the page
  wrong while it still looks authoritative. Rejected.
- **Publish `bizarre-lineage` from the archived tier list**: the source has
  stopped ranking it because the game is gone. A page whose only fact is
  historical does not answer "tier list bizarre lineage". Rejected.
