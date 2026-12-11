-- One row per Stripe Checkout Session. The status column is the ledger: a
-- session moves pending -> paid -> refunded and never back, so a webhook that
-- arrives twice changes nothing the second time.

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  stripe_session TEXT NOT NULL UNIQUE,
  stripe_payment_intent TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  email TEXT,
  amount_cents INTEGER,
  currency TEXT,
  created_at TEXT NOT NULL,
  paid_at TEXT,
  refunded_at TEXT
);
CREATE INDEX IF NOT EXISTS orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS orders_payment_intent ON orders(stripe_payment_intent);
