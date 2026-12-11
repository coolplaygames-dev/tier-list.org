-- Expansion 16: Anime Dimensions Simulator.
-- The source page (togame.io) returned a character table on 2026-10-30 with 87
-- names, so the queued row can finally be promoted. Names and spellings live in
-- src/data/expansion16.js; no ranking is reproduced and the board ships
-- unranked.
--
-- Same shape as 0022: the UPDATE is the promotion path and refuses to touch a
-- row a human has already decided on; the INSERT only fires on a database that
-- never saw the trends seed.

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-10-30T13:00:00.000Z', reviewed_at = '2026-10-30T13:00:00.000Z',
  note = '87 names verified against togame.io (Anime Dimensions Simulator character table). Unranked template; no tested meta claim.'
WHERE slug = 'anime-dimensions' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('anime-dimensions', 'tier list anime dimensions', 'Anime Dimensions', 'gaming', 'approved', 'editorial', 68, '2026-10-30T13:00:00.000Z', '2026-10-30T13:00:00.000Z', '2026-10-30T13:00:00.000Z', '2026-10-30T13:00:00.000Z', '87 names verified against togame.io (Anime Dimensions Simulator character table). Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

-- The duplicate slugs were already retired with 410; refresh the pointer so it
-- stops claiming the canonical page is still waiting for a roster.
UPDATE keywords SET note = 'Folded into anime-dimensions, which now carries a cited character list.'
WHERE slug IN ('anime-dimensions-simulator', 'anime-dimensions-1') AND status = 'rejected';
