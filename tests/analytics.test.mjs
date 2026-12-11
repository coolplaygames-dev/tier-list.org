import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { createUser } from "../src/db/users.js";
import { eventPath, eventProperties } from "../src/analytics/properties.js";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

test("concurrent sign-ins report exactly one new user", async (t) => {
  const sqlite = new DatabaseSync(":memory:");
  t.after(() => sqlite.close());
  sqlite.exec("CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT COLLATE NOCASE UNIQUE, created_at TEXT, last_login_at TEXT)");
  const db = { prepare(sql) { const statement = sqlite.prepare(sql); return { bind(...values) { return {
    async run() { return statement.run(...values); },
    async first() { return statement.get(...values) || null; },
  }; } }; } };
  const results = await Promise.all([createUser(db, "reader@example.test"), createUser(db, "Reader@example.test")]);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM users").get().n, 1);
  assert.equal(results.filter((result) => result.created).length, 1);
  assert.equal(results[0].user.id, results[1].user.id);
});

test("product events discard personal fields, query strings and nested payloads", () => {
  assert.deepEqual(eventProperties({ slug: "pokemon", count: 2, pro: false, email: "a@example.test", label: "a@example.test", topic: { secret: true }, format: "https://example.test" }), { slug: "pokemon", count: 2, pro: false });
  assert.deepEqual(eventProperties([]), {});
  assert.equal(eventPath("/tier-list-maker?email=a@example.test#secret"), "/tier-list-maker");
  assert.equal(eventPath("https://example.test"), null);
});

test("passive impressions cannot manufacture Plausible engagement", () => {
  const plausible = [];
  const ga = [];
  const context = {
    window: { plausible: (name) => plausible.push(name), gtag: (_, name) => ga.push(name) },
    location: { pathname: "/tier-list-maker" },
    sessionStorage: { getItem: () => null },
    fetch: async () => ({ ok: true }),
  };
  runInNewContext(readFileSync(new URL("../public/analytics.js", import.meta.url), "utf8"), context);
  for (const name of ["maker_open", "pricing_view", "maker_activate", "png_export"]) context.window.TierAnalytics.track(name);
  assert.deepEqual(plausible, ["maker_activate", "png_export"]);
  assert.deepEqual(ga, ["view_board", "maker_open", "pricing_view", "maker_activate", "png_export"]);
});
