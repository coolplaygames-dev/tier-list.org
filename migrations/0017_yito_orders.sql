-- The Stripe-era `orders` table described a Checkout Session this site no
-- longer opens. Production held zero rows when this ran (checked 2026-10-28),
-- because checkout refused every request until it had a gateway key and never
-- had one, so the shape is replaced instead of carried forward as columns that
-- nothing writes.

DROP TABLE IF EXISTS orders;

CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  yito_order_id TEXT UNIQUE,
  sku TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  email TEXT,
  amount_cents INTEGER,
  currency TEXT,
  created_at TEXT NOT NULL,
  paid_at TEXT,
  refunded_at TEXT
);
CREATE INDEX IF NOT EXISTS orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS orders_email ON orders(email);

-- Booked work starts as a brief, not a payment. The row is what makes the
-- request survive an inbox rule, and `status` is what a human moves.
CREATE TABLE IF NOT EXISTS quote_requests (
  id TEXT PRIMARY KEY,
  plan_id TEXT NOT NULL,
  name TEXT,
  email TEXT NOT NULL,
  brand TEXT,
  brief TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS quote_requests_created ON quote_requests(created_at DESC);
