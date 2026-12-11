-- Board published by the 2026-11-24 Wave 2 GSC coverage pass (expansion22).
-- Promotes only untouched pending rows; never overwrites human-reviewed rows.

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-24T00:45:00.000Z', reviewed_at = '2026-11-24T00:45:00.000Z',
  note = '12 documented build pillars verified against Google Play and Apple App Store listings for Mika: Dungeon Backpacker. Unranked template; no tested meta claim.'
WHERE slug = 'mika-dungeon-backpacker' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('mika-dungeon-backpacker', 'tier list mika dungeon backpacker', 'Mika: Dungeon Backpacker', 'gaming', 'approved', 'editorial', 8, '2026-11-24T00:45:00.000Z', '2026-11-24T00:45:00.000Z', '2026-11-24T00:45:00.000Z', '2026-11-24T00:45:00.000Z', '12 documented build pillars verified against Google Play and Apple App Store listings for Mika: Dungeon Backpacker. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;
