#!/usr/bin/env node
// Deploy with a tag that /api/health can prove. The token is taken from the
// environment; this script never reads or prints a credential.

import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const sha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
const dirty = execFileSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }).trim();
if (dirty) {
  throw new Error("Refusing to deploy a dirty tree: commit the exact source first.");
}

run("node", ["--check", "src/worker.js"]);
run("npm", ["test"]);

const base = process.env.BASE_URL || "https://tier-list.org";
const health = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(20_000) });
if (!health.ok) throw new Error(`Cannot capture rollback anchor: health HTTP ${health.status}`);
const previous = await health.json();
if (!/^[0-9a-f-]{36}$/i.test(previous.version || "")) throw new Error("Cannot capture a valid previous Worker version");
const receipt = { sha, startedAt: new Date().toISOString(), base, previousVersion: previous.version, previousCommit: previous.commit };
const receipts = new URL("artifacts/releases/", new URL("../", import.meta.url));
mkdirSync(receipts, { recursive: true });
const receiptPath = new URL(`${sha}.json`, receipts);
writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + "\n");
const uploaded = spawnSync("wrangler", ["versions", "upload", "--tag", sha, "--name", "tier-list-org"], { cwd: root, encoding: "utf8", env: process.env, shell: process.platform === "win32" });
process.stdout.write(uploaded.stdout || "");
process.stderr.write(uploaded.stderr || "");
if (uploaded.status !== 0) process.exit(uploaded.status || 1);
const version = uploaded.stdout.match(/(?:Worker Version ID|Version ID):\s*([0-9a-f-]{36})/i)?.[1];
if (!version) throw new Error("Upload succeeded but no exact version ID was returned; no traffic changed.");
receipt.version = version;
writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + "\n");
run("wrangler", ["versions", "deploy", `${version}@100%`, "--yes", "--name", "tier-list-org"]);
// A version at 100% is not a version the edge serves yet. On 2026-10-30 this
// script read the old commit two seconds after a successful deploy, rolled a
// good release back, and the same version answered correctly five seconds
// later. Wait for the tag to arrive before judging it; a release that never
// arrives still fails, in verify-live, at the deadline.
await waitForEdge(base, sha, 60_000);
const verify = spawnSync("node", ["scripts/verify-live.mjs"], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, BASE_URL: base, EXPECT_SHA: sha },
});
if (verify.status !== 0) {
  console.error(`Verification failed for ${sha}; rolling back to the recorded version.`);
  run("wrangler", ["versions", "deploy", `${previous.version}@100%`, "--yes", "--name", "tier-list-org"]);
  receipt.rolledBackAt = new Date().toISOString();
  writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + "\n");
  process.exit(verify.status || 1);
}
receipt.verifiedAt = new Date().toISOString();
writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + "\n");
console.log(`deployed ${sha} to ${base}`);

// Polls the public health tag until it matches, then returns. Silence here is
// not a pass: it only stops the script spending its opinion before the edge
// has one, and verify-live still fails the release if the tag never moves.
async function waitForEdge(base, expected, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let seen = "no response";
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(10_000) });
      if (response.ok) {
        seen = (await response.json()).commit || "no commit field";
        if (seen === expected) return;
      }
    } catch {
      // The edge is mid-flight; the deadline decides, not one failed poll.
    }
    await new Promise((resolve) => setTimeout(resolve, 2_000));
  }
  console.error(`edge still serves ${seen} after ${timeoutMs} ms, expected ${expected}`);
}

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit", env: process.env, shell: process.platform === "win32" });
  if (result.status !== 0) {
    console.error(`failed: ${command} ${args.join(" ")}`);
    process.exit(result.status || 1);
  }
}

