import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.js";
import { MAKER_LANDINGS, makerLandingHref } from "../src/data/maker-landings.js";

const env = {
  DB: { prepare() { throw new Error("Offline database fixture"); } },
  SITE_ORIGIN: "https://tier-list.org",
  FALLBACK_KEYWORDS: "true",
};

async function fetchPath(path) {
  const response = await worker.fetch(new Request(`https://tier-list.org${path}`), env, { waitUntil() {} });
  const html = response.status === 200 ? await response.text() : "";
  if (response.status !== 200) await response.body?.cancel();
  return { response, html };
}

test("all fourteen maker landings are indexable pages with paid export, FAQ JSON-LD, SEO bounds, and zero raw backticks", async () => {
  assert.equal(MAKER_LANDINGS.length, 14);
  const expectedSlugs = [
    "league-of-legends-tier-list-maker",
    "ssbu-tier-list-maker",
    "sf6-tier-list-maker",
    "umamusume-tier-list-maker",
    "wuwa-tier-list-maker",
    "valorant-agent-tier-list-maker",
    "aion-2-tier-list-maker",
    "wow-forever-tier-list-maker",
    "anime-zero-tier-list-maker",
    "deadlock-tier-list-maker",
    "vox-seas-fruit-tier-list-maker",
    "anime-crusaders-x-tier-list-maker",
    "stand-out-roblox-tier-list-maker",
    "acnh-tier-list",
  ];
  assert.deepEqual(
    MAKER_LANDINGS.map((entry) => entry.slug),
    expectedSlugs,
  );

  for (const landing of MAKER_LANDINGS) {
    const href = makerLandingHref(landing);
    const { response, html } = await fetchPath(href);
    assert.equal(response.status, 200, landing.slug);
    assert.match(html, new RegExp(`<h1>${landing.h1}</h1>`), landing.slug);
    assert.match(html, /\$19/, landing.slug);
    assert.match(html, /data-maker-action="share"/, landing.slug);
    assert.match(html, /data-maker-action="png"/, landing.slug);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://tier-list.org${href}">`), landing.slug);
    assert.match(html, /index,follow/, landing.slug);
    assert.match(html, /"@type":"FAQPage"/, landing.slug);
    assert.equal(/\p{Script=Han}/u.test(html), false, landing.slug);
    assert.equal(html.includes("`"), false, `${landing.slug}: raw backtick found`);
    assert.equal(html.includes('style="'), false, `${landing.slug}: inline style attribute violates CSP`);

    const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "";
    const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] || "";
    assert.ok(title.length >= 18 && title.length <= 60, `${landing.slug}: title length ${title.length}`);
    assert.ok(description.length >= 120 && description.length <= 158, `${landing.slug}: description length ${description.length}`);
    assert.equal(description.endsWith("…"), false, `${landing.slug}: truncated description`);
  }
});

test("root-path worth maker landings preload S-D draggable items, dimension filter tags, and 301 /templates/<slug>", async () => {
  const cases = [
    ["/aion-2-tier-list-maker", ["Gladiator", "Templar", "Spiritmaster", "Chanter"], ["PvE Dungeon", "Solo Leveling", "Abyss PvP"]],
    ["/wow-forever-tier-list-maker", ["Warrior (Fury)", "Mage (Frost)", "Paladin (Holy)", "Shaman (Restoration)"], ["Raid DPS", "Tank", "Healer", "PvP"]],
    ["/anime-zero-tier-list-maker", ["Shadow Monarch", "Void Arbiter", "Monarch Trait", "Sovereign Bloodline"], ["PvE Boss", "Arena PvP", "Grinding"]],
    ["/deadlock-tier-list-maker", ["Abrams", "Dynamo", "Mirage", "Yamato"], ["Lane", "Carry", "Support"]],
    ["/vox-seas-fruit-tier-list-maker", ["Zen", "Orbit", "Mirror", "Thorn"], ["Grinding", "Boss Raids", "PvP Bounty"]],
    ["/anime-crusaders-x-tier-list-maker", ["Goju VS Sukuno", "Eskanoor (The One)", "Vegeto", "Useless Goddess"], ["Infinite", "Hard Trials", "Boss Rush", "Support"]],
    ["/stand-out-roblox-tier-list-maker", ["Star Platinum: The World", "King Crimson", "Crazy Diamond", "Kraft Work"], ["1v1 PvP", "Ranked Ladder", "Boss Farming"]],
  ];
  for (const [path, items, tags] of cases) {
    const { response, html } = await fetchPath(path);
    assert.equal(response.status, 200, path);
    assert.match(html, /data-maker-tags/, `${path}: missing dimension filter bar`);
    for (const item of items) {
      assert.ok(html.includes(`data-item="${item}"`), `${path}: missing preset item ${item}`);
    }
    for (const tag of tags) {
      assert.ok(html.includes(`data-maker-tag="${tag}"`), `${path}: missing filter tag ${tag}`);
    }
    const slug = path.slice(1);
    const viaTemplates = await worker.fetch(new Request(`https://tier-list.org/templates/${slug}`), env, { waitUntil() {} });
    await viaTemplates.body?.cancel();
    assert.equal(viaTemplates.status, 301, `/templates/${slug}`);
    assert.equal(viaTemplates.headers.get("location"), path, `/templates/${slug}`);
  }
});

test("typed maker URLs consolidate onto the landing, and published ranking boards stay", async () => {
  for (const landing of MAKER_LANDINGS) {
    const href = makerLandingHref(landing);
    for (const alias of [landing.slug, ...landing.aliases]) {
      const response = await worker.fetch(new Request(`https://tier-list.org/tier-list/${alias}`), env, { waitUntil() {} });
      await response.body?.cancel();
      assert.equal(response.status, 301, alias);
      assert.equal(response.headers.get("location"), href, alias);
    }
    if (landing.board) {
      const board = await worker.fetch(new Request(`https://tier-list.org/tier-list/${landing.board}`), env, { waitUntil() {} });
      await board.body?.cancel();
      assert.equal(board.status, 200, landing.board);
    }
  }
});

test("the sitemap, llms.txt, and /templates hub list all ten maker landings", async () => {
  const response = await worker.fetch(new Request("https://tier-list.org/sitemap.xml"), env, { waitUntil() {} });
  const xml = await response.text();
  const llmsRes = await worker.fetch(new Request("https://tier-list.org/llms.txt"), env, { waitUntil() {} });
  const llms = await llmsRes.text();
  const hub = await fetchPath("/templates");
  assert.equal(hub.response.status, 200);
  for (const landing of MAKER_LANDINGS) {
    const href = makerLandingHref(landing);
    assert.match(xml, new RegExp(`https://tier-list.org${href}`), landing.slug);
    assert.match(llms, new RegExp(`https://tier-list.org${href}`), `${landing.slug} in llms.txt`);
    assert.match(hub.html, new RegExp(`href="${href}"`), `${landing.slug} linked from /templates`);
  }
});
