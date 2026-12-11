-- 2026-11-23 curation & editorial identity sync.
-- 1) Sync the 14 curated expansion17/expansion18 pages whose D1 rows kept their
--    pre-editorial Trends/webcafe source value (so admin funnel miscounted them
--    as approved-but-<10 even though they already serve curated rosters live).
UPDATE keywords SET display_name = 'Monster Hunter Outlanders', category = 'gaming', source = 'editorial' WHERE slug = 'monster-hunter-outlanders' AND status != 'rejected';
UPDATE keywords SET display_name = 'Clash of Critters', category = 'gaming', source = 'editorial' WHERE slug = 'clash-of-critters' AND status != 'rejected';
UPDATE keywords SET display_name = 'Watcher of Realms', category = 'gaming', source = 'editorial' WHERE slug = 'watcher-of-realms' AND status != 'rejected';
UPDATE keywords SET display_name = 'Etheria: Restart', category = 'gaming', source = 'editorial' WHERE slug = 'etheria-restart' AND status != 'rejected';
UPDATE keywords SET display_name = 'Universal Tower Defense X', category = 'gaming', source = 'editorial' WHERE slug = 'universal-tower-defense-x' AND status != 'rejected';
UPDATE keywords SET display_name = 'Anime Defenders', category = 'gaming', source = 'editorial' WHERE slug = 'anime-defenders' AND status != 'rejected';
UPDATE keywords SET display_name = 'Anime Squadron', category = 'gaming', source = 'editorial' WHERE slug = 'anime-squadron' AND status != 'rejected';
UPDATE keywords SET display_name = 'Anime Paradox', category = 'gaming', source = 'editorial' WHERE slug = 'anime-paradox' AND status != 'rejected';
UPDATE keywords SET display_name = 'Dungeon Lootr', category = 'gaming', source = 'editorial' WHERE slug = 'dungeon-lootr' AND status != 'rejected';
UPDATE keywords SET display_name = 'Star Savior', category = 'gaming', source = 'editorial' WHERE slug = 'star-savior' AND status != 'rejected';
UPDATE keywords SET display_name = 'Cookie Run: Crumble', category = 'gaming', source = 'editorial' WHERE slug = 'cookie-run-crumble' AND status != 'rejected';
UPDATE keywords SET display_name = 'Grow a Chicken Fighter', category = 'gaming', source = 'editorial' WHERE slug = 'grow-a-chicken-fighter' AND status != 'rejected';
UPDATE keywords SET display_name = 'Anime Apocalypse', category = 'gaming', source = 'editorial' WHERE slug = 'anime-apocalypse' AND status != 'rejected';
UPDATE keywords SET display_name = 'Evomon', category = 'gaming', source = 'editorial' WHERE slug = 'evomon' AND status != 'rejected';

-- 2) Fold duplicate/alias rows covered by PAGE_REDIRECTS (their URLs return 301
--    to the live canonical board before D1 lookup).
UPDATE keywords SET status = 'rejected', note = 'Merged into wow-forever; the canonical page answers this query.', approved_at = NULL WHERE slug IN ('forever', 'wow-forever-pve', 'dps-wow-forever', 'wow-forever-spec', 'wow-forever-heal', 'wow-forever-class-pve', 'wow-forever-class-pvp', 'wow-forever-pvp-class', 'pvp-wow-forever', 'tank-wow-forever', 'wow-forever-race');
UPDATE keywords SET status = 'rejected', note = 'Merged into bleach-mirrors-high; the canonical page answers this query.', approved_at = NULL WHERE slug IN ('mirrors-high', 'bleach-mirror-high');
UPDATE keywords SET status = 'rejected', note = 'Merged into monster-hunter-outlanders; the canonical page answers this query.', approved_at = NULL WHERE slug IN ('mho', 'mh-outlander', 'mh-outlanders', 'monster-hunter-outlander');
UPDATE keywords SET status = 'rejected', note = 'Merged into phantom-blade-zero; the canonical page answers this query.', approved_at = NULL WHERE slug IN ('phantom-blade-zero-weapon', 'phantom-blade-zero-weapons', 'phantom-blade-0-weapon', 'phantom-blade-zero-phantom-edge');
UPDATE keywords SET status = 'rejected', note = 'Merged into arknights-endfield; the canonical page answers this query.', approved_at = NULL WHERE slug = 'endfield';
UPDATE keywords SET status = 'rejected', note = 'Merged into clash-of-critters; the canonical page answers this query.', approved_at = NULL WHERE slug = 'tatari';
UPDATE keywords SET status = 'rejected', note = 'Merged into epic-seven; the canonical page answers this query.', approved_at = NULL WHERE slug = 'e7';
UPDATE keywords SET status = 'rejected', note = 'Merged into battle-cats; the canonical page answers this query.', approved_at = NULL WHERE slug = 'battle-cat';
UPDATE keywords SET status = 'rejected', note = 'Merged into neverness-to-everness-characters; the canonical page answers this query.', approved_at = NULL WHERE slug = 'nte';
UPDATE keywords SET status = 'rejected', note = 'Merged into brawl-stars; the canonical page answers this query.', approved_at = NULL WHERE slug = 'brawl-star';
UPDATE keywords SET status = 'rejected', note = 'Merged into genshin-impact; the canonical page answers this query.', approved_at = NULL WHERE slug IN ('genshin-impact-character', 'prydwen-genshin');
UPDATE keywords SET status = 'rejected', note = 'Merged into reverse-1999; the canonical page answers this query.', approved_at = NULL WHERE slug = 'reverse1999';
UPDATE keywords SET status = 'rejected', note = 'Merged into honkai-star-rail; the canonical page answers this query.', approved_at = NULL WHERE slug IN ('starrail', 'hsr-character', 'hsr-prydwen', 'prydwen-hsr');
UPDATE keywords SET status = 'rejected', note = 'Merged into wuthering-waves; the canonical page answers this query.', approved_at = NULL WHERE slug = 'wuwa-character';
UPDATE keywords SET status = 'rejected', note = 'Merged into fgo; the canonical page answers this query.', approved_at = NULL WHERE slug = 'fgo-servant';
UPDATE keywords SET status = 'rejected', note = 'Merged into fire-emblem-heroes; the canonical page answers this query.', approved_at = NULL WHERE slug = 'feh';
UPDATE keywords SET status = 'rejected', note = 'Merged into lol-top; the canonical page answers this query.', approved_at = NULL WHERE slug = 'top-lol';
UPDATE keywords SET status = 'rejected', note = 'Merged into lol-jungle; the canonical page answers this query.', approved_at = NULL WHERE slug = 'jungle-lol';
UPDATE keywords SET status = 'rejected', note = 'Merged into lol-arena; the canonical page answers this query.', approved_at = NULL WHERE slug = 'arena-lol';
UPDATE keywords SET status = 'rejected', note = 'Merged into limbus-company; the canonical page answers this query.', approved_at = NULL WHERE slug IN ('limbus-company-id', 'limbus-id');
UPDATE keywords SET status = 'rejected', note = 'Merged into ff-resonance; the canonical page answers this query.', approved_at = NULL WHERE slug = 'final-fantasy-resonance-visions';
UPDATE keywords SET status = 'rejected', note = 'Merged into clover-rpg; the canonical page answers this query.', approved_at = NULL WHERE slug = 'clover-rpg-grimoire';
UPDATE keywords SET status = 'rejected', note = 'Merged into mw4; the canonical page answers this query.', approved_at = NULL WHERE slug = 'mw4-weapon';
UPDATE keywords SET status = 'rejected', note = 'Merged into nikke; the canonical page answers this query.', approved_at = NULL WHERE slug = 'prydwen-nikke';
UPDATE keywords SET status = 'rejected', note = 'Merged into marvel-rivals; the canonical page answers this query.', approved_at = NULL WHERE slug = 'marvel-rivals-season-11';

-- 3) Retire non-subject queries that have no roster to publish.
UPDATE keywords SET status = 'rejected', note = 'Generic word, not a roster subject.', approved_at = NULL WHERE slug = 'website';
UPDATE keywords SET status = 'rejected', note = 'A stats site, not a game or roster.', approved_at = NULL WHERE slug = 'lolalytics';
UPDATE keywords SET status = 'rejected', note = 'A guide site, not a game or roster.', approved_at = NULL WHERE slug = 'prydwen';
UPDATE keywords SET status = 'rejected', note = 'Generic single word, not a specific game or roster.', approved_at = NULL WHERE slug = 'champion';
UPDATE keywords SET status = 'rejected', note = 'Ambiguous generic term, not a specific roster.', approved_at = NULL WHERE slug = 'bot';
UPDATE keywords SET status = 'rejected', note = 'Ambiguous two-letter abbreviation, not a specific roster.', approved_at = NULL WHERE slug = 'qb';
UPDATE keywords SET status = 'rejected', note = 'Ambiguous two-letter abbreviation, not a specific roster.', approved_at = NULL WHERE slug = 'mc';
UPDATE keywords SET status = 'rejected', note = 'A content creator handle, not a game roster.', approved_at = NULL WHERE slug = 'tytykiller';
UPDATE keywords SET status = 'rejected', note = 'Unverified query with no public roster subject.', approved_at = NULL WHERE slug = 'maknemy';

-- 4) Return explicit PENDING_PAGES awaiting verified rosters back to pending.
UPDATE keywords SET status = 'pending', note = 'Awaiting a verified roster for Aion 2; no page is published until it has ten named items.', approved_at = NULL, reviewed_at = NULL, items_json = NULL WHERE slug = 'aion-2';
UPDATE keywords SET status = 'pending', note = 'Awaiting a verified roster for Azeroth Survivors; no page is published until it has ten named items.', approved_at = NULL, reviewed_at = NULL, items_json = NULL WHERE slug = 'azeroth-survivors';
UPDATE keywords SET status = 'pending', note = 'Awaiting a verified roster for Monster Hunter Outlanders weapon types (eight at launch; under the ten-item gate); no page is published until it has ten named items.', approved_at = NULL, reviewed_at = NULL, items_json = NULL WHERE slug IN ('monster-hunter-outlanders-weapon', 'mh-outlanders-weapon');
