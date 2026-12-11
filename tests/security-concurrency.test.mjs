import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { hit } from "../src/db/rate-limits.js";
import { upsertVote, aggregates } from "../src/db/votes.js";
import { createHandler } from "../src/api/lists.js";
import { sha256Hex } from "../src/lib/crypto.js";

function database(t) {
  const sqlite = new DatabaseSync(":memory:");
  t.after(() => sqlite.close());
  sqlite.exec(`CREATE TABLE rate_limits (key TEXT PRIMARY KEY, window_start INTEGER, count INTEGER);
    CREATE TABLE votes(keyword_id INTEGER, item_key TEXT, tier TEXT, voter_hash TEXT, created_at TEXT, updated_at TEXT,
      UNIQUE(keyword_id,item_key,voter_hash));`);
  return { sqlite, prepare(sql) { const stmt = sqlite.prepare(sql); return { bind(...values) { return {
    async first() { return stmt.get(...values) || null; },
    async all() { return { results: stmt.all(...values) }; },
    async run() { return { meta: { changes: Number(stmt.run(...values).changes) } }; },
  }; } }; } };
}

test("concurrent requests cannot bypass a fixed-window limit", async (t) => {
  const db = database(t);
  const results = await Promise.all(Array.from({ length: 100 }, () => hit(db, { key: "same-ip", limit: 5, windowSeconds: 60, now: 120000 })));
  assert.equal(results.filter((r) => r.allowed).length, 5);
  assert.equal(db.sqlite.prepare("SELECT count FROM rate_limits").get().count, 100);
  assert.equal((await hit(db, { key: "same-ip", limit: 5, windowSeconds: 60, now: 180000 })).remaining, 4);
  assert.equal((await hit(db, { key: "other-ip", limit: 5, windowSeconds: 60, now: 180000 })).allowed, true);
});

test("repeat votes overwrite once; concurrent independent votes meet the per-item threshold", async (t) => {
  const db = database(t);
  const input = { keywordId: 1, itemKey: "leafy", tier: "S", voterHash: "same", now: "2026-11-09T00:00:00Z" };
  await Promise.all(Array.from({ length: 20 }, () => upsertVote(db, input)));
  await upsertVote(db, { ...input, tier: "B" });
  let entry = (await aggregates(db, 1)).get("leafy");
  assert.equal(entry.total, 1);
  assert.equal(entry.communityTier, null);
  assert.deepEqual(entry.tiers, { B: 1 });
  await Promise.all(["two", "three"].map((voterHash) => upsertVote(db, { ...input, voterHash })));
  entry = (await aggregates(db, 1)).get("leafy");
  assert.equal(entry.total, 3);
  assert.equal(entry.communityTier, "A");
  assert.equal(entry.average, 13 / 3);
});

test("a committed anonymous save returns its edit capability even when analytics is unavailable", async (t) => {
  const db = database(t);
  db.sqlite.exec(`CREATE TABLE tier_lists(id TEXT PRIMARY KEY,slug TEXT,title TEXT,data TEXT,user_id TEXT,edit_hash TEXT,created_at TEXT,updated_at TEXT)`);
  const request = new Request("https://tier-list.org/api/lists", { method: "POST", headers: { origin: "https://tier-list.org", "content-type": "application/json" }, body: JSON.stringify({ title: "Local regression", data: { pool: [{ name: "Fixture" }] } }) });
  const response = await createHandler({ request, env: { DB: db, SESSION_SECRET: "local-test-only-secret-with-at-least-32-characters" }, site: { origin: "https://tier-list.org" } });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(typeof body.editToken, "string");
  const saved = db.sqlite.prepare("SELECT * FROM tier_lists").all();
  assert.equal(saved.length, 1);
  assert.equal(saved[0].id, body.id);
  assert.equal(saved[0].edit_hash, await sha256Hex(body.editToken));
  assert(!saved[0].data.includes(body.editToken));
});
