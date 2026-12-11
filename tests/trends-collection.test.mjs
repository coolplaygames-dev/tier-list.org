import test from "node:test";
import assert from "node:assert/strict";
import { collectWindow, mergeQueries, retryTrends } from "../scripts/growth/collect-trends.mjs";

const result = { top: [{ term: "test tier list", score: 20, kind: "top" }], rising: [{ term: "test tier list", score: 90, kind: "rising" }] };

test("one canonical query is delivered once using the strongest observation", async () => {
  let payload;
  const report = await collectWindow("now 1-H", { fetchQueries: async () => result, deliver: async (value) => { payload = value; return { ok: true, inserted: 1 }; } });
  assert.equal(report.status, "ok");
  assert.equal(payload.items.length, 1);
  assert.equal(payload.items[0].score, 90);
  assert.deepEqual(mergeQueries({ top: [], rising: [] }), []);
});

test("downloaded candidates cannot mask a failed delivery or an empty window", async () => {
  const failed = await collectWindow("now 1-H", { fetchQueries: async () => result, deliver: async () => { throw new Error("ingest HTTP 503"); } });
  assert.equal(failed.status, "delivery_failed");
  assert.match(failed.error, /503/);
  let delivered = false;
  const empty = await collectWindow("all", { fetchQueries: async () => ({ top: [], rising: [] }), deliver: async () => { delivered = true; return { ok: true }; } });
  assert.equal(empty.status, "empty");
  assert.equal(delivered, true);
});

test("dry-run never publishes; upstream failures are recorded with their own window", async () => {
  const report = await collectWindow("all", { fetchQueries: async () => { throw new Error("Trends 429"); }, dryRun: true, deliver: () => assert.fail("dry run must not write") });
  assert.equal(report.window, "all");
  assert.equal(report.status, "error");
});

test("transient retries stop at three and permanent errors fail immediately", async () => {
  let calls = 0;
  const sleeps = [];
  await assert.rejects(retryTrends("all", { fetchQueries: async () => { calls++; throw new Error("Trends 429"); }, pause: async (ms) => sleeps.push(ms) }), /429/);
  assert.equal(calls, 3);
  assert.deepEqual(sleeps, [8000, 16000]);
  calls = 0;
  await assert.rejects(retryTrends("all", { fetchQueries: async () => { calls++; throw new Error("missing related-queries widget"); } }), /widget/);
  assert.equal(calls, 1);
});
