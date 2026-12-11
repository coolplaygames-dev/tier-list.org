-- 2026-10-27 follow-up: keep one canonical term per subject.
-- 0006 briefly inserted marvel-contest-of-champions and retired mcoc; the
-- exact query is "mcoc", so mcoc is the public page and the longer slug is
-- retired. New rows also get the canonical term shape the ingest job expects.

UPDATE keywords
   SET term = 'tier list mcoc retired',
       status = 'rejected',
       note = 'Duplicate of mcoc; the canonical URL is /tier-list/mcoc.',
       approved_at = NULL
 WHERE slug = 'marvel-contest-of-champions';

UPDATE keywords
   SET term = 'tier list mcoc',
       status = 'approved',
       note = NULL,
       approved_at = COALESCE(approved_at, '2026-10-27T00:00:00.000Z'),
       reviewed_at = COALESCE(reviewed_at, '2026-10-27T00:00:00.000Z')
 WHERE slug = 'mcoc';

UPDATE keywords SET term = 'tier list reverse 1999' WHERE slug = 'reverse-1999';
UPDATE keywords SET term = 'tier list lol top lane' WHERE slug = 'lol-top';
UPDATE keywords SET term = 'tier list lol jungle' WHERE slug = 'lol-jungle';
UPDATE keywords SET term = 'tier list lol mid lane' WHERE slug = 'lol-mid';
UPDATE keywords SET term = 'tier list lol adc' WHERE slug = 'lol-adc';
UPDATE keywords SET term = 'tier list lol support' WHERE slug = 'lol-support';
