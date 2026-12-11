-- Identity sync for the five boards published by 0027. The trends ingest title-cases
-- display names, and the H1 and the generated FAQ then reuse that casing, so the
-- curated name wins wherever the row has not been rejected.

UPDATE keywords SET display_name = 'Fire Emblem', category = 'gaming', source = 'editorial', note = '15 names verified against en.wikipedia.org. Unranked template; no tested meta claim.' WHERE slug = 'fire-emblem' AND status != 'rejected';
UPDATE keywords SET display_name = 'Fire Emblem Heroes', category = 'gaming', source = 'editorial', note = '706 names verified against feheroes.fandom.com. Unranked template; no tested meta claim.' WHERE slug = 'fire-emblem-heroes' AND status != 'rejected';
UPDATE keywords SET display_name = 'Animal Crossing', category = 'gaming', source = 'editorial', note = '417 names verified against nookipedia.com. Unranked template; no tested meta claim.' WHERE slug = 'animal-crossing' AND status != 'rejected';
UPDATE keywords SET display_name = 'Idle Heroes', category = 'gaming', source = 'editorial', note = '108 names verified against www.touchtapplay.com. Unranked template; no tested meta claim.' WHERE slug = 'idle-heroes' AND status != 'rejected';
UPDATE keywords SET display_name = 'Shindo Life', category = 'gaming', source = 'editorial', note = '164 names verified against www.pocketgamer.com. Unranked template; no tested meta claim.' WHERE slug = 'shindo-life' AND status != 'rejected';
