-- The live database already had mcoc from the ingest queue; a fresh database
-- (local dev, a rebuild) does not. Insert it only when missing.

INSERT OR IGNORE INTO keywords
  (slug, term, display_name, category, status, source, window, trend_score,
   first_seen_at, last_seen_at, approved_at, reviewed_at)
VALUES
  ('mcoc', 'tier list mcoc', 'Marvel Contest of Champions', 'gaming', 'approved',
   'editorial', NULL, 18, '2026-10-27T00:00:00.000Z', '2026-10-27T00:00:00.000Z',
   '2026-10-27T00:00:00.000Z', '2026-10-27T00:00:00.000Z');
