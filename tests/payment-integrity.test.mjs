import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readBytes, readCookie, readJson } from "../src/lib/http.js";
import { logProductEvent } from "../src/db/events.js";
import { eventContext } from "../src/analytics/properties.js";

function database(t) {
  const sqlite = new DatabaseSync(":memory:");
  t.after(() => sqlite.close());
  sqlite.exec(`CREATE TABLE orders(id TEXT PRIMARY KEY,sku TEXT,status TEXT,email TEXT,amount_cents INTEGER,currency TEXT,created_at TEXT,paid_at TEXT,refunded_at TEXT,yito_order_id TEXT,attribution TEXT);
  CREATE TABLE events(name TEXT,path TEXT,props TEXT,created_at TEXT,event_key TEXT UNIQUE,session_id TEXT,landing_page TEXT,device TEXT,source TEXT);`);
  return { sqlite, prepare(sql) { const stmt = sqlite.prepare(sql); return { bind(...values) { return {
    async first() { return stmt.get(...values) || null; },
    async run() { return { meta: { changes: Number(stmt.run(...values).changes) } }; },
  }; } }; } };
}
const now = "2026-11-09T00:00:00Z";
test("a malformed percent escape in a cookie is ignored", () => {
  assert.equal(readCookie("session=%ZZ", "session"), null);
  assert.equal(readCookie("other=abc; session=valid%20value", "session"), "valid value");
});
// The three settlement/attribution tests belong to the deferred payment branch.
// Their implementation and assertions remain at e35ba86; they are not passes
// for the non-payment release. See docs/agent-batches/payment-sandbox-20261109.
test("a duplicate event key does not inflate the funnel", async (t) => {
  const db = database(t);
  const event = { name: "start_maker", eventKey: "session:event", context: eventContext({ email: "private@example.test", editToken: "private-key", landingPage: "/t/private-board" }), now };
  await Promise.all(Array.from({ length: 10 }, () => logProductEvent(db, event)));
  assert.equal(db.sqlite.prepare("SELECT COUNT(*) n FROM events").get().n, 1);
  const saved = db.sqlite.prepare("SELECT * FROM events").get();
  assert.equal(saved.landing_page, null);
  assert(!JSON.stringify(saved).includes("private"));
});
test("body limits count bytes and abort chunked uploads before buffering the rest", async () => {
  const req = new Request("https://example.test", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ value: "字".repeat(8) }) });
  await assert.rejects(readJson(req, { limit: 20 }), (e) => e.status === 413);
  let cancelled = false;
  const stream = new ReadableStream({ pull(c) { c.enqueue(new Uint8Array(10)); }, cancel() { cancelled = true; } });
  await assert.rejects(readBytes(new Request("https://example.test", { method: "POST", body: stream, duplex: "half" }), 15), (e) => e.status === 413);
  assert.equal(cancelled, true);
});
