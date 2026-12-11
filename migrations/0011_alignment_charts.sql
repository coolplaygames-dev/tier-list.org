-- Shared 3x3 alignment charts. Public by id, no account required. The cells
-- column is a JSON array of nine arrays of item names.

CREATE TABLE IF NOT EXISTS alignment_charts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  y_axis TEXT NOT NULL,
  x_axis TEXT NOT NULL,
  cells TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS alignment_created ON alignment_charts(created_at DESC);
