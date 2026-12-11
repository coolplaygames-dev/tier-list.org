-- Identity sync for the five boards published by 0029. The trends ingest
-- title-cases display names, so the curated name wins wherever the row has
-- not been rejected.

UPDATE keywords SET display_name = 'WoW Midnight DPS', category = 'gaming', source = 'editorial', note = '27 names verified against www.lolumen.com. Unranked template; no tested meta claim.' WHERE slug = 'wow-midnight-dps' AND status != 'rejected';
UPDATE keywords SET display_name = 'Sailor Piece Clans', category = 'gaming', source = 'editorial', note = '19 names verified against sailorpiecewiki.com. Unranked template; no tested meta claim.' WHERE slug = 'sailor-piece-clan' AND status != 'rejected';
UPDATE keywords SET display_name = 'Phantom Blade Zero', category = 'gaming', source = 'editorial', note = '49 names verified against beebom.com. Unranked template; no tested meta claim.' WHERE slug = 'phantom-blade-zero' AND status != 'rejected';
UPDATE keywords SET display_name = 'Sword x Staff', category = 'gaming', source = 'editorial', note = '14 names verified against www.pocketgamer.com. Unranked template; no tested meta claim.' WHERE slug = 'sword-x-staff' AND status != 'rejected';
UPDATE keywords SET display_name = 'Where Winds Meet', category = 'gaming', source = 'editorial', note = '22 names verified against wwm-compendium.wiki. Unranked template; no tested meta claim.' WHERE slug = 'where-winds-meet' AND status != 'rejected';
