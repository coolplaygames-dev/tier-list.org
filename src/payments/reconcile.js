// Provider status to ledger status, in one place.
//
// Two callers apply it — the signed callback, and the status endpoint asking
// the gateway directly — and they must agree, or a payment could be confirmed
// one way and refused the other. The transition itself is the conditional
// UPDATE in db/orders.js, so applying the same status twice is inert.

import { markPaid, markRefunded } from "../db/orders.js";

// What the gateway calls a finished sale. `processing` is not here on purpose:
// nothing has been captured yet, so there is nothing true to record.
const SETTLED = new Set(["paid", "fulfilled"]);

// A refund, a partial refund and a dispute all take the unlock away.
const REVOKED = new Set(["partially_refunded", "refunded", "disputed"]);

export async function applyGatewayStatus(db, { orderId, status, amountCents, currency, email, now }) {
  const value = String(status || "");
  if (SETTLED.has(value)) {
    return markPaid(db, { id: orderId, amountCents, currency, email, now });
  }
  if (REVOKED.has(value)) {
    return markRefunded(db, { id: orderId, now });
  }
  return false;
}
