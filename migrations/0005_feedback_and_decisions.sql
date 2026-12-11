-- Feedback submitted from the public site. Messages are stored even if the
-- notification email fails, so nothing is silently lost.
CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT,
  message TEXT NOT NULL,
  page TEXT,
  ip_hash TEXT,
  created_at TEXT NOT NULL,
  emailed_at TEXT
);
CREATE INDEX IF NOT EXISTS feedback_time ON feedback(created_at DESC);

-- One-click Feishu decisions. The token is random; only its digest is stored.
-- A token is single-use and expires; clicking it performs the action without a
-- login because the token itself is the authorization.
CREATE TABLE IF NOT EXISTS decision_tokens (
  token_hash TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  keyword_id INTEGER,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS decision_tokens_expiry ON decision_tokens(expires_at);
