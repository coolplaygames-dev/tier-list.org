import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { SESSION_COOKIE, startSession } from "../src/auth/session.js";
import { PRO_COOKIE, issueProToken } from "../src/payments/entitlement.js";
import worker from "../src/worker.js";

const SESSION_SECRET = "local-test-only-secret-with-at-least-32-characters";

function createSessionDb(t) {
  const sqlite = new DatabaseSync(":memory:");
  t.after(() => sqlite.close());
  sqlite.exec(`
    CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE tier_lists (id TEXT PRIMARY KEY, slug TEXT, title TEXT, data TEXT, user_id TEXT, edit_hash TEXT, created_at TEXT, updated_at TEXT);
    CREATE TABLE orders (id TEXT PRIMARY KEY, yito_order_id TEXT, sku TEXT NOT NULL, status TEXT NOT NULL, email TEXT, amount_cents INTEGER, currency TEXT, created_at TEXT, paid_at TEXT, refunded_at TEXT);
  `);
  sqlite
    .prepare("INSERT INTO users (id, email, created_at) VALUES (?, ?, ?)")
    .run("user_1", "viewer@example.com", "2026-11-22T00:00:00Z");
  sqlite
    .prepare("INSERT INTO orders (id, sku, status, paid_at) VALUES (?, ?, ?, ?)")
    .run("ord_pro_unlocked_1", "creator_lifetime", "paid", "2026-11-22T00:00:00Z");

  return {
    prepare(sql) {
      const normalized = sql.trim().toLowerCase();
      if (normalized.includes("from keyword_pages") || normalized.includes("from votes") || normalized.includes("from page_updates")) {
        throw new Error("Fallback keywords fixture");
      }
      const stmt = sqlite.prepare(sql);
      return {
        bind(...values) {
          return {
            async first() {
              return stmt.get(...values) || null;
            },
            async all() {
              return { results: stmt.all(...values) };
            },
            async run() {
              return { meta: { changes: Number(stmt.run(...values).changes) } };
            },
          };
        },
        async first() {
          return stmt.get() || null;
        },
        async all() {
          return { results: stmt.all() };
        },
      };
    },
  };
}

function makeEnv(db) {
  return {
    SITE_ORIGIN: "https://tier-list.org",
    FALLBACK_KEYWORDS: "true",
    SESSION_SECRET,
    ADSENSE_CLIENT: "",
    GA_MEASUREMENT_ID: "G-TEST",
    DB: db,
  };
}

test("anonymous public HTML pages emit public, max-age=0, must-revalidate without no-store or s-maxage", async (t) => {
  const env = makeEnv(createSessionDb(t));
  for (const path of ["/", "/tier-list/genshin-impact", "/tier-lists", "/templates", "/tier-list-maker", "/4k-tier-list-export", "/about"]) {
    const response = await worker.fetch(new Request(`https://tier-list.org${path}`), env, { waitUntil() {} });
    assert.equal(response.status, 200, `${path} status`);
    const cacheControl = response.headers.get("cache-control");
    assert.equal(cacheControl, "public, max-age=0, must-revalidate", `${path} cache-control`);
    assert.ok(!cacheControl.includes("no-store"), `${path} must not emit no-store`);
    assert.ok(!cacheControl.includes("s-maxage"), `${path} must not emit s-maxage with per-request CSP nonce`);
    assert.equal(response.headers.get("vary"), null, `${path} should not emit Vary: Cookie for anonymous public HTML`);
  }
});

test("authenticated viewers receive cache-control: no-store and vary: Cookie even on /", async (t) => {
  const env = makeEnv(createSessionDb(t));
  const { signedToken } = await startSession(env, { userId: "user_1" });
  const response = await worker.fetch(
    new Request("https://tier-list.org/", {
      headers: { cookie: `${SESSION_COOKIE}=${signedToken}` },
    }),
    env,
    { waitUntil() {} },
  );
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("vary"), "Cookie");
});

test("/4k-tier-list-export switches to no-store and vary: Cookie only when personalized by a Pro or session cookie", async (t) => {
  const callbackSecret = "pro-callback-secret-with-at-least-32-characters";
  const db = createSessionDb(t);
  const env = { ...makeEnv(db), YITO_PAY_CALLBACK_SECRET: callbackSecret };
  const proToken = await issueProToken(callbackSecret, "ord_pro_unlocked_1");
  const unlockedRes = await worker.fetch(
    new Request("https://tier-list.org/4k-tier-list-export", {
      headers: { cookie: `${PRO_COOKIE}=${proToken}` },
    }),
    env,
    { waitUntil() {} },
  );
  assert.equal(unlockedRes.status, 200);
  assert.equal(unlockedRes.headers.get("cache-control"), "no-store");
  assert.equal(unlockedRes.headers.get("vary"), "Cookie");

  const { signedToken } = await startSession(env, { userId: "user_1" });
  const authedRes = await worker.fetch(
    new Request("https://tier-list.org/4k-tier-list-export", {
      headers: { cookie: `${SESSION_COOKIE}=${signedToken}` },
    }),
    env,
    { waitUntil() {} },
  );
  assert.equal(authedRes.status, 200);
  assert.equal(authedRes.headers.get("cache-control"), "no-store");
  assert.equal(authedRes.headers.get("vary"), "Cookie");
});

test("payment and private auth/account/order views keep cache-control: no-store and vary: Cookie", async (t) => {
  const env = makeEnv(createSessionDb(t));
  for (const path of ["/pricing", "/login", "/order/success?order_id=ord_notfound123"]) {
    const response = await worker.fetch(new Request(`https://tier-list.org${path}`), env, { waitUntil() {} });
    assert.equal(response.status, 200, `${path} status`);
    assert.equal(response.headers.get("cache-control"), "no-store", `${path} cache-control`);
    assert.equal(response.headers.get("vary"), "Cookie", `${path} vary`);
  }

  const { signedToken } = await startSession(env, { userId: "user_1" });
  const accountResponse = await worker.fetch(
    new Request("https://tier-list.org/account", {
      headers: { cookie: `${SESSION_COOKIE}=${signedToken}` },
    }),
    env,
    { waitUntil() {} },
  );
  assert.equal(accountResponse.status, 200);
  assert.equal(accountResponse.headers.get("cache-control"), "no-store");
  assert.equal(accountResponse.headers.get("vary"), "Cookie");
});
