import test from "node:test";
import assert from "node:assert/strict";
import { KEYWORD_BY_SLUG } from "../src/data/keywords.js";
import { hydrate, humanReviewFromNote, sourcesFromNote } from "../src/content/pages.js";
import { renderKeyword } from "../src/pages/keyword.js";
import { robotsTxt } from "../src/seo/files.js";
import { contentFingerprint, inspectContent, validHumanReview } from "../scripts/content-qa.mjs";

const site = { origin: "https://tier-list.org", name: "Tier List", supportEmail: "contact@tier-list.org" };
const sample = () => ({ slug: "sample", name: "Sample", category: "gaming", about: "An unranked selection from a cited roster.", angle: "Compare your own preferences.", roster: Array.from({ length: 10 }, (_, i) => `Named fighter ${i}`), sources: [{ url: "https://example.org/roster", checkedAt: "2026-11-01" }] });
const now = Date.parse("2026-11-09T12:00:00Z");

test("Fandom attribution survives the writer's citation format without accepting lookalike hosts", () => {
  const note = "Cited from Fandom (CC BY-SA). https://show.fandom.com/wiki/Characters checked 2026-11-09.";
  assert.deepEqual(sourcesFromNote(note), [{ label: "Fandom community wiki (CC BY-SA)", url: "https://show.fandom.com/wiki/Characters", checkedAt: "2026-11-09" }]);
  assert.equal(sourcesFromNote(`Human reviewed 2026-11-09T00:00:00Z by A Reader. ${note}`).length, 1);
  assert.deepEqual(sourcesFromNote(note.replace("show.fandom.com", "show.fandom.com.attacker.invalid")), []);
  assert.deepEqual(sourcesFromNote(note.replace("https://", "https://user:secret@")), []);
  assert.equal(sourcesFromNote("Cited from Wikipedia. https://en.wikipedia.org/wiki/Example checked 2026-11-09.")[0].label, "Wikipedia extract");
  assert.deepEqual(
    sourcesFromNote("Cited from wiki.gg (CC BY-SA). https://pathtonowhere.wiki.gg/wiki/Category:Sinners checked 2026-11-23."),
    [{ label: "wiki.gg community wiki (CC BY-SA)", url: "https://pathtonowhere.wiki.gg/wiki/Category:Sinners", checkedAt: "2026-11-23" }],
  );
  assert.deepEqual(
    sourcesFromNote("Cited from wiki.gg (CC BY-SA). https://pathtonowhere.wiki.gg.attacker.invalid/wiki/Category:Sinners checked 2026-11-23."),
    [],
  );
});

test("approval and failed scans do not become editorial review evidence", () => {
  const row = { slug: "sample-not-curated", status: "approved", approved_at: "2026-11-08", reviewed_at: null, items_json: JSON.stringify(sample().roster.map((name) => ({ name }))) };
  assert.equal(hydrate(row).reviewedAt, null);
  assert.equal(hydrate({ ...row, reviewed_at: "2026-11-09", note: "roster-skip:2026-11-09:no-source" }).reviewedAt, null);
  assert.deepEqual(hydrate(row).humanReview, { status: "pending" });
  assert.deepEqual(humanReviewFromNote("Cited from Wikipedia. https://en.wikipedia.org/wiki/Example checked 2026-11-09."), { status: "pending" });
  assert.equal(humanReviewFromNote("Human reviewed 2099-11-09T00:00:00Z by A Reader. Cited from Wikipedia. example").status, "pending");
});

test("BFDI gets thematic comparison text and no empty game-detail section", () => {
  const page = hydrate({ slug: "bfdi-characters", status: "approved" });
  const view = renderKeyword({ site, page, counts: new Map(), updates: [], related: [] });
  assert.match(view.body, /Choose a series or season/);
  assert.doesNotMatch(view.body, /next run lasts longer|id="facets"|the damage numbers it prints/);
  assert.match(view.body, /Editorial review pending/);
  assert.match(view.body, /Content revision/);
  assert.match(view.body, /data-maker/);
});

test("ranked editorial notes remain visible and escaped, without pretending to be game stats", () => {
  const page = hydrate({ slug: "bfdi-characters", status: "approved" });
  page.roster = page.roster.map((item) => ({ ...item, detail: `Subjective ${item.name}: <script>example</script>`, role: "BFDI" }));
  const view = renderKeyword({ site, page, counts: new Map(), updates: [], related: [] });
  assert.match(view.body, /Scope and reasons for the starting rows/);
  assert.match(view.body, /&lt;script&gt;example&lt;\/script&gt;/);
  assert.doesNotMatch(view.body, /<script>example<\/script>/);
  assert.doesNotMatch(view.body, /href="#roles">Role, type and unlock/);
  assert.match(view.body, /not audience vote totals, official results or measured strength/);
});

test("robots permits crawlers to observe the public share page noindex", () => {
  assert.doesNotMatch(robotsTxt(site), /Disallow: \/t\//);
  assert.match(robotsTxt(site), /Disallow: \/api\//);
});

test("content gate reports legacy risk without changing publication state", () => {
  const page = { ...sample(), sources: [] };
  const result = inspectContent(page, structuredClone(page), undefined, { now });
  assert.equal(result.changed, false);
  assert.equal(result.allowed, true);
  assert.equal(result.humanReview.status, "pending");
  assert(result.findings.some((finding) => finding.code === "missing-source"));
});

test("new roster entries and tier assignments fail closed without actual recorded human review", () => {
  const original = sample();
  const withName = { ...original, roster: [...original.roster, "Another fighter"] };
  assert.equal(inspectContent(withName, original, undefined, { now }).allowed, false);
  const withRank = { ...original, roster: original.roster.map((name, i) => i ? name : { name, starter: "S", detail: "Subjective comparison." }) };
  assert.equal(inspectContent(withRank, original, undefined, { now }).allowed, false);
  const review = { status: "approved", actorType: "human", reviewer: "Review fixture", reviewedAt: "2026-11-09T10:00:00Z", evidence: "Test fixture only; not a real publication approval.", contentHash: contentFingerprint(withRank) };
  assert.equal(inspectContent(withRank, original, review, { now }).allowed, true);
  assert.equal(validHumanReview({ ...review, actorType: "agent" }, review.contentHash, now), false);
  assert.equal(validHumanReview(review, contentFingerprint(original), now), false);
});

test("changed source, context and duplicate-name defects remain blocking even with a review record", () => {
  const original = sample();
  const bad = { ...original, category: "movies-tv", about: "Move one name and the next run lasts longer.", roster: Array(10).fill("Same name"), sources: [] };
  const result = inspectContent(bad, original, undefined, { now });
  assert.equal(result.allowed, false);
  for (const code of ["duplicate-name", "wrong-context", "missing-source"]) assert(result.findings.some((finding) => finding.code === code && finding.blocking));
});

test("the existing unranked priority rosters have no new strength claims", () => {
  for (const slug of ["aba", "z-universe-energy-burst", "pokebonk"]) {
    const page = KEYWORD_BY_SLUG.get(slug);
    const result = inspectContent(page, structuredClone(page), undefined, { now });
    assert.equal(result.rankedCount, 0, slug);
  }
});
