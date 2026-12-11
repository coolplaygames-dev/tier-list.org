UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '90 names verified against aniimo.wiki.fextralife.com. Unranked template; no tested meta claim.'
WHERE slug = 'aniimo' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('aniimo', 'tier list aniimo', 'Aniimo', 'gaming', 'approved', 'editorial', 32, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '90 names verified against aniimo.wiki.fextralife.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '37 names verified against gamerant.com. Unranked template; no tested meta claim.'
WHERE slug = 'anime-expeditions' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('anime-expeditions', 'tier list anime expeditions', 'Anime Expeditions', 'gaming', 'approved', 'editorial', 23, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '37 names verified against gamerant.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '21 names verified against robloxden.com. Unranked template; no tested meta claim.'
WHERE slug = 'anime-last-stand' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('anime-last-stand', 'tier list anime last stand', 'Anime Last Stand', 'gaming', 'approved', 'editorial', 9, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '21 names verified against robloxden.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '21 names verified against games.gg. Unranked template; no tested meta claim.'
WHERE slug = 'anime-mysterious' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('anime-mysterious', 'tier list anime mysterious', 'Anime Mysterious', 'gaming', 'approved', 'editorial', 7, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '21 names verified against games.gg. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '41 names verified against robloxden.com. Unranked template; no tested meta claim.'
WHERE slug = 'anime-origins' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('anime-origins', 'tier list anime origins', 'Anime Origins', 'gaming', 'approved', 'editorial', 6, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '41 names verified against robloxden.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '37 names verified against www.pocketgamer.com. Unranked template; no tested meta claim.'
WHERE slug = 'aba' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('aba', 'tier list aba', 'Anime Battle Arena (ABA)', 'gaming', 'approved', 'editorial', 6, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '37 names verified against www.pocketgamer.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '54 names verified against heroesofhistory.wiki. Unranked template; no tested meta claim.'
WHERE slug = 'heroes-of-history' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('heroes-of-history', 'tier list heroes of history', 'Heroes of History', 'gaming', 'approved', 'editorial', 0, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '54 names verified against heroesofhistory.wiki. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '37 names verified against www.pocketgamer.com. Unranked template; no tested meta claim.'
WHERE slug = 'fortress-saga' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('fortress-saga', 'tier list fortress saga', 'Fortress Saga: AFK RPG', 'gaming', 'approved', 'editorial', 0, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '37 names verified against www.pocketgamer.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '47 names verified against hstopdecks.com. Unranked template; no tested meta claim.'
WHERE slug = 'hearthstone-battlegrounds' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('hearthstone-battlegrounds', 'tier list hearthstone battlegrounds', 'Hearthstone Battlegrounds', 'gaming', 'approved', 'editorial', 0, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '47 names verified against hstopdecks.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '20 names verified against roonby.com. Unranked template; no tested meta claim.'
WHERE slug = 'cloverfall-clan' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('cloverfall-clan', 'tier list cloverfall clan', 'CloverFall', 'gaming', 'approved', 'editorial', 0, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '20 names verified against roonby.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '44 names verified against mobi.gg. Unranked template; no tested meta claim.'
WHERE slug = 'make-drama-mad' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('make-drama-mad', 'tier list make drama mad', 'Make Drama: MAD', 'gaming', 'approved', 'editorial', 3, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '44 names verified against mobi.gg. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '40 names verified against pokebonkguide.wiki. Unranked template; no tested meta claim.'
WHERE slug = 'pokebonk' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('pokebonk', 'tier list pokebonk', 'PokéBonk', 'gaming', 'approved', 'editorial', 15, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '40 names verified against pokebonkguide.wiki. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '41 names verified against togame.io. Unranked template; no tested meta claim.'
WHERE slug = 'clover-rpg' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('clover-rpg', 'tier list clover rpg', 'Clover RPG', 'gaming', 'approved', 'editorial', 16, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '41 names verified against togame.io. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '44 names verified against wiki.leagueoflegends.com. Unranked template; no tested meta claim.'
WHERE slug = 'aram-mayhem' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('aram-mayhem', 'tier list aram mayhem', 'ARAM Mayhem', 'gaming', 'approved', 'editorial', 18, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '44 names verified against wiki.leagueoflegends.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '56 names verified against togame.io. Unranked template; no tested meta claim.'
WHERE slug = 'girls-echo' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('girls-echo', 'tier list girls echo', 'Girls Echo', 'gaming', 'approved', 'editorial', 2, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '56 names verified against togame.io. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '76 names verified against www.pocketgamer.com. Unranked template; no tested meta claim.'
WHERE slug = 'dragon-traveler' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('dragon-traveler', 'tier list dragon traveler', 'Dragon Traveler', 'gaming', 'approved', 'editorial', 9, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '76 names verified against www.pocketgamer.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '31 names verified against robloxpixellineage.wiki. Unranked template; no tested meta claim.'
WHERE slug = 'pixel-lineage' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('pixel-lineage', 'tier list pixel lineage', 'Pixel Lineage', 'gaming', 'approved', 'editorial', 3, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '31 names verified against robloxpixellineage.wiki. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '23 names verified against grindnstrat.com. Unranked template; no tested meta claim.'
WHERE slug = 'clover-time' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('clover-time', 'tier list clover time', 'Clover Time', 'gaming', 'approved', 'editorial', 3, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '23 names verified against grindnstrat.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '16 names verified against finalfantasyresonance.org. Unranked template; no tested meta claim.'
WHERE slug = 'ff-resonance' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('ff-resonance', 'tier list ff resonance', 'Final Fantasy Resonance', 'gaming', 'approved', 'editorial', 16, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '16 names verified against finalfantasyresonance.org. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '13 names verified against anketsu.com. Unranked template; no tested meta claim.'
WHERE slug = 'pokemon-tcg-pocket' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('pokemon-tcg-pocket', 'tier list pokemon tcg pocket', 'Pokémon TCG Pocket', 'gaming', 'approved', 'editorial', 14, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '13 names verified against anketsu.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '15 names verified against techwiser.com. Unranked template; no tested meta claim.'
WHERE slug = 'all-star-tower-defense' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('all-star-tower-defense', 'tier list all star tower defense', 'All Star Tower Defense', 'gaming', 'approved', 'editorial', 13, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '15 names verified against techwiser.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '13 names verified against www.bluestacks.com. Unranked template; no tested meta claim.'
WHERE slug = 'horizon-walker' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('horizon-walker', 'tier list horizon walker', 'Horizon Walker', 'gaming', 'approved', 'editorial', 7, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '13 names verified against www.bluestacks.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '12 names verified against www.method.gg. Unranked template; no tested meta claim.'
WHERE slug = 'fellowship' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('fellowship', 'tier list fellowship', 'Fellowship', 'gaming', 'approved', 'editorial', 2, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '12 names verified against www.method.gg. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '33 names verified against techwiser.com. Unranked template; no tested meta claim.'
WHERE slug = 'mw4' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('mw4', 'tier list mw4', 'Call of Duty: Modern Warfare 4', 'gaming', 'approved', 'editorial', 6, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '33 names verified against techwiser.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '76 names verified against plantsonfire.wiki. Unranked template; no tested meta claim.'
WHERE slug = 'plants-on-fire' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('plants-on-fire', 'tier list plants on fire', 'Plants on Fire: Clash & Defend', 'gaming', 'approved', 'editorial', 3, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '76 names verified against plantsonfire.wiki. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '89 names verified against hiimpd2.com. Unranked template; no tested meta claim.'
WHERE slug = 'pd2-season-14' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('pd2-season-14', 'tier list pd2 season 14', 'Project Diablo 2 — Season 14', 'gaming', 'approved', 'editorial', 3, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '89 names verified against hiimpd2.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '27 names verified against robloxden.com. Unranked template; no tested meta claim.'
WHERE slug = 'world-of-stands' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('world-of-stands', 'tier list world of stands', 'World of Stands', 'gaming', 'approved', 'editorial', 3, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '27 names verified against robloxden.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial',
  approved_at = '2026-11-01T12:00:00.000Z', reviewed_at = '2026-11-01T12:00:00.000Z', note = '52 names verified against www.ofzenandcomputing.com. Unranked template; no tested meta claim.'
WHERE slug = 'z-universe-energy-burst' AND status = 'pending' AND source = 'trends-seed'
  AND reviewed_at IS NULL AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('z-universe-energy-burst', 'tier list z universe energy burst', 'Z Universe: Energy Burst', 'gaming', 'approved', 'editorial', 3, '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '2026-11-01T12:00:00.000Z', '52 names verified against www.ofzenandcomputing.com. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;
