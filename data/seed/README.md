# Seed exports

These are the Google Trends related-query exports that produced the launch
queue on 2026-10-26. They are kept so `scripts/build-seed.mjs` is reproducible
and so a reviewer can compare the generated `migrations/0002_seed_keywords.sql`
against the source. Do not edit them by hand.

- `relatedQueries*.csv` — the five window tabs for “tier list”.
- `searched_with_top-searches_*.csv` — top queries with interest and change.
- `searched_with_rising-searches_*.csv` — rising queries.
- `tier list_*.csv` — the keyword/domain export used for the first candidates.

The generated queue is pending by default. A keyword is only published after
review, and the review gate requires at least ten named items.
