import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { browserTarget, browserEndpoint, isolatedProcessGroup, launcherExit, requestPolicy } from "../scripts/browser-session.mjs";

test("launcher completion does not wait for inherited stderr to close", { timeout: 1000 }, async () => {
  const child = new EventEmitter();
  const exited = launcherExit(child);
  child.emit("exit", 130, null);
  // Deliberately do not emit close: an unrelated inherited pipe may stay open.
  assert.deepEqual(await exited, { code: 130, signal: null });
});

test("launcher startup errors resolve without waiting for an exit event", async () => {
  const child = new EventEmitter();
  const exited = launcherExit(child);
  child.emit("error", new Error("spawn ENOENT"));
  assert.deepEqual(await exited, { error: "spawn ENOENT", code: null });
});

test("browser writes require an exact loopback target", () => {
  for (const host of ["localhost", "127.0.0.1", "[::1]"]) {
    assert.equal(browserTarget(`http://${host}:8793/`).writable, true);
  }
  for (const host of ["tier-list.org", "localhost.example.com", "preview.workers.dev", "192.168.1.2"]) {
    assert.equal(browserTarget(`https://${host}`).writable, false);
  }
});

test("browser targets reject credentials, paths and non-web protocols", () => {
  for (const value of ["https://user:secret@tier-list.org", "https://tier-list.org/pricing", "https://tier-list.org?write=1", "file:///tmp/index.html"]) {
    assert.throws(() => browserTarget(value), /BASE_URL/);
  }
});

test("local smoke can save and update boards only on its own origin", () => {
  const target = browserTarget("http://localhost:8793");
  for (const path of ["/api/lists", "/api/uploads", "/api/alignments", "/api/events"]) {
    assert.equal(requestPolicy(target, `${target.origin}${path}`, "POST"), "allow");
  }
  assert.equal(requestPolicy(target, `${target.origin}/api/lists/tl_123`, "PUT"), "allow");
  assert.equal(requestPolicy(target, "https://tier-list.org/api/lists", "POST"), "block-write");
  assert.equal(requestPolicy(target, "http://localhost:9999/api/lists", "POST"), "block-write");
});

test("email, feedback, checkout and deleting data stay blocked even locally", () => {
  const target = browserTarget("http://localhost:8793");
  for (const path of ["/api/auth/request", "/api/feedback", "/api/checkout", "/api/admin", "/api/unknown"]) {
    assert.equal(requestPolicy(target, `${target.origin}${path}`, "POST"), "block-write");
  }
  assert.equal(requestPolicy(target, `${target.origin}/api/lists/tl_123`, "DELETE"), "block-write");
});

test("production smoke reads pages but cannot publish a list or analytics event", () => {
  const target = browserTarget("https://tier-list.org");
  assert.equal(requestPolicy(target, `${target.origin}/tier-list-maker`, "GET"), "allow");
  assert.equal(requestPolicy(target, `${target.origin}/api/lists`, "POST"), "block-write");
  assert.equal(requestPolicy(target, `${target.origin}/api/events`, "POST"), "suppress-telemetry");
  assert.equal(requestPolicy(target, `${target.origin}/cdn-cgi/rum`, "POST"), "suppress-telemetry");
});

test("CDP discovery accepts only the launcher's loopback browser endpoint", () => {
  assert.equal(browserEndpoint("Starting Chrome\n"), null);
  assert.equal(browserEndpoint("DevTools listening on ws://127.0.0.1:54231/devtools/browser/123\n"), "ws://127.0.0.1:54231/devtools/browser/123");
  assert.throws(() => browserEndpoint("DevTools listening on ws://example.com:9222/devtools/browser/123"), /loopback/);
});

test("process cleanup must target the isolated direct child, never another Chrome", () => {
  const records = "101 1 101\n202 150 202\n203 202 202\n999 700 999\n";
  assert.equal(isolatedProcessGroup(records, 150), 202);
  assert.throws(() => isolatedProcessGroup(records, 800), /isolated Chrome/);
  assert.throws(() => isolatedProcessGroup("202 150 100\n", 150), /isolated Chrome/);
  assert.throws(() => isolatedProcessGroup("202 150 202\n204 150 204\n", 150), /isolated Chrome/);
});
