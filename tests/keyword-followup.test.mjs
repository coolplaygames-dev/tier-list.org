import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { canonicalTerm } from "../src/lib/terms.js";
import { ALIAS_TO_SLUG } from "../src/data/keywords.js";

const execute = promisify(execFile);
const root = fileURLToPath(new URL("../", import.meta.url));
const audit = process.env.KW_AUDIT_SCRIPT || path.join(root, "scripts/kw-audit.mjs");

function fixture(context, content) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tier-followup-"));
  context.after(() => fs.rmSync(dir, { recursive: true }));
  fs.writeFileSync(path.join(dir, "relatedQueries.csv"), content);
  return dir;
}

test("keyword inventory counts existing core tools and preserves per-batch evidence", async (context) => {
  const dir = fixture(context, "TOP\ntier list maker,100\ntier list,90\ntier list template,80\ntier maker,70\ngenshin,60\nbrave frontier revive tier list,Breakout\n");
  const { stdout } = await execute(process.execPath, [audit, dir, dir]);
  const report = JSON.parse(stdout);
  assert.equal(report.totalCanonical, 6);
  assert.equal(report.coveredKnown, 5);
  assert.equal(report.inputFiles.length, 1, "Repeated directory arguments must not inflate observations");
  assert.equal(report.byBatch[0].coveredKnown, 5);
  assert.equal(report.all.find((row) => row.term === "tier list maker").path, "/tier-list-maker");
  assert.equal(report.all.find((row) => row.term === "genshin").path, "/tier-list/genshin-impact");
  assert.equal(report.all.find((row) => row.term === "tier list brave frontier revive").covered, false);
  assert.ok(report.all.every((row) => row.reason && row.action && row.files.length && row.batches.length));
  assert.equal(report.liveCovered, null);
});

test("live inventory refuses a noindex or absent destination and never claims Google indexing", async (context) => {
  const dir = fixture(context, "TOP\ntier list maker,100\ntier list template,80\nanime tier list,60\n");
  const server = http.createServer((request, response) => {
    const origin = `http://127.0.0.1:${server.address().port}`;
    if (request.url === "/sitemap.xml") {
      response.end(`<urlset><url><loc>${origin}/tier-list-maker</loc></url><url><loc>${origin}/templates</loc></url></urlset>`);
    } else if (request.url === "/tier-list-maker" || request.url === "/templates") {
      response.end(`<html><head><link rel="canonical" href="${origin}${request.url}">${request.url === "/templates" ? '<meta name="robots" content="noindex,follow">' : ""}</head><body>Usable tool</body></html>`);
    } else { response.statusCode = 404; response.end("Not found"); }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  context.after(() => new Promise((resolve) => server.close(resolve)));
  const { stdout } = await execute(process.execPath, [audit, "--live", dir], { env: { ...process.env, BASE_URL: `http://127.0.0.1:${server.address().port}` } });
  const report = JSON.parse(stdout);
  assert.equal(report.coveredKnown, 3);
  assert.equal(report.liveCovered, 1);
  assert.equal(report.all.find((row) => row.path === "/templates").publication.live, false);
  assert.equal(report.all.find((row) => row.path === "/tier-list/anime").publication.status, 404);
  assert.equal(report.evidence.googleIndexing, "not_checked");
});

test("reviewed spelling and maker variants resolve without creating duplicate boards", () => {
  for (const [query, slug] of [
    ["brawlstars tier list", "brawl-stars"],
    ["arknight endfield tier list", "arknights-endfield"],
    ["nikke goddess of victory tier list", "nikke"],
    ["marvel rivals tier list maker", "marvel-rivals"],
    ["deadlock heroes tier list", "deadlock"],
    // "animal crossing villager tier list" was held back while the subject had
    // no board. The page now ranks the 417 villagers themselves, so the query
    // and the board are the same intent and the variant belongs on it.
    ["animal crossing villager tier list", "animal-crossing"],
    ["acnh villagers tier list", "animal-crossing"],
  ]) assert.equal(ALIAS_TO_SLUG.get(canonicalTerm(query)), slug, query);
  for (const query of ["anime adventures codes", "bleach mirrors high reroll", "wow midnight season 2 tier list"]) {
    assert.equal(ALIAS_TO_SLUG.has(canonicalTerm(query)), false, query);
  }
  assert.equal(ALIAS_TO_SLUG.get(canonicalTerm("wow midnight dps tier list")), "wow-midnight-dps");
});
