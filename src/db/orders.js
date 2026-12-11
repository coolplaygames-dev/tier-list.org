// The money ledger. One row per order the site opened, and the row is the only
// place a status lives — nothing is derived from the payment provider's
// dashboard by eye.
//
// Every transition is written as a conditional UPDATE (`WHERE status = ...`)
// and returns whether it changed a row, so a callback delivered twice, or
// delivered out of order, cannot produce a second paid order or un-refund a
// refund. Idempotency is a property of the SQL, not of a flag in memory.
//
// `id` is the order id this site invents and hands to the gateway as
// `external_order_id`, which is what the signed callback quotes back — so the
// ledger never has to guess which row an event belongs to.

import { randomId } from "../lib/crypto.js";

export async function recordOrder(db, { sku, email = null, amountCents = null, currency = null, now }) {
  const id = randomId("ord_");
  await db
    .prepare(
      `INSERT INTO orders (id, sku, status, email, amount_cents, currency, created_at)
       VALUES (?, ?, 'pending', ?, ?, ?, ?)`,
    )
    .bind(id, sku, email, amountCents, currency, now)
    .run();
  return id;
}

// The gateway's own id, kept for reconciliation with its dashboard. A failure
// here is not a failed sale: the ledger already has the row and the callback
// arrives keyed by the id this site invented.
export async function attachGatewayOrder(db, { id, yitoOrderId, amountCents = null, currency = null }) {
  if (!yitoOrderId) return false;
  const result = await db
    .prepare(
      `UPDATE orders
          SET yito_order_id = ?,
              amount_cents = COALESCE(?, amount_cents),
              currency = COALESCE(?, currency)
        WHERE id = ?
          AND yito_order_id IS NULL`,
    )
    .bind(yitoOrderId, amountCents, currency, id)
    .run();
  return changed(result);
}

// Returns true only for the delivery that actually moved the row to paid.
export async function markPaid(db, { id, amountCents = null, currency = null, email = null, now }) {
  const result = await db
    .prepare(
      `UPDATE orders
          SET status = 'paid',
              paid_at = ?,
              amount_cents = COALESCE(?, amount_cents),
              currency = COALESCE(?, currency),
              email = COALESCE(email, ?)
        WHERE id = ?
          AND status = 'pending'`,
    )
    .bind(now, amountCents, currency, email, id)
    .run();
  return changed(result);
}

// A refund is refused unless the row is paid, for the same reason paying twice
// is refused: the second event has nothing true to say.
export async function markRefunded(db, { id, now }) {
  const result = await db
    .prepare(
      `UPDATE orders
          SET status = 'refunded', refunded_at = ?
        WHERE id = ?
          AND status = 'paid'`,
    )
    .bind(now, id)
    .run();
  return changed(result);
}

export async function getOrder(db, id) {
  if (!id) return null;
  return db
    .prepare(
      "SELECT id, yito_order_id, sku, status, email, amount_cents, currency, created_at, paid_at, refunded_at FROM orders WHERE id = ?",
    )
    .bind(id)
    .first();
}

export async function recordQuoteRequest(db, { planId, name, email, brand, brief, now }) {
  const id = randomId("q_");
  await db
    .prepare(
      `INSERT INTO quote_requests (id, plan_id, name, email, brand, brief, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'new', ?)`,
    )
    .bind(id, planId, name, email, brand, brief, now)
    .run();
  return id;
}

// D1 reports `meta.changes`; a driver without it reports nothing, and treating
// "unknown" as "changed" would make a duplicate delivery look like a new sale.
function changed(result) {
  const changes = result?.meta?.changes;
  return typeof changes === "number" ? changes > 0 : false;
}
