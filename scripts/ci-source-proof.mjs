#!/usr/bin/env node
// GitHub PR defaults to a synthetic merge commit. A release gate must prove
// the exact candidate the integrator can fast-forward to main and deploy.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const expected = process.env.EXPECTED_SHA || "";
assert.match(expected, /^[a-f0-9]{40}$/, "EXPECTED_SHA must identify the frozen candidate");
const actual = git("rev-parse", "HEAD");
assert.equal(actual, expected, "CI checked out a different commit from the candidate");
assert.equal(git("status", "--porcelain"), "", "Gate source has uncommitted changes");
const base = git("rev-parse", "origin/main");
git("merge-base", "--is-ancestor", base, actual);
const path = "artifacts/ci/source-proof.json";
const complete = process.argv.includes("--complete");
const proof = complete ? JSON.parse(readFileSync(path, "utf8")) : {
  candidate_sha: expected, gate_sha: actual, base_sha: base,
  tree_sha: git("rev-parse", "HEAD^{tree}"), started_at: new Date().toISOString(), status: "STARTED",
};
assert.equal(proof.candidate_sha, actual, "Candidate changed while tests ran");
assert.equal(proof.tree_sha, git("rev-parse", "HEAD^{tree}"), "Source tree changed while tests ran");
if (complete) Object.assign(proof, { status: "PASS", completed_at: new Date().toISOString() });
mkdirSync("artifacts/ci", { recursive: true });
writeFileSync(path, JSON.stringify(proof, null, 2) + "\n");
console.log(JSON.stringify(proof));
