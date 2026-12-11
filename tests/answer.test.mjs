import test from "node:test";
import assert from "node:assert/strict";

import { KEYWORDS, rosterOf } from "../src/data/keywords.js";
import { hydrate } from "../src/content/pages.js";
import { boardAnswer, VERDICT_MAX, VERDICT_MIN, wordCount } from "../src/content/answer.js";
import { renderKeyword } from "../src/pages/keyword.js";
import { CATEGORIES } from "../src/data/keywords.js";
import { directoryAnswer } from "../src/pages/directory.js";

const site = { origin: "https://tier-list.org", name: "Tier List", host: "tier-list.org" };

// Every board the sitemap can reach. Hydrated, because that is the shape the
// renderer and the answer block both receive in production.
const published = KEYWORDS.map((entry) => hydrate({ slug: entry.slug, status: "approved" }));
const bySlug = new Map(published.map((page) => [page.slug, page]));

function answerFor(slug) {
  const page = bySlug.get(slug);
  assert.ok(page, `missing page: ${slug}`);
  const ranked = page.roster.some((item) => item.starter);
  return { page, ranked, ...boardAnswer({ page, ranked }) };
}

// The eight pages that carry 1,646 of this property's US impressions (45% of
// the site). These are the ones the citability change is aimed at.
const PRIORITY = [
  "bfdi-characters",
  "aba",
  "fast-food",
  "z-universe-energy-burst",
  "epic-seven",
  "anime-dimensions",
  "my-hero-ultra-rumble",
  "hearthstone-arena-classes",
];

test("every board opens with a verdict inside the 60-90 word band", () => {
  const outside = [];
  for (const page of published) {
    const ranked = page.roster.some((item) => item.starter);
    const { verdict } = boardAnswer({ page, ranked });
    const words = wordCount(verdict);
    if (words < VERDICT_MIN || words > VERDICT_MAX) outside.push(`${page.slug}:${words}`);
  }
  assert.deepEqual(outside, []);
});

test("the verdict counts the item on the board instead of describing the template", () => {
  for (const slug of PRIORITY) {
    const { page, verdict } = answerFor(slug);
    assert.ok(verdict.includes(`${page.roster.length} items`), `${slug}: ${verdict}`);
  }
});

test("a ranked board names the top of S in the verdict", () => {
  const ranked = published.filter((page) => page.roster.some((item) => item.starter));
  assert.ok(ranked.length > 100, `only ${ranked.length} ranked pages`);
  for (const page of ranked) {
    const sNames = rosterOf(KEYWORDS.find((entry) => entry.slug === page.slug)).filter((item) => item.starter === "S");
    if (!sNames.length) continue;
    const { verdict } = boardAnswer({ page, ranked: true });
    assert.ok(verdict.includes(sNames[0].name), `${page.slug} does not name ${sNames[0].name}: ${verdict}`);
  }
});

test("pokebonk's verdict quotes the source's own type counts", () => {
  const { verdict } = answerFor("pokebonk");
  assert.match(verdict, /type column puts normal on \d+/);
  assert.match(verdict, /water on \d+/);
  assert.match(verdict, /No S through F rank is published here/);
});

test("an unranked board says so and names its source", () => {
  const { verdict } = answerFor("aba");
  assert.match(verdict, /none of them carries a starter tier/);
  assert.match(verdict, /pocketgamer\.com/);
  // The source was rechecked in the 2026-11-09 content evidence pass.
  assert.match(verdict, /checked Nov 9, 2026/);
});

test("no verdict leaks a placeholder, double space or markup", () => {
  const bad = [];
  for (const page of published) {
    const ranked = page.roster.some((item) => item.starter);
    const { verdict } = boardAnswer({ page, ranked });
    if (/\b(undefined|null|NaN)\b/.test(verdict)) bad.push(`${page.slug}:placeholder`);
    if (/\s{2,}/.test(verdict)) bad.push(`${page.slug}:spacing`);
    if (/[<>[\]{}]/.test(verdict)) bad.push(`${page.slug}:markup`);
    if (verdict !== verdict.trim()) bad.push(`${page.slug}:trim`);
    if (!verdict.endsWith(".")) bad.push(`${page.slug}:end`);
  }
  assert.deepEqual(bad, []);
});

test("every verdict ships a short fact list", () => {
  for (const page of published) {
    const ranked = page.roster.some((item) => item.starter);
    const { facts } = boardAnswer({ page, ranked });
    assert.ok(facts.length >= 2 && facts.length <= 4, `${page.slug}: ${facts.length} facts`);
    for (const fact of facts) {
      assert.ok(fact.label.trim().length, `${page.slug}: empty label`);
      assert.ok(fact.value.trim().length, `${page.slug}: empty value`);
      assert.doesNotMatch(fact.value, /\b(undefined|null|NaN)\b/, `${page.slug}: ${fact.value}`);
    }
  }
});

test("the default template angle still produces an in-band verdict", () => {
  // Pages with no curated entry fall back to a generic angle; the block has to
  // stay honest and in range for those too.
  const page = hydrate({ slug: "pokebonk", status: "approved" });
  const generic = { ...page, angle: "The starter board is deliberately short. It is a starting point for the community vote rather than a claim that one ranking is final." };
  const { verdict } = boardAnswer({ page: generic, ranked: false });
  const words = wordCount(verdict);
  assert.ok(words >= VERDICT_MIN && words <= VERDICT_MAX, `${words} words`);
});

test("the answer block renders above the board on the priority pages", () => {
  for (const slug of PRIORITY) {
    const page = bySlug.get(slug);
    const view = renderKeyword({ site, page, counts: new Map(), updates: [], related: [], allPages: published });
    const ranked = page.roster.some((item) => item.starter);
    const { verdict } = boardAnswer({ page, ranked });
    const answerAt = view.body.indexOf('id="answer"');
    const verdictAt = view.body.indexOf("answer-verdict");
    const factsAt = view.body.indexOf("answer-facts");
    const boardAt = view.body.indexOf('id="board"');
    assert.ok(answerAt > -1, `${slug}: no answer section`);
    assert.ok(verdictAt > answerAt, `${slug}: verdict not inside the answer section`);
    assert.ok(factsAt > verdictAt, `${slug}: facts not after the verdict`);
    assert.ok(boardAt > answerAt, `${slug}: answer section is not above the board`);
    assert.ok(view.body.includes(verdict.replace(/&/g, "&amp;").replace(/'/g, "&#39;").slice(0, 40)) || view.body.includes(verdict.slice(0, 40)), `${slug}: verdict text missing from the body`);
  }
});

test("the tier-lists directory also opens with a verdict in the same band", () => {
  // /tier-lists is one of the 36 URLs with Search impressions and had no
  // conclusion of its own, only a lede and a wall of chips.
  const categories = CATEGORIES.map((category) => {
    const pages = published.filter((page) => page.category === category.slug);
    return { ...category, pages, count: pages.length };
  });
  const answer = directoryAnswer({ pages: published, categories });
  const words = wordCount(answer);
  assert.ok(words >= VERDICT_MIN && words <= VERDICT_MAX, `directory answer is ${words} words`);
  assert.ok(answer.includes(`${published.length} tier lists across`), answer);
  const items = published.reduce((sum, page) => sum + page.roster.length, 0);
  assert.ok(answer.includes(items.toLocaleString("en-US")), `missing item total ${items}`);
});

test("the roster table no longer carries a constant Unranked column", () => {
  const view = renderKeyword({ site, page: bySlug.get("aba"), counts: new Map(), updates: [], related: [], allPages: published });
  assert.match(view.body, /<th>#<\/th><th>Name<\/th>/);
  assert.doesNotMatch(view.body, /<td>Unranked<\/td>/);
});
