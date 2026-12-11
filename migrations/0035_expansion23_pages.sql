-- Boards published by the 2026-11-24 Wave 3 trending gaming roster expansion (expansion23).
-- Syncs untouched D1 rows (no manual items_json) cleanly to editorial metadata and inserts
-- missing rows for fresh databases; never overwrites human-curated items_json.

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'GloryBound',
  approved_at = COALESCE(approved_at, '2026-11-24T13:55:00.000Z'), reviewed_at = '2026-11-24T13:55:00.000Z',
  note = '15 documented weapon classes and armor sets verified against GloryBound wikis. Unranked template; no tested meta claim.'
WHERE slug = 'glorybound' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('glorybound', 'tier list glorybound', 'GloryBound', 'gaming', 'approved', 'editorial', 90, '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '15 documented weapon classes and armor sets verified against GloryBound wikis. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'GloryBound Blessings',
  approved_at = COALESCE(approved_at, '2026-11-24T13:55:00.000Z'), reviewed_at = '2026-11-24T13:55:00.000Z',
  note = '17 documented Crystal of Fortuna blessings verified against glorybound.app and glorybound.net. Unranked template; no tested meta claim.'
WHERE slug = 'glorybound-blessing' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('glorybound-blessing', 'tier list glorybound blessing', 'GloryBound Blessings', 'gaming', 'approved', 'editorial', 90, '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '17 documented Crystal of Fortuna blessings verified against glorybound.app and glorybound.net. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'Anime Ashura',
  approved_at = COALESCE(approved_at, '2026-11-24T13:55:00.000Z'), reviewed_at = '2026-11-24T13:55:00.000Z',
  note = '18 documented Secret, Mythic, and Legendary units verified against Anime Ashura wiki and Roblox listing. Unranked template; no tested meta claim.'
WHERE slug = 'anime-ashura' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('anime-ashura', 'tier list anime ashura', 'Anime Ashura', 'gaming', 'approved', 'editorial', 90, '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '18 documented Secret, Mythic, and Legendary units verified against Anime Ashura wiki and Roblox listing. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'Aion 2',
  approved_at = COALESCE(approved_at, '2026-11-24T13:55:00.000Z'), reviewed_at = '2026-11-24T13:55:00.000Z',
  note = '12 class-and-role entries across the 8 launch Daeva classes plus Brawler verified against Fextralife and Wikipedia. Unranked template; no tested meta claim.'
WHERE slug = 'aion-2' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('aion-2', 'tier list aion 2', 'Aion 2', 'gaming', 'approved', 'editorial', 78, '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '12 class-and-role entries across the 8 launch Daeva classes plus Brawler verified against Fextralife and Wikipedia. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'Anime Crusaders',
  approved_at = COALESCE(approved_at, '2026-11-24T13:55:00.000Z'), reviewed_at = '2026-11-24T13:55:00.000Z',
  note = '16 documented Anime Crusaders units verified against community wikis. Unranked template; no tested meta claim.'
WHERE slug = 'anime-crusaders' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('anime-crusaders', 'tier list anime crusaders', 'Anime Crusaders', 'gaming', 'approved', 'editorial', 78, '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '16 documented Anime Crusaders units verified against community wikis. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'Anime Crusaders X',
  approved_at = COALESCE(approved_at, '2026-11-24T13:55:00.000Z'), reviewed_at = '2026-11-24T13:55:00.000Z',
  note = '16 documented Update 10 Anime Crusaders X units verified against community wikis. Unranked template; no tested meta claim.'
WHERE slug = 'anime-crusaders-x' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('anime-crusaders-x', 'tier list anime crusaders x', 'Anime Crusaders X', 'gaming', 'approved', 'editorial', 78, '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '16 documented Update 10 Anime Crusaders X units verified against community wikis. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'Grimoires Era',
  approved_at = COALESCE(approved_at, '2026-11-24T13:55:00.000Z'), reviewed_at = '2026-11-24T13:55:00.000Z',
  note = '13 documented Grimoires verified against grimoirese.wiki. Unranked template; no tested meta claim.'
WHERE slug = 'grimoires-era' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('grimoires-era', 'tier list grimoires era', 'Grimoires Era', 'gaming', 'approved', 'editorial', 78, '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '13 documented Grimoires verified against grimoirese.wiki. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'Vox Seas Fruits',
  approved_at = COALESCE(approved_at, '2026-11-24T13:55:00.000Z'), reviewed_at = '2026-11-24T13:55:00.000Z',
  note = '15 documented Vox Seas Devil Fruits verified against voxseas.io and Vox Seas Wiki. Unranked template; no tested meta claim.'
WHERE slug = 'vox-seas-fruit' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('vox-seas-fruit', 'tier list vox seas fruit', 'Vox Seas Fruits', 'gaming', 'approved', 'editorial', 78, '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '15 documented Vox Seas Devil Fruits verified against voxseas.io and Vox Seas Wiki. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'Dunk City Dynasty',
  approved_at = COALESCE(approved_at, '2026-11-24T13:55:00.000Z'), reviewed_at = '2026-11-24T13:55:00.000Z',
  note = '18 playable NBA stars verified against dunkcitymobile.com and GamingonPhone. Unranked template; no tested meta claim.'
WHERE slug = 'dunk-city-dynasty' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('dunk-city-dynasty', 'tier list dunk city dynasty', 'Dunk City Dynasty', 'gaming', 'approved', 'editorial', 68, '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '18 playable NBA stars verified against dunkcitymobile.com and GamingonPhone. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'Seven Knights Re:BIRTH',
  approved_at = COALESCE(approved_at, '2026-11-24T13:55:00.000Z'), reviewed_at = '2026-11-24T13:55:00.000Z',
  note = '18 playable Legendary heroes verified against GameWith and Gacha.gg. Unranked template; no tested meta claim.'
WHERE slug = 'seven-knights-rebirth' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('seven-knights-rebirth', 'tier list seven knights rebirth', 'Seven Knights Re:BIRTH', 'gaming', 'approved', 'editorial', 68, '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '18 playable Legendary heroes verified against GameWith and Gacha.gg. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'Vox Seas',
  approved_at = COALESCE(approved_at, '2026-11-24T13:55:00.000Z'), reviewed_at = '2026-11-24T13:55:00.000Z',
  note = '18 fighting styles, Mythical weapons, and races verified against voxseas.io and voxseasgame.wiki. Unranked template; no tested meta claim.'
WHERE slug = 'vox-seas' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('vox-seas', 'tier list vox seas', 'Vox Seas', 'gaming', 'approved', 'editorial', 68, '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '18 fighting styles, Mythical weapons, and races verified against voxseas.io and voxseasgame.wiki. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'Resonance: Solstice',
  approved_at = COALESCE(approved_at, '2026-11-24T13:55:00.000Z'), reviewed_at = '2026-11-24T13:55:00.000Z',
  note = '17 playable SSR and SR characters verified against Gacha.gg and Resonance Solstice Wiki. Unranked template; no tested meta claim.'
WHERE slug = 'resonance-solstice' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('resonance-solstice', 'tier list resonance solstice', 'Resonance: Solstice', 'gaming', 'approved', 'editorial', 68, '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '17 playable SSR and SR characters verified against Gacha.gg and Resonance Solstice Wiki. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'Azeroth Survivors',
  approved_at = COALESCE(approved_at, '2026-11-24T13:55:00.000Z'), reviewed_at = '2026-11-24T13:55:00.000Z',
  note = '18 class-and-talent-tree routes across all 9 classes verified against azerothsurvivors.org and azeroth-survivors.org. Unranked template; no tested meta claim.'
WHERE slug = 'azeroth-survivors' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('azeroth-survivors', 'tier list azeroth survivors', 'Azeroth Survivors', 'gaming', 'approved', 'editorial', 58, '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '18 class-and-talent-tree routes across all 9 classes verified against azerothsurvivors.org and azeroth-survivors.org. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'Stand Out',
  approved_at = COALESCE(approved_at, '2026-11-24T13:55:00.000Z'), reviewed_at = '2026-11-24T13:55:00.000Z',
  note = '18 documented Roblox Stands verified against standoutgame.net and standoutcodes.org. Unranked template; no tested meta claim.'
WHERE slug = 'stand-out' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('stand-out', 'tier list stand out', 'Stand Out', 'gaming', 'approved', 'editorial', 48, '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '18 documented Roblox Stands verified against standoutgame.net and standoutcodes.org. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;

UPDATE keywords SET status = 'approved', source = 'editorial', display_name = 'Pokemon GO Dynamax',
  approved_at = COALESCE(approved_at, '2026-11-24T13:55:00.000Z'), reviewed_at = '2026-11-24T13:55:00.000Z',
  note = '18 Dynamax and Gigantamax Pokemon verified against Pokemon GO Hub Database. Unranked template; no tested meta claim.'
WHERE slug = 'pokemon-go-dynamax' AND status IN ('approved', 'pending') AND (items_json IS NULL OR items_json = '[]');

INSERT INTO keywords (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at, note)
VALUES ('pokemon-go-dynamax', 'tier list pokemon go dynamax', 'Pokemon GO Dynamax', 'gaming', 'approved', 'editorial', 48, '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '2026-11-24T13:55:00.000Z', '18 Dynamax and Gigantamax Pokemon verified against Pokemon GO Hub Database. Unranked template; no tested meta claim.')
ON CONFLICT DO NOTHING;
