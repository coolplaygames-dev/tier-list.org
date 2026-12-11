-- Boards published by the 2026-11-01 content pass (expansion20). Each row is
-- approved only while it is still an untouched trends seed, so a row an editor
-- already reviewed is never overwritten by this migration.

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '15 names verified against en.wikipedia.org. Unranked template; no tested meta claim.'
WHERE slug = 'fire-emblem' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('fire-emblem', 'tier list fire emblem', 'Fire Emblem', 'gaming', 'approved', 'editorial', 15, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '15 names verified against en.wikipedia.org. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '706 names verified against feheroes.fandom.com. Unranked template; no tested meta claim.'
WHERE slug = 'fire-emblem-heroes' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('fire-emblem-heroes', 'tier list fire emblem heroes', 'Fire Emblem Heroes', 'gaming', 'approved', 'editorial', 10, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '706 names verified against feheroes.fandom.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '417 names verified against nookipedia.com. Unranked template; no tested meta claim.'
WHERE slug = 'animal-crossing' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('animal-crossing', 'tier list animal crossing', 'Animal Crossing', 'gaming', 'approved', 'editorial', 8, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '417 names verified against nookipedia.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '108 names verified against www.touchtapplay.com. Unranked template; no tested meta claim.'
WHERE slug = 'idle-heroes' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('idle-heroes', 'tier list idle heroes', 'Idle Heroes', 'gaming', 'approved', 'editorial', 9, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '108 names verified against www.touchtapplay.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '164 names verified against www.pocketgamer.com. Unranked template; no tested meta claim.'
WHERE slug = 'shindo-life' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('shindo-life', 'tier list shindo life', 'Shindo Life', 'gaming', 'approved', 'editorial', 11, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '164 names verified against www.pocketgamer.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;
