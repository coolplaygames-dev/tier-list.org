-- Expansion 17 and 18: seventeen boards whose sources were verified on 2026-11-01.
-- Every roster was read off a cited page (src/data/expansion17.js and
-- expansion18.js), and none of those pages' own tiers, rarity tags or roll rates
-- is reproduced. Same shape as 0023: the UPDATE is the promotion path and
-- refuses to touch a row a human already decided on; the INSERT only fires on a
-- database that never saw the trends seed.
--
-- Bizarre Lineage is deliberately absent. The game was removed from Roblox and
-- its source stopped ranking it, so the keyword stays uncovered.

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '13 names verified against accountshark.net. Unranked template; no tested meta claim.'
WHERE slug = 'monster-hunter-outlanders' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('monster-hunter-outlanders', 'tier list monster hunter outlanders', 'Monster Hunter Outlanders', 'gaming', 'approved', 'editorial', 73, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '13 names verified against accountshark.net. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '68 names verified against pocketgamer.com. Unranked template; no tested meta claim.'
WHERE slug = 'clash-of-critters' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('clash-of-critters', 'tier list clash of critters', 'Clash of Critters', 'gaming', 'approved', 'editorial', 12, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '68 names verified against pocketgamer.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '247 names verified against pockettactics.com. Unranked template; no tested meta claim.'
WHERE slug = 'watcher-of-realms' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('watcher-of-realms', 'tier list watcher of realms', 'Watcher of Realms', 'gaming', 'approved', 'editorial', 6, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '247 names verified against pockettactics.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '92 names verified against pocketgamer.com. Unranked template; no tested meta claim.'
WHERE slug = 'etheria-restart' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('etheria-restart', 'tier list etheria restart', 'Etheria: Restart', 'gaming', 'approved', 'editorial', 4, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '92 names verified against pocketgamer.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '71 names verified against universaltowerdefensex.com. Unranked template; no tested meta claim.'
WHERE slug = 'universal-tower-defense-x' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('universal-tower-defense-x', 'tier list universal tower defense x', 'Universal Tower Defense X', 'gaming', 'approved', 'editorial', 5, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '71 names verified against universaltowerdefensex.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '69 names verified against pocketgamer.com. Unranked template; no tested meta claim.'
WHERE slug = 'anime-defenders' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('anime-defenders', 'tier list anime defenders', 'Anime Defenders', 'gaming', 'approved', 'editorial', 5, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '69 names verified against pocketgamer.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '33 names verified against beebom.com. Unranked template; no tested meta claim.'
WHERE slug = 'anime-squadron' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('anime-squadron', 'tier list anime squadron', 'Anime Squadron', 'gaming', 'approved', 'editorial', 4, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '33 names verified against beebom.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '49 names verified against pockettactics.com. Unranked template; no tested meta claim.'
WHERE slug = 'anime-paradox' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('anime-paradox', 'tier list anime paradox', 'Anime Paradox', 'gaming', 'approved', 'editorial', 3, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '49 names verified against pockettactics.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '27 names verified against dungeonlootr.com. Unranked template; no tested meta claim.'
WHERE slug = 'dungeon-lootr' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('dungeon-lootr', 'tier list dungeon lootr', 'Dungeon Lootr', 'gaming', 'approved', 'editorial', 4, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '27 names verified against dungeonlootr.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '69 names verified against fireemblemwiki.org. Unranked template; no tested meta claim.'
WHERE slug = 'fortunes-weave' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('fortunes-weave', 'tier list fire emblem fortunes weave', 'Fire Emblem: Fortune''s Weave', 'gaming', 'approved', 'editorial', 3, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '69 names verified against fireemblemwiki.org. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '55 names verified against hideoutgacha.com. Unranked template; no tested meta claim.'
WHERE slug = 'star-savior' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('star-savior', 'tier list star savior', 'Star Savior', 'gaming', 'approved', 'editorial', 7, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '55 names verified against hideoutgacha.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '79 names verified against cookierun.wiki. Unranked template; no tested meta claim.'
WHERE slug = 'cookie-run-crumble' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('cookie-run-crumble', 'tier list cookie run crumble', 'Cookie Run: Crumble', 'gaming', 'approved', 'editorial', 4, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '79 names verified against cookierun.wiki. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '23 names verified against pockettactics.com. Unranked template; no tested meta claim.'
WHERE slug = 'star-sailors' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('star-sailors', 'tier list star sailors', 'Star Sailors', 'gaming', 'approved', 'editorial', 2, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '23 names verified against pockettactics.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '18 names verified against project-slayers-2.wiki. Unranked template; no tested meta claim.'
WHERE slug = 'project-slayers-2' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('project-slayers-2', 'tier list project slayers 2', 'Project Slayers 2', 'gaming', 'approved', 'editorial', 3, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '18 names verified against project-slayers-2.wiki. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '19 names verified against growachickenfighter.net. Unranked template; no tested meta claim.'
WHERE slug = 'grow-a-chicken-fighter' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('grow-a-chicken-fighter', 'tier list grow a chicken fighter', 'Grow a Chicken Fighter', 'gaming', 'approved', 'editorial', 3, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '19 names verified against growachickenfighter.net. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '14 names verified against animeapocalypse.online. Unranked template; no tested meta claim.'
WHERE slug = 'anime-apocalypse' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('anime-apocalypse', 'tier list anime apocalypse', 'Anime Apocalypse', 'gaming', 'approved', 'editorial', 2, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '14 names verified against animeapocalypse.online. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T09:00:00.000Z', reviewed_at = '2026-11-01T09:00:00.000Z', note = '100 names verified against techwiser.com. Unranked template; no tested meta claim.'
WHERE slug = 'evomon' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('evomon', 'tier list evomon', 'Evomon', 'gaming', 'approved', 'editorial', 3, '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z', '100 names verified against techwiser.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;
