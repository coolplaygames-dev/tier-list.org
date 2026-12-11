-- Boards published by the 2026-11-04 content pass (expansion21). Each row is
-- approved only while it is still an untouched trends seed, so a row an editor
-- already reviewed is never overwritten by this migration.

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-04T12:00:00.000Z', reviewed_at = '2026-11-04T12:00:00.000Z', note = '27 names verified against www.lolumen.com. Unranked template; no tested meta claim.'
WHERE slug = 'wow-midnight-dps' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('wow-midnight-dps', 'tier list wow midnight dps', 'WoW Midnight DPS', 'gaming', 'approved', 'editorial', 9, '2026-11-04T12:00:00.000Z', '2026-11-04T12:00:00.000Z', '2026-11-04T12:00:00.000Z', '2026-11-04T12:00:00.000Z', '27 names verified against www.lolumen.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-04T12:00:00.000Z', reviewed_at = '2026-11-04T12:00:00.000Z', note = '19 names verified against sailorpiecewiki.com. Unranked template; no tested meta claim.'
WHERE slug = 'sailor-piece-clan' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('sailor-piece-clan', 'tier list sailor piece clan', 'Sailor Piece Clans', 'gaming', 'approved', 'editorial', 3, '2026-11-04T12:00:00.000Z', '2026-11-04T12:00:00.000Z', '2026-11-04T12:00:00.000Z', '2026-11-04T12:00:00.000Z', '19 names verified against sailorpiecewiki.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-04T12:00:00.000Z', reviewed_at = '2026-11-04T12:00:00.000Z', note = '49 names verified against beebom.com. Unranked template; no tested meta claim.'
WHERE slug = 'phantom-blade-zero' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('phantom-blade-zero', 'tier list phantom blade zero', 'Phantom Blade Zero', 'gaming', 'approved', 'editorial', 9, '2026-11-04T12:00:00.000Z', '2026-11-04T12:00:00.000Z', '2026-11-04T12:00:00.000Z', '2026-11-04T12:00:00.000Z', '49 names verified against beebom.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-04T12:00:00.000Z', reviewed_at = '2026-11-04T12:00:00.000Z', note = '14 names verified against www.pocketgamer.com. Unranked template; no tested meta claim.'
WHERE slug = 'sword-x-staff' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('sword-x-staff', 'tier list sword x staff', 'Sword x Staff', 'gaming', 'approved', 'editorial', 3, '2026-11-04T12:00:00.000Z', '2026-11-04T12:00:00.000Z', '2026-11-04T12:00:00.000Z', '2026-11-04T12:00:00.000Z', '14 names verified against www.pocketgamer.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-04T12:00:00.000Z', reviewed_at = '2026-11-04T12:00:00.000Z', note = '22 names verified against wwm-compendium.wiki. Unranked template; no tested meta claim.'
WHERE slug = 'where-winds-meet' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('where-winds-meet', 'tier list where winds meet', 'Where Winds Meet', 'gaming', 'approved', 'editorial', 0, '2026-11-04T12:00:00.000Z', '2026-11-04T12:00:00.000Z', '2026-11-04T12:00:00.000Z', '2026-11-04T12:00:00.000Z', '22 names verified against wwm-compendium.wiki. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;
