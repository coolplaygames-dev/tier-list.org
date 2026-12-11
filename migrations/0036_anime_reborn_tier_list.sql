-- Board published by the 2026-12-08 Wave 4 Roblox anime tower-defense expansion (expansion24).
-- Syncs untouched D1 rows (no manual items_json) cleanly to editorial metadata and inserts
-- missing rows for fresh databases; never overwrites human-curated items_json or rejected rows.

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'Anime Reborn',
  approved_at = COALESCE(approved_at, '2026-12-08T02:15:00.000Z'), reviewed_at = '2026-12-08T02:15:00.000Z',
  note = '18 documented Secret, Mythic, and Legendary Anime Reborn units verified against animereborn.fandom.com and official Trello. Unranked template; no tested meta claim.'
WHERE slug = 'anime-reborn' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('anime-reborn', 'tier list anime reborn', 'Anime Reborn', 'gaming', 'approved', 'editorial', 88, '2026-12-08T02:15:00.000Z', '2026-12-08T02:15:00.000Z', '2026-12-08T02:15:00.000Z', '2026-12-08T02:15:00.000Z', '18 documented Secret, Mythic, and Legendary Anime Reborn units verified against animereborn.fandom.com and official Trello. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;
