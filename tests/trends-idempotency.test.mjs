import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { ingestObservation } from "../src/db/keywords.js";

function database(t) {
  const sqlite = new DatabaseSync(":memory:");
  t.after(() => sqlite.close());
  sqlite.exec(readFileSync(new URL("../migrations/0001_init.sql", import.meta.url), "utf8"));
  sqlite.exec("INSERT INTO keywords (id, slug, term, display_name, category, status, source, window, trend_score, first_seen_at, last_seen_at) VALUES (1, 'genshin-impact', 'tier list genshin impact', 'Genshin Impact', 'gaming', 'rejected', 'test', 'now 7-d', 10, '2026-10-26T00:00:00.000Z', '2026-10-26T00:00:00.000Z')");
  const db = { prepare(sql) { const statement = sqlite.prepare(sql); return { bind(...values) { return {
    async first() { return statement.get(...values) || null; },
    async run() { const result = statement.run(...values); return { meta: { changes: result.changes, last_row_id: Number(result.lastInsertRowid) } }; },
  }; } }; }, async batch(statements) {
    sqlite.exec("BEGIN");
    try { const results = []; for (const statement of statements) results.push(await statement.run()); sqlite.exec("COMMIT"); return results; }
    catch (error) { sqlite.exec("ROLLBACK"); throw error; }
  } };
  return { db, sqlite };
}

test("repeated and older provider observations cannot duplicate history or erase a trend change", async (t) => {
  const { db, sqlite } = database(t);
  const observation = { term: "genshin impact tier list", score: 60, window: "now 7-d", source: "webcafe-cache", observedAt: "2026-10-28T12:00:00.000Z", autoPublish: true };
  assert.equal((await ingestObservation(db, observation)).action, "updated");
  assert.equal((await ingestObservation(db, observation)).action, "skipped");
  assert.equal((await ingestObservation(db, { ...observation, observedAt: "2026-10-27T12:00:00.000Z", score: 90 })).action, "skipped");
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM trend_observations").get().n, 1);
  const row = sqlite.prepare("SELECT trend_score, previous_score, last_seen_at, status FROM keywords WHERE id = 1").get();
  assert.deepEqual({ ...row }, { trend_score: 60, previous_score: 10, last_seen_at: observation.observedAt, status: "rejected" });
});

test("a different window keeps its own history without moving the global last-seen date backwards", async (t) => {
  const { db, sqlite } = database(t);
  const observation = { term: "genshin impact tier list", score: 60, window: "now 7-d", source: "test", observedAt: "2026-10-28T12:00:00.000Z" };
  await ingestObservation(db, observation);
  await ingestObservation(db, { ...observation, window: "today 12-m", observedAt: "2026-10-27T12:00:00.000Z", score: 85 });
  const row = sqlite.prepare("SELECT trend_score, previous_score, last_seen_at FROM keywords WHERE id = 1").get();
  assert.deepEqual({ ...row }, { trend_score: 60, previous_score: 10, last_seen_at: observation.observedAt });
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM trend_observations").get().n, 2);
});

test("redirected alias terms fold into their canonical row instead of creating thin duplicate rows", async (t) => {
  const { db, sqlite } = database(t);
  const result = await ingestObservation(db, {
    term: "tier list genshin impact character",
    score: 75,
    window: "now 7-d",
    source: "google-trends",
    observedAt: "2026-11-23T02:00:00.000Z",
    autoPublish: true,
  });
  assert.equal(result.action, "updated");
  assert.equal(result.id, 1);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM keywords").get().n, 1);
});
