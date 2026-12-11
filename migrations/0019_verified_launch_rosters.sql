-- Publisher roster review on 2026-10-29; source URLs live in expansion12.js.
-- New rows only on either unique key. Never replace an existing decision.
INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('bleach-mirrors-high', 'tier list bleach mirrors high', 'BLEACH Mirrors High', 'gaming', 'approved', 'editorial', 0, '2026-10-29T01:25:00Z', '2026-10-29T01:25:00Z', '2026-10-29T01:25:00Z', '2026-10-29T01:25:00Z', '13 launch characters verified against Bandai Namco. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('arknights-endfield', 'tier list arknights endfield', 'Arknights: Endfield', 'gaming', 'approved', 'editorial', 0, '2026-10-29T01:25:00Z', '2026-10-29T01:25:00Z', '2026-10-29T01:25:00Z', '2026-10-29T01:25:00Z', '34 distinct names verified against GRYPHLINE. Unranked template; availability must be checked in game.')
ON CONFLICT DO NOTHING;

-- This exact unreviewed seed was inspected in D1 before publication. Promote
-- only the untouched queue entry; a concurrent manual edit makes this a no-op.
UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-10-29T01:25:00Z', reviewed_at = '2026-10-29T01:25:00Z',
  note = '34 distinct names verified against GRYPHLINE. Unranked template; availability must be checked in game.'
WHERE slug = 'arknights-endfield' AND term = 'tier list arknights endfield'
  AND status = 'pending' AND source = 'trends-seed' AND reviewed_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');
