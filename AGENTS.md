# AGENTS — tier-list.org

## Invariants

- **No inline `style` attributes.** CSP is `style-src 'self' 'nonce-…'`.
  Tier colours are classes (`t-s`…`t-f`), not `style="--tier:…"`. A new colour
  is a new class plus a token, not an exception to the CSP.
- **No fabricated data.** No fake player counts, patch notes, testimonials,
  ratings or “updated today” timestamps. `reviewed_at`/`last_seen_at` come from
  D1; if they are absent, the page says so.
- **One canonical page per subject.** `src/lib/terms.js` owns canonicalisation
  (token order, year suffixes, subject aliases). Add aliases there, not as a
  second page.
- **Approval vs indexability.** Manual approval still refuses fewer than ten
  named items (`canPublish` / `MIN_ITEMS`). `AUTO_APPROVE=true` may create an
  approved page without a roster, but such a page MUST render `noindex` and
  MUST stay out of `/sitemap.xml` until it has ten items. `loadPublished()`
  filters to indexable pages; do not remove that filter to “show everything”.
- **Rejected stays rejected.** `ingestObservation` must not resurrect a rejected
  term. Do not add an “auto-revive” path.
- **Trends run locally.** Google rate-limits Cloudflare egress. The Worker cron
  sends the digest and prunes tables; `scripts/trends-ingest.mjs` collects.
- **Growth writes are frozen (2026-11-26).** Charlie stopped automatic updates
  and new pages. `refresh.py --scheduled` and `write_pages.py --publish-cited`
  do nothing unless `TIERLIST_GROWTH_PUBLISH=1`. Leave the lucen timer
  `tierlist-growth-refresh.timer` disabled. Do not re-enable it. The 07:00
  Worker cron only sends the daily mail and prunes sessions.
- **One email channel per purpose.** Decision cards only to
  `DECISION_FEISHU_*`; no order/signup/credit/error traffic in that webhook.
  Decision tokens are single-use, 7-day, and only their digest is stored.
- **Maker images are public.** Uploads go to the private R2 bucket
  `tier-list-org-images` and are served through the Worker. Only same-origin
  `/api/images/u_…` URLs may be saved into a list; never accept an arbitrary
  third-party image URL.
- **Feedback is stored first, emailed second.** If the email provider fails, the
  row stays in D1 and the API reports `emailed:false`; do not lose the message.
- **Secrets never enter the repo.** `.dev.vars`, `~/.config/tier-list-org/`
  and Worker secrets only. Do not print a token in a report or a commit.

## Verification before claiming done

```bash
npm test
npm run smoke:browser
BASE_URL=http://localhost:8787 npm run audit:seo
BASE_URL=http://localhost:8787 npm run check:release
```

For a deploy, also run `npm run deploy`; it asserts `/api/health` reports the
same commit SHA that was tagged. A 200 page is not proof that the deployed code
is the code you tested.

## Maker/client rules

- Use `textContent`/`createTextNode` for user text. Never build item/title
  markup with `innerHTML`.
- JSON embedded in `<script type="application/json">` must escape `<`
  (and U+2028/U+2029) before interpolation.
- `sameOrigin` is strict in production and flexible only on localhost /
  `*.workers.dev`; do not widen it further.
- Test the hostile fixture path: a title or item containing
  `</script><img src=x onerror=…>` must render escaped through save → share.

## Data

- `data/seed/*.csv` are the original exports; do not edit them. Regenerate
  `migrations/0002_seed_keywords.sql` with `node scripts/build-seed.mjs` only
  when intentionally rebuilding the launch queue, and never rewrite an applied
  migration in place — add a new one.
- `data/trends/` is audit output and gitignored.

## Reporting

State what was verified, with the command and the observed output. Distinguish
“implemented” from “tested in a browser” from “deployed and live”. A limitation
that remains (English only, no embed, local collector) is listed, not hidden.
