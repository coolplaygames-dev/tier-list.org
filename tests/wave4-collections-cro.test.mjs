import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

import worker from "../src/worker.js";
import { createSiteConfig } from "../src/config/site.js";
import { loadPublished } from "../src/content/pages.js";
import { PLANS, defaultInstantPlan, formatUsd } from "../src/data/plans.js";
import {
  MIN_COLLECTION_BOARDS,
  TEMPLATE_COLLECTIONS,
  resolveCollection,
  resolveCollections,
} from "../src/data/template-collections.js";
import { renderExport4k } from "../src/pages/export-4k.js";
import { renderTemplates } from "../src/pages/templates.js";
import { renderDocument } from "../src/ui/layout.js";
import { escapeHtml } from "../src/ui/escape.js";
import { renderMaker } from "../src/ui/maker.js";
import { siteCss } from "../src/ui/styles.js";

const SITE = createSiteConfig({ SITE_ORIGIN: "https://tier-list.org" });
const ENV = {
  SITE_ORIGIN: "https://tier-list.org",
  FALLBACK_KEYWORDS: "true",
  ADSENSE_CLIENT: "",
  GA_MEASUREMENT_ID: "G-TEST",
  DB: { prepare() { throw new Error("Offline database fixture"); } },
};

const EXPECTED_COLLECTION_SLUGS = [
  "gacha-games",
  "roblox-anime-games",
  "moba-and-hero-shooters",
  "mmorpg-and-arpg",
  "roguelikes-and-survivors",
  "shonen-anime",
  "sports-legends-and-teams",
  "tcg-and-tabletop",
  "movies-and-franchises",
  "fast-food-and-snacks",
];

function parseJsonLd(html) {
  return [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(
    (match) => JSON.parse(match[1]),
  );
}

function checkDocumentInvariants(html, path) {
  assert.doesNotMatch(html, /\sstyle="/i, `${path} contains forbidden inline style attribute`);
  assert.equal(/\p{Script=Han}/u.test(html), false, `${path} contains non-English Han text`);

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/);
  assert.ok(titleMatch, `${path} missing <title>`);
  const title = titleMatch[1].replace(/&amp;/g, "&");
  assert.ok(title.length >= 18 && title.length <= 60, `${path} title out of range (${title.length}): ${title}`);
  assert.ok(!title.includes("…"), `${path} title truncated: ${title}`);

  const descMatch = html.match(/<meta name="description" content="([^"]*)">/);
  assert.ok(descMatch, `${path} missing meta description`);
  const desc = descMatch[1].replace(/&amp;/g, "&");
  assert.ok(desc.length >= 120 && desc.length <= 158, `${path} description out of range (${desc.length}): ${desc}`);
  assert.ok(!desc.endsWith("…"), `${path} description truncated: ${desc}`);

  assert.match(html, new RegExp(`<link rel="canonical" href="https://tier-list\\.org${path}">`), `${path} canonical mismatch`);

  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]));
  assert.equal(levels.filter((level) => level === 1).length, 1, `${path} must have exactly one h1`);
  levels.reduce((prev, level, index) => {
    assert.ok(level <= prev + 1, `${path} heading ${index} skips from h${prev} to h${level}`);
    return level;
  }, 0);

  const anchors = [...html.matchAll(/<a\b[^>]*>/g)].map((match) => match[0]);
  const brokenAnchors = anchors.filter((tag) => !/\bhref="/.test(tag));
  assert.deepEqual(brokenAnchors, [], `${path} anchors without href`);

  const controls = [...html.matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/g)];
  for (const [, , attrs, inner] of controls) {
    const label = attrs.match(/aria-label="([^"]*)"/);
    if (!label) continue;
    const visible = inner.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (!/[a-z]/i.test(visible)) continue;
    const name = label[1].toLowerCase();
    const missing = visible.toLowerCase().split(" ").filter((word) => word && !name.includes(word));
    assert.deepEqual(missing, [], `${path} aria-label "${label[1]}" missing words from "${visible}"`);
  }

  return { title, desc };
}

test("all 10 sub-vertical template collections resolve >= 4 live boards and serve valid SEO/JSON-LD pages", async () => {
  assert.deepEqual(
    TEMPLATE_COLLECTIONS.map((entry) => entry.slug),
    EXPECTED_COLLECTION_SLUGS,
  );

  const pages = await loadPublished(ENV);
  const resolved = resolveCollections(pages);
  assert.equal(resolved.length, 10, "all 10 collections must resolve >= 4 live boards");

  const titles = new Set();
  const descriptions = new Set();

  for (const collection of resolved) {
    assert.ok(collection.count >= MIN_COLLECTION_BOARDS, `${collection.slug} has only ${collection.count} boards`);
    const path = `/templates/${collection.slug}`;
    const response = await worker.fetch(new Request(`https://tier-list.org${path}`), ENV, { waitUntil() {} });
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get("x-robots-tag"), null, `${path} should be indexable`);
    const html = await response.text();

    const { title, desc } = checkDocumentInvariants(html, path);
    assert.equal(titles.has(title), false, `duplicate title: ${title}`);
    assert.equal(descriptions.has(desc), false, `duplicate description: ${desc}`);
    titles.add(title);
    descriptions.add(desc);

    assert.match(html, /data-answer-block/, `${path} missing answer-block`);
    const groupedItems = String(collection.itemCount).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    assert.ok(html.includes(`${collection.count} ${escapeHtml(collection.name)}`), `${path} answer block must cite dynamic board count`);
    assert.ok(html.includes(`${groupedItems} named picks`), `${path} answer block must cite dynamic item count`);
    assert.match(html, /data-maker\b/, `${path} missing embedded maker preview`);
    assert.match(html, /Step 1/, `${path} missing custom steps`);
    assert.match(html, /Step 2/, `${path} missing custom step 2`);
    assert.match(html, /Step 3/, `${path} missing custom step 3`);
    assert.match(html, /href="\/4k-tier-list-export"/, `${path} missing link to /4k-tier-list-export`);

    const schemas = parseJsonLd(html);
    const breadcrumb = schemas.find((node) => node["@type"] === "BreadcrumbList");
    const colPage = schemas.find((node) => node["@type"] === "CollectionPage");
    const faqPage = schemas.find((node) => node["@type"] === "FAQPage");
    assert.ok(breadcrumb, `${path} missing BreadcrumbList JSON-LD`);
    assert.ok(colPage, `${path} missing CollectionPage JSON-LD`);
    assert.equal(colPage.mainEntity.numberOfItems, collection.count, `${path} CollectionPage count mismatch`);
    assert.ok(faqPage, `${path} missing FAQPage JSON-LD`);
    assert.ok(faqPage.mainEntity.length >= 3 && faqPage.mainEntity.length <= 4, `${path} expected 3-4 FAQs`);
    for (const q of faqPage.mainEntity) {
      assert.ok(html.includes(escapeHtml(q.name)), `${path} FAQ question missing from HTML: ${q.name}`);
    }
  }
});

test("collections below 4 boards stay out of resolveCollections and render noindex, while 0 boards 404s", async () => {
  const twoBoards = [
    { slug: "genshin-impact", name: "Genshin Impact", path: "/tier-list/genshin-impact", category: "gaming", about: "A", roster: [{ name: "Amber", starter: "S" }] },
    { slug: "honkai-star-rail", name: "Honkai: Star Rail", path: "/tier-list/honkai-star-rail", category: "gaming", about: "B", roster: [{ name: "Kafka", starter: "S" }] },
  ];
  assert.equal(resolveCollections(twoBoards).length, 0);
  const partial = resolveCollection(TEMPLATE_COLLECTIONS[0], twoBoards);
  assert.equal(partial.count, 2);
  assert.equal(partial.indexable, false);

  const view = renderTemplates({
    site: SITE,
    pages: twoBoards,
    categories: [{ slug: "gaming", name: "Gaming", emoji: "🎮", count: 2 }],
    activeCollection: "gacha-games",
  });
  assert.equal(view.meta.robots, "noindex,follow");

  const notFound = await worker.fetch(new Request("https://tier-list.org/templates/nonexistent-collection"), ENV, { waitUntil() {} });
  assert.equal(notFound.status, 404);
});

test("/templates, /tier-list-maker, /tier-lists, /sitemap.xml and /llms.txt surface all 11 new routes", async () => {
  for (const hubPath of ["/templates", "/tier-list-maker", "/tier-lists"]) {
    const res = await worker.fetch(new Request(`https://tier-list.org${hubPath}`), ENV, { waitUntil() {} });
    assert.equal(res.status, 200, hubPath);
    const html = await res.text();
    for (const slug of EXPECTED_COLLECTION_SLUGS) {
      assert.ok(html.includes(`/templates/${slug}`), `${hubPath} missing link to /templates/${slug}`);
    }
    assert.ok(html.includes("/4k-tier-list-export"), `${hubPath} missing link to /4k-tier-list-export`);
  }

  const sitemapRes = await worker.fetch(new Request("https://tier-list.org/sitemap.xml"), ENV, { waitUntil() {} });
  assert.equal(sitemapRes.status, 200);
  const sitemap = await sitemapRes.text();
  assert.ok(sitemap.includes("<loc>https://tier-list.org/4k-tier-list-export</loc>"));
  for (const slug of EXPECTED_COLLECTION_SLUGS) {
    assert.ok(sitemap.includes(`<loc>https://tier-list.org/templates/${slug}</loc>`), `sitemap missing ${slug}`);
  }

  const llmsRes = await worker.fetch(new Request("https://tier-list.org/llms.txt"), ENV, { waitUntil() {} });
  assert.equal(llmsRes.status, 200);
  const llms = await llmsRes.text();
  assert.ok(llms.includes("https://tier-list.org/4k-tier-list-export"));
  for (const slug of EXPECTED_COLLECTION_SLUGS) {
    assert.ok(llms.includes(`https://tier-list.org/templates/${slug}`), `llms.txt missing ${slug}`);
  }
});

test("/4k-tier-list-export serves honest comparison table, Product/FAQ schema, checkout cards and no AdSense", async () => {
  const response = await worker.fetch(new Request("https://tier-list.org/4k-tier-list-export"), ENV, { waitUntil() {} });
  assert.equal(response.status, 200);
  const html = await response.text();
  checkDocumentInvariants(html, "/4k-tier-list-export");

  assert.equal(/yito/i.test(html), false, "/4k-tier-list-export must never name payment gateway");
  assert.equal(html.includes("adsbygoogle.js"), false, "/4k-tier-list-export must not load AdSense next to checkout");
  assert.match(html, /googletagmanager\.com/, "/4k-tier-list-export keeps GA4 analytics");

  for (const plan of PLANS) {
    assert.ok(html.includes(formatUsd(plan.priceCents)), `missing price for ${plan.id}`);
    if (plan.sku) {
      assert.match(html, new RegExp(`data-buy="${plan.sku}"`), `missing live buy button for ${plan.sku}`);
    }
  }
  assert.match(html, /1400 px/);
  assert.match(html, /3850 px/);
  assert.match(html, /href="\/pricing#creator_lifetime"/);
  assert.match(html, /data-maker\b/);

  const unlockedView = renderExport4k({ site: SITE, pages: [], pro: true });
  assert.equal(unlockedView.body.includes('data-buy="'), false, "unlocked visitor is not sold 4K twice");
  assert.match(unlockedView.body, /Unlocked on this browser/);
  const fullDoc = renderDocument({ site: SITE, ...unlockedView, nonce: "test-nonce", path: "/4k-tier-list-export" });
  assert.match(fullDoc, /<footer[\s\S]*href="\/4k-tier-list-export"[\s\S]*<\/footer>/);

  const schemas = parseJsonLd(html);
  const product = schemas.find((node) => node["@type"] === "Product");
  const faq = schemas.find((node) => node["@type"] === "FAQPage");
  const breadcrumb = schemas.find((node) => node["@type"] === "BreadcrumbList");
  assert.ok(product && faq && breadcrumb);
  const hero = defaultInstantPlan();
  assert.equal(product.sku, hero.sku);
  assert.equal(product.offers.price, (hero.priceCents / 100).toFixed(2));
  assert.equal(product.offers.priceCurrency, "USD");
  assert.deepEqual(product.image, ["https://tier-list.org/og.png"]);
  assert.ok(!("aggregateRating" in product) && !("review" in product) && !("shippingDetails" in product.offers));
});

test("maker ships visible $19 4K CTA, zero innerHTML, and 1-click Auto-draft + Undo", async () => {
  const makerScript = readFileSync(new URL("../public/maker.js", import.meta.url), "utf8");
  assert.equal(/\binnerHTML\b/.test(makerScript), false, "public/maker.js must never use innerHTML");
  assert.equal(/\sstyle="/i.test(makerScript), false, "public/maker.js must not set inline style attributes");

  const ssr = renderMaker({
    title: "Draft Test",
    board: { S: [], A: [], B: [], C: [], D: [], F: [] },
    pool: ["One", "Two", "Three", "Four", "Five", "Six", "Seven"].map((name) => ({ name })),
  });
  assert.match(ssr, /data-maker-action="autodraft"/);
  assert.match(ssr, /href="\/pricing#creator_lifetime" data-maker-pro>/, "unpaid visitors see 4K PNG CTA immediately");
  assert.match(ssr, /data-maker-draft-hint[^>]*hidden/);
  assert.match(ssr, /data-maker-upsell[^>]*hidden/);

  // Minimal DOM harness to verify public/maker.js Auto-draft + 1-click Undo + entitlement toggle
  function runMakerHarness({ pro = false } = {}) {
    const listeners = new Map();
    const makeEl = (tag = "div", attrs = {}) => {
      let _text = attrs.textContent || "";
      const el = {
        tagName: tag.toUpperCase(),
        className: attrs.className || "",
        dataset: { ...(attrs.dataset || {}) },
        hidden: Boolean(attrs.hidden),
        value: attrs.value || "",
        checked: Boolean(attrs.checked),
        get textContent() { return _text; },
        set textContent(val) {
          _text = String(val ?? "");
          if (_text === "") this.children = [];
        },
        children: [],
        attributes: new Map(Object.entries(attrs.attributes || {})),
        classList: {
          set: new Set((attrs.className || "").split(/\s+/).filter(Boolean)),
          add(...names) { names.forEach((n) => this.set.add(n)); },
          remove(...names) { names.forEach((n) => this.set.delete(n)); },
          toggle(n, force) {
            const on = force === undefined ? !this.set.has(n) : Boolean(force);
            if (on) this.set.add(n);
            else this.set.delete(n);
          },
        },
        append(...nodes) {
          for (const node of nodes) {
            if (node && typeof node === "object") this.children.push(node);
          }
        },
        setAttribute(k, v) {
          this.attributes.set(k, String(v));
          if (k === "hidden") this.hidden = true;
        },
        removeAttribute(k) {
          this.attributes.delete(k);
          if (k === "hidden") this.hidden = false;
        },
        hasAttribute(k) {
          return k === "hidden" ? this.hidden : this.attributes.has(k);
        },
        addEventListener(type, fn) {
          if (!this._events) this._events = new Map();
          if (!this._events.has(type)) this._events.set(type, []);
          this._events.get(type).push(fn);
        },
        trigger(type, event = {}) {
          for (const fn of this._events?.get(type) || []) {
            fn({ preventDefault() {}, target: this, currentTarget: this, ...event });
          }
        },
        select() {},
        scrollIntoView() {},
        closest() { return null; },
        querySelector(sel) {
          return this._map?.get(sel) || null;
        },
        querySelectorAll(sel) {
          if (sel === "[data-item]") {
            const items = [];
            const walk = (node) => {
              if (!node || typeof node !== "object") return;
              if (node.dataset?.item) items.push(node);
              (node.children || []).forEach(walk);
            };
            walk(this);
            return items;
          }
          return this._all?.get(sel) || [];
        },
      };
      if (attrs.hidden) el.attributes.set("hidden", "");
      return el;
    };

    const initialData = {
      title: "Draft Test",
      slug: "genshin-impact",
      listId: "",
      mode: "new",
      rows: [
        { label: "S", items: [{ name: "ExistingS" }] },
        { label: "A", items: [] },
        { label: "B", items: [] },
        { label: "C", items: [] },
        { label: "D", items: [] },
        { label: "F", items: [] },
      ],
      pool: ["P1", "P2", "P3", "P4", "P5", "P6", "P7"].map((name) => ({ name })),
    };

    const boardEl = makeEl("div");
    const poolEl = makeEl("div");
    const statusEl = makeEl("span", { textContent: "Initial" });
    const titleEl = makeEl("input", { value: "Draft Test" });
    const proLink = makeEl("a");
    const proNote = makeEl("span");
    const draftHintEl = makeEl("div", { hidden: true });
    draftHintEl._map = new Map([
      ["[data-maker-draft-hint-close]", makeEl("button")],
      ["[data-maker-draft-hint-link]", makeEl("a")],
    ]);
    const transparentWrap = makeEl("label", { hidden: true });
    const unrankedCount = makeEl("span", { textContent: "7" });
    const autodraftBtn = makeEl("button", { dataset: { makerAction: "autodraft" } });
    const undoBtn = makeEl("button", { dataset: { makerAction: "undo" } });

    const root = makeEl("div", { dataset: { signedIn: "0" } });
    root._map = new Map([
      ["[data-maker-data]", makeEl("script", { textContent: JSON.stringify(initialData) })],
      ["[data-maker-board]", boardEl],
      ["[data-maker-pool]", poolEl],
      ["[data-maker-title]", titleEl],
      ["[data-maker-status]", statusEl],
      ["[data-maker-selection]", makeEl("p")],
      ["[data-maker-selection-bar]", makeEl("div", { hidden: true })],
      ["[data-maker-share]", makeEl("div")],
      ["[data-maker-share-url]", makeEl("input")],
      ["[data-maker-open]", makeEl("button")],
      ["[data-maker-add]", makeEl("form")],
      ["[data-maker-new]", makeEl("input")],
      ["[data-maker-copy]", makeEl("button")],
      ["[data-maker-pro]", proLink],
      ["[data-maker-pro-note]", proNote],
      ["[data-maker-draft-hint]", draftHintEl],
      ["[data-maker-transparent-wrap]", transparentWrap],
      ["[data-maker-unranked-count]", unrankedCount],
    ]);
    root._all = new Map([
      ["[data-maker-action]", [autodraftBtn, undoBtn]],
    ]);

    const events = [];
    const context = {
      document: {
        querySelector: (sel) => (sel === "[data-maker]" ? root : null),
        createElement: (tag) => makeEl(tag),
        documentElement: {},
      },
      window: {
        TierAnalytics: { track: (name, props) => events.push({ name, props }) },
        confirm: () => true,
        history: { replaceState() {} },
      },
      location: { origin: "https://tier-list.org", host: "tier-list.org", pathname: "/tier-list-maker" },
      localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      sessionStorage: { getItem: () => null, setItem() {} },
      IntersectionObserver: class { observe() {} disconnect() {} },
      fetch: async () => ({ json: async () => ({ pro }) }),
      setTimeout,
      clearTimeout,
      listeners,
    };

    runInNewContext(makerScript, context);
    return { boardEl, poolEl, statusEl, proLink, proNote, draftHintEl, transparentWrap, unrankedCount, autodraftBtn, undoBtn, events };
  }

  const freeHarness = runMakerHarness({ pro: false });
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(freeHarness.proLink.hidden, false, "free visitor sees data-maker-pro");
  assert.equal(freeHarness.draftHintEl.hidden, true, "draft hint starts hidden before Auto-draft");

  freeHarness.autodraftBtn.trigger("click");
  assert.equal(
    freeHarness.statusEl.textContent,
    "Draft distributed across S–D. Drag any pick to adjust, or press Undo.",
  );
  assert.equal(freeHarness.unrankedCount.textContent, "0", "all 7 unranked items moved out of pool");
  assert.equal(freeHarness.draftHintEl.hidden, false, "Auto-draft reveals non-intrusive 4K export hint");

  // S had 1 + 2 = 3 items (ExistingS, P1, P6), A has 2 (P2, P7), B has 1 (P3), C has 1 (P4), D has 1 (P5), F has 0
  const rowCountsAfterDraft = freeHarness.boardEl.children.map((row) => row.children[1].children.length);
  assert.deepEqual(rowCountsAfterDraft, [3, 2, 1, 1, 1, 0]);

  // 1-click Undo restores exact prior state!
  freeHarness.undoBtn.trigger("click");
  assert.equal(freeHarness.unrankedCount.textContent, "7", "1-click Undo restores all 7 items to pool");
  const rowCountsAfterUndo = freeHarness.boardEl.children.map((row) => row.children[1].children.length);
  assert.deepEqual(rowCountsAfterUndo, [1, 0, 0, 0, 0, 0]);

  // Paid Pro entitlement hides upgrade CTAs and shows Transparent toggle
  const proHarness = runMakerHarness({ pro: true });
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(proHarness.proLink.hidden, true, "pro visitor has data-maker-pro hidden");
  assert.equal(proHarness.proNote.hidden, true, "pro visitor has data-maker-pro-note hidden");
  assert.equal(proHarness.transparentWrap.hidden, false, "pro visitor sees Transparent toggle");
});

test("@media (prefers-contrast: more) defines WCAG AAA (>= 7:1) contrast overrides for dark and light modes", () => {
  const css = siteCss();
  const darkMatch = css.match(/@media\s*\(prefers-contrast:more\)\s*\{\s*:root\s*\{([^}]+)\}\s*\}/);
  const lightMatch = css.match(/@media\s*\(prefers-color-scheme:light\)\s*and\s*\(prefers-contrast:more\)\s*\{\s*:root\s*\{([^}]+)\}\s*\}/);
  assert.ok(darkMatch, "missing dark @media (prefers-contrast: more) block");
  assert.ok(lightMatch, "missing light @media (prefers-color-scheme: light) and (prefers-contrast: more) block");

  const parseVars = (block) => {
    const map = new Map();
    for (const [, k, v] of block.matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\b/g)) {
      map.set(k, v.toLowerCase());
    }
    return map;
  };

  const luminance = (hex) => {
    const channels = [1, 3, 5].map((i) => {
      const s = parseInt(hex.slice(i, i + 2), 16) / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };

  const ratio = (hexA, hexB) => {
    const l1 = luminance(hexA);
    const l2 = luminance(hexB);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  for (const [mode, vars] of [["dark", parseVars(darkMatch[1])], ["light", parseVars(lightMatch[1])]]) {
    for (const bgKey of ["--bg", "--bg-2", "--surface", "--surface-2"]) {
      for (const fgKey of ["--fg", "--muted", "--muted-2", "--link"]) {
        const bg = vars.get(bgKey);
        const fg = vars.get(fgKey);
        assert.ok(bg && fg, `${mode} missing ${bgKey} or ${fgKey}`);
        const r = ratio(fg, bg);
        assert.ok(r >= 7, `${mode} ${fgKey} (${fg}) on ${bgKey} (${bg}) is ${r.toFixed(2)}:1 (< 7:1 AAA)`);
      }
    }
    const accentRatio = ratio(vars.get("--accent-ink"), vars.get("--accent"));
    assert.ok(accentRatio >= 7, `${mode} --accent-ink on --accent is ${accentRatio.toFixed(2)}:1 (< 7:1 AAA)`);
  }
});
