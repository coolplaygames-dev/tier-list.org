-- Expansion 15: three queued Roblox games whose rosters are now citable.
-- Sources, spellings and the verification date live in src/data/expansion15.js.
-- Every name appears verbatim in the cited page's unit table; no ranking is
-- copied, and each board ships unranked so the reader's order stays their own.
--
-- These three rows already exist as `pending` trends seeds. The UPDATE is the
-- promotion path and refuses to touch any row a human has already decided on
-- (status, source, reviewed_at, approved_at and items_json must all still be
-- untouched). The INSERT below only fires on a database that has never seen the
-- seed, so a fresh local DB ends up in the same state as production.

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-10-30T12:00:00.000Z', reviewed_at = '2026-10-30T12:00:00.000Z',
  note = '28 names verified against togame.io (Anime Galaxies unit table). Unranked template; no tested meta claim.'
WHERE slug = 'anime-galaxies' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-10-30T12:00:00.000Z', reviewed_at = '2026-10-30T12:00:00.000Z',
  note = '20 names verified against allthings.how (Anime Zero weapons table). Unranked template; no tested meta claim.'
WHERE slug = 'anime-zero' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-10-30T12:00:00.000Z', reviewed_at = '2026-10-30T12:00:00.000Z',
  note = '22 names verified against togame.io (Candy Kingdom Defense unit table). Unranked template; no tested meta claim.'
WHERE slug = 'candy-kingdom-defense' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('anime-galaxies', 'tier list anime galaxies', 'Anime Galaxies', 'gaming', 'approved', 'editorial', 78, '2026-10-30T12:00:00.000Z', '2026-10-30T12:00:00.000Z', '2026-10-30T12:00:00.000Z', '2026-10-30T12:00:00.000Z', '28 names verified against togame.io (Anime Galaxies unit table). Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('anime-zero', 'tier list anime zero', 'Anime Zero', 'gaming', 'approved', 'editorial', 90, '2026-10-30T12:00:00.000Z', '2026-10-30T12:00:00.000Z', '2026-10-30T12:00:00.000Z', '2026-10-30T12:00:00.000Z', '20 names verified against allthings.how (Anime Zero weapons table). Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('candy-kingdom-defense', 'tier list candy kingdom defense', 'Candy Kingdom Defense', 'gaming', 'approved', 'editorial', 68, '2026-10-30T12:00:00.000Z', '2026-10-30T12:00:00.000Z', '2026-10-30T12:00:00.000Z', '2026-10-30T12:00:00.000Z', '22 names verified against togame.io (Candy Kingdom Defense unit table). Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

-- anime-galaxies-2 was folded into anime-galaxies while the parent was still
-- waiting on a roster. The parent publishes now, so the note stops saying it is
-- blocked. A rejected row stays rejected; only its pointer is refreshed.
UPDATE keywords SET note = 'Folded into anime-galaxies, which now carries a cited unit list.'
WHERE slug = 'anime-galaxies-2' AND status = 'rejected';

-- The remaining queued Roblox games with no citable ten names stay pending.
-- In particular azeroth-survivors (9 classes) and aion-2 (9 classes) cannot
-- clear the ten-item publish gate without inventing an entry, so they are left
-- pending on purpose rather than padded.
