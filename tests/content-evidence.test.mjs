import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KEYWORD_BY_SLUG, rosterOf } from "../src/data/keywords.js";
import { hydrate } from "../src/content/pages.js";
import { boardAnswer } from "../src/content/answer.js";
import { renderKeyword } from "../src/pages/keyword.js";

const evidence = JSON.parse(readFileSync(new URL("../docs/content-evidence-20261109.json", import.meta.url), "utf8"));
const site = { origin: "https://tier-list.org", name: "Tier List", host: "tier-list.org" };
const render = (slug) => renderKeyword({ site, page: hydrate({ slug, status: "approved" }), counts: new Map(), updates: [], related: [] }).body;

// Regression: unsupported strength claims and generic game instructions on
// the four search landing pages. Evidence: CONTENT_QA.md, 2026-11-09.
test("the three game rosters do not gain unsupported starter strength tiers", () => {
  for (const slug of ["pokebonk", "aba", "z-universe-energy-burst"]) {
    const page = hydrate({ slug, status: "approved" });
    assert(page.roster.length >= 10);
    assert(page.roster.every((item) => item.starter === null), slug);
    assert.match(boardAnswer({ page, ranked: false }).verdict, /none of them carries a starter tier/);
  }
});

test("all 79 Pokebonk rows have historical comparison evidence, without a current-build claim", () => {
  const page = evidence.pages.find((item) => item.slug === "pokebonk");
  const roster = rosterOf(KEYWORD_BY_SLUG.get("pokebonk"));
  assert.equal(page.items.length, 79);
  assert.equal(new Set(page.items.map((item) => item.name)).size, 79);
  assert.deepEqual(page.items.map((item) => item.name), roster.map((item) => item.name));
  for (const item of page.items) {
    assert.equal(item.status, "MATCHES_HISTORICAL_SOURCE");
    assert.equal(item.matchedFields.length, 5);
    assert.equal(item.currentBuildMechanicsTested, false);
    assert.equal(item.strengthRank, null);
  }
  const html = render("pokebonk");
  assert.match(html, /v0\.8\.13/);
  assert.match(html, /138 League members/);
  assert.match(html, /not the complete current roster/);
  assert.doesNotMatch(html, /lost to attrition, not to bosses|no gacha rarity ladder/);
});

test("historical Pokebonk quotations render once instead of leaking HTML entities", () => {
  const roster = rosterOf(KEYWORD_BY_SLUG.get("pokebonk"));
  assert.match(roster.find((item) => item.name === "Farfetch'd").detail, /"Bonk!"/);
  assert.doesNotMatch(render("pokebonk"), /&amp;quot;/);
});

test("BFDI identifies the selected cast and shows all 26 subjective explanations", () => {
  const entry = KEYWORD_BY_SLUG.get("bfdi-characters");
  const roster = rosterOf(entry);
  assert.equal(roster.length, 26);
  assert.doesNotMatch(entry.seoTitle, /\bAll\b/);
  assert.match(entry.about, /not the full cast/);
  assert.match(entry.about, /human review remains pending/);
  const html = render("bfdi-characters");
  for (const item of roster) {
    assert.match(item.role, /^BFDI(?:A)? contestant$|^BFB contestant$/);
    assert(item.detail.startsWith(`Subjective ${item.starter}:`), item.name);
    assert(html.includes(item.detail.replaceAll("&", "&amp;").replaceAll("'", "&#39;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")), `${item.name}: missing visible explanation`);
  }
  assert.doesNotMatch(html, /next run lasts longer|damage numbers it prints/);
});

test("ABA explains its selected roster and mode limits without inventing licensing", () => {
  const html = render("aba");
  assert.match(html, /37 selected/);
  assert.match(html, /1v1/);
  assert.match(html, /2v2/);
  assert.match(html, /not the complete game roster/);
  assert.match(html, /no.*verified current-patch matchup dataset|do not have a verified current-patch matchup dataset/);
  assert.doesNotMatch(html, /licensed cast|names do; the order/);
});

test("Z Universe states the evidence gap rather than presenting made-up team advice", () => {
  const html = render("z-universe-energy-burst");
  assert.match(html, /Kauai Rooster Games/);
  assert.match(html, /no verified best team/);
  assert.match(html, /not.*community consensus/);
  assert.doesNotMatch(html, /SSR and UR|current star level|energy you can give/);
});

test("agent source matching is never recorded as human editorial approval", () => {
  assert.equal(evidence.reviewer.kind, "agent");
  assert.equal(evidence.reviewer.humanApproval, false);
  for (const page of evidence.pages) assert.equal(page.humanReview, "PENDING");
});

test("a multi-source verdict does not assert all names come from the first source in order", () => {
  for (const slug of ["bfdi-characters", "aba", "z-universe-energy-burst"]) {
    const page = hydrate({ slug, status: "approved" });
    const { verdict } = boardAnswer({ page, ranked: page.roster.some((item) => item.starter) });
    assert.doesNotMatch(verdict, /Every row is a name from that source|names are taken from/);
  }
});
