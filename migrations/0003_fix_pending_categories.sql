-- Roblox and gacha-game queries that contain "anime" were seeded as
-- anime-manga before the classifier learned the distinction. They are games.
-- Only pending rows are touched; published pages keep their reviewed category.
UPDATE keywords SET category = 'gaming'
 WHERE status = 'pending'
   AND (
     term LIKE '%anime adventure%' OR
     term LIKE '%anime vanguard%' OR
     term LIKE '%anime dimension%' OR
     term LIKE '%anime zero%' OR
     term LIKE '%anime galaxies%' OR
     term LIKE '%clover %' OR
     term LIKE '%candy kingdom%' OR
     term LIKE '%pokesurvivor%' OR
     term LIKE '%pokebonk%' OR
     term LIKE '%roblox%' OR
     term LIKE '%simulator%' OR
     term LIKE '%defense%'
   );
