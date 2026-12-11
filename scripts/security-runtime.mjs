#!/usr/bin/env node
// Real local HTTP/D1 checks. Never mutates the production vote ledger.
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { browserTarget } from "./browser-session.mjs";
const target = browserTarget(process.env.BASE_URL || "http://127.0.0.1:8789");
assert(target.writable, "Security runtime checks require an exact loopback origin");
const report = { checkedAt: new Date().toISOString(), scope: "local synthetic requests only", checks: [] };
const path = process.env.SECURITY_REPORT || "artifacts/quality-20261109/security-runtime.json";
const headers = { origin: target.origin, "content-type": "application/json" };
async function vote(tier = "S") {
  const response = await fetch(`${target.origin}/api/votes`, { method: "POST", headers,
    body: JSON.stringify({ slug: "bfdi-characters", item: "Leafy", tier }), signal: AbortSignal.timeout(15000) });
  return { status: response.status, body: await response.json() };
}
try {
  const first = await vote();
  assert.equal(first.status, 200, "Use fresh local rate-limit state for this run");
  const repeated = await Promise.all(Array.from({ length: 19 }, () => vote()));
  for (const entry of repeated) {
    assert.equal(entry.status, 200);
    assert.equal(entry.body.total, first.body.total);
  }
  report.checks.push({ name: "20 duplicate concurrent votes count once", status: "PASS", total: first.body.total });
  const changed = await vote("B");
  assert.equal(changed.status, 200);
  assert.equal(changed.body.total, first.body.total);
  report.checks.push({ name: "Changing one vote does not add a voter", status: "PASS" });
  const burst = await Promise.all(Array.from({ length: 120 }, () => vote("B")));
  const accepted = burst.filter((entry) => entry.status === 200).length;
  const limited = burst.filter((entry) => entry.status === 429).length;
  assert.equal(accepted + limited, 120);
  assert(accepted <= 99 && limited >= 21, "Concurrent requests must respect the 120/hour cap");
  report.checks.push({ name: "Concurrent real D1 rate-limit burst", status: "PASS", accepted, limited });
  const csrf = await fetch(`${target.origin}/api/lists`, { method: "POST", headers: { ...headers, origin: "https://foreign.example" }, body: "{}" });
  assert.equal(csrf.status, 403);
  report.checks.push({ name: "Foreign-origin save rejected", status: "PASS", http: csrf.status });
  const upload = await fetch(`${target.origin}/api/uploads`, { method: "POST", headers: { origin: target.origin, "content-type": "image/png" }, body: new TextEncoder().encode("not a PNG") });
  assert.equal(upload.status, 415);
  report.checks.push({ name: "Forged image MIME rejected by magic-byte check", status: "PASS", http: upload.status });
  const callback = await fetch(`${target.origin}/api/webhooks/yito`, { method: "POST", headers, body: '{"status":"active"}' });
  assert([401, 503].includes(callback.status));
  report.checks.push({ name: "Unsigned callback grants nothing", status: "PASS", http: callback.status,
    limit: callback.status === 503 ? "Local provider is deliberately unconfigured; signature validation is separately unit-tested" : "Signature rejection" });
} catch (error) {
  report.failure = error.message;
  process.exitCode = 1;
} finally {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(report, null, 2) + "\n");
}
console.log(JSON.stringify({ checks: report.checks.length, failure: report.failure || null, evidence: path }));
