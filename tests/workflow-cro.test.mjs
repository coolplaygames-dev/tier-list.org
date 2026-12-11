import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

import worker from "../src/worker.js";
import {
  HELP_ANSWERS,
  PRESALE_FAQS,
  PRESALE_FAQ_IDS,
  searchHelpAnswers,
} from "../src/content/help.js";
import { renderHelp } from "../src/ui/help.js";
import { WORKFLOW_PAGES } from "../src/pages/workflow-landing.js";
import { escapeHtml } from "../src/ui/escape.js";

const ENV = {
  SITE_ORIGIN: "https://tier-list.org",
  FALLBACK_KEYWORDS: "true",
  ADSENSE_CLIENT: "",
  GA_MEASUREMENT_ID: "G-TEST",
  DB: { prepare() { throw new Error("Offline database fixture"); } },
};

function parseJsonLd(html) {
  return [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(
    (match) => JSON.parse(match[1]),
  );
}

test("/tier-list-template and /ranking-maker serve 200 HTML with clean SEO, FAQPage JSON-LD, live maker, and 0 Set-Cookie", async () => {
  assert.deepEqual(
    WORKFLOW_PAGES.map((entry) => entry.path),
    ["/tier-list-template", "/ranking-maker"],
  );

  for (const workflow of WORKFLOW_PAGES) {
    const response = await worker.fetch(
      new Request(`https://tier-list.org${workflow.path}`, {
        headers: { "user-agent": "Googlebot/2.1 (+http://www.google.com/bot.html)" },
      }),
      ENV,
      { waitUntil() {} },
    );
    assert.equal(response.status, 200, workflow.path);
    assert.equal(response.headers.get("set-cookie"), null, `${workflow.path} must emit 0 Set-Cookie`);
    assert.equal(
      response.headers.get("cache-control"),
      "public, max-age=0, must-revalidate",
      `${workflow.path} cache-control`,
    );
    assert.equal(response.headers.get("vary"), null, `${workflow.path} should not vary on Cookie`);

    const html = await response.text();
    assert.equal(html.includes('style="'), false, `${workflow.path} must have no inline style`);
    assert.equal(html.includes("`"), false, `${workflow.path} must have no raw backtick`);
    assert.equal(/\p{Script=Han}/u.test(html), false, `${workflow.path} must remain English-only`);

    const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.replace(/&amp;/g, "&") || "";
    const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1]?.replace(/&amp;/g, "&") || "";
    assert.ok(title.length >= 18 && title.length <= 60, `${workflow.path} title len=${title.length}: ${title}`);
    assert.ok(!title.includes("…"), `${workflow.path} truncated title`);
    assert.ok(desc.length >= 120 && desc.length <= 158, `${workflow.path} desc len=${desc.length}: ${desc}`);
    assert.ok(!desc.endsWith("…"), `${workflow.path} truncated description`);

    assert.match(
      html,
      new RegExp(`<link rel="canonical" href="https://tier-list\\.org${workflow.path}">`),
      `${workflow.path} canonical`,
    );
    assert.match(html, /name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"/, workflow.path);
    assert.match(html, new RegExp(`<h1>${escapeHtml(workflow.h1)}</h1>`), workflow.path);

    // Heading hierarchy check (exactly 1 h1, no level skip)
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]));
    assert.equal(levels.filter((level) => level === 1).length, 1, `${workflow.path} must have 1 h1`);
    levels.reduce((prev, level, index) => {
      assert.ok(level <= prev + 1, `${workflow.path} heading ${index} skips h${prev} -> h${level}`);
      return level;
    }, 0);

    // Live maker + commercial CTAs
    assert.match(html, /data-maker\b/, `${workflow.path} missing embedded maker`);
    assert.match(html, /data-maker-action="png"/, `${workflow.path} missing PNG export`);
    assert.match(html, /data-maker-action="share"/, `${workflow.path} missing share link`);
    assert.match(html, /href="\/tier-list-maker"/, `${workflow.path} missing studio CTA`);
    assert.match(html, /href="\/pricing#creator_lifetime"/, `${workflow.path} missing pricing CTA`);
    assert.match(html, /href="\/4k-tier-list-export"/, `${workflow.path} missing 4K export link`);
    assert.match(html, new RegExp(`href="${workflow.peerHref}"`), `${workflow.path} missing peer link`);

    // JSON-LD: BreadcrumbList + WebPage + WebApplication + FAQPage with visible FAQ parity
    const schemas = parseJsonLd(html);
    assert.ok(schemas.some((node) => node["@type"] === "BreadcrumbList"), `${workflow.path} missing BreadcrumbList`);
    assert.ok(schemas.some((node) => node["@type"] === "WebPage"), `${workflow.path} missing WebPage`);
    assert.ok(schemas.some((node) => node["@type"] === "WebApplication"), `${workflow.path} missing WebApplication`);
    const faqSchema = schemas.find((node) => node["@type"] === "FAQPage");
    assert.ok(faqSchema && faqSchema.mainEntity.length === workflow.faqs.length, `${workflow.path} missing FAQPage`);
    for (const item of faqSchema.mainEntity) {
      assert.ok(html.includes(escapeHtml(item.name)), `${workflow.path} FAQ question missing in visible HTML`);
    }
  }
});

test("/templates, /tier-list-maker, /sitemap.xml, and /llms.txt cross-link /tier-list-template and /ranking-maker", async () => {
  for (const hub of ["/templates", "/tier-list-maker"]) {
    const res = await worker.fetch(new Request(`https://tier-list.org${hub}`), ENV, { waitUntil() {} });
    assert.equal(res.status, 200, hub);
    const html = await res.text();
    assert.match(html, /href="\/tier-list-template"/, `${hub} missing /tier-list-template link`);
    assert.match(html, /href="\/ranking-maker"/, `${hub} missing /ranking-maker link`);
  }

  const sitemapRes = await worker.fetch(new Request("https://tier-list.org/sitemap.xml"), ENV, { waitUntil() {} });
  const sitemap = await sitemapRes.text();
  assert.ok(sitemap.includes("<loc>https://tier-list.org/tier-list-template</loc>"), "sitemap missing /tier-list-template");
  assert.ok(sitemap.includes("<loc>https://tier-list.org/ranking-maker</loc>"), "sitemap missing /ranking-maker");

  const llmsRes = await worker.fetch(new Request("https://tier-list.org/llms.txt"), ENV, { waitUntil() {} });
  const llms = await llmsRes.text();
  assert.ok(llms.includes("https://tier-list.org/tier-list-template"), "llms.txt missing /tier-list-template");
  assert.ok(llms.includes("https://tier-list.org/ranking-maker"), "llms.txt missing /ranking-maker");
});

test("Pre-Sale FAQ Helper pure data covers watermark-free HD exports, custom rows, team/creator Pro, and one-time pricing", () => {
  assert.ok(PRESALE_FAQ_IDS.length >= 4);
  assert.equal(PRESALE_FAQS.length, PRESALE_FAQ_IDS.length);

  const ids = new Set(HELP_ANSWERS.map((entry) => entry.id));
  assert.equal(ids.size, HELP_ANSWERS.length, "FAQ ids must be unique");
  for (const id of PRESALE_FAQ_IDS) {
    assert.ok(ids.has(id), `missing presale FAQ id ${id}`);
  }

  for (const entry of HELP_ANSWERS) {
    assert.ok(entry.question.endsWith("?"), `${entry.id} question should end with ?`);
    assert.ok(entry.answer.length >= 40, `${entry.id} answer too short`);
    assert.ok(entry.href.startsWith("/"), `${entry.id} href must be relative`);
    assert.equal(/\p{Script=Han}/u.test(`${entry.question} ${entry.answer}`), false, `${entry.id} English-only`);
  }

  // Required commercial FAQ topic coverage
  const watermarkMatches = searchHelpAnswers("watermark 3850", { presaleOnly: true });
  assert.ok(watermarkMatches.some((entry) => entry.id === "watermark" || entry.id === "pro"));

  const rowsMatches = searchHelpAnswers("rename colors 12", { presaleOnly: true });
  assert.ok(rowsMatches.some((entry) => entry.id === "rows"));

  const teamMatches = searchHelpAnswers("team studio creator", { presaleOnly: true });
  assert.ok(teamMatches.some((entry) => entry.id === "teams"));

  const pricingMatches = searchHelpAnswers("subscription one-time $19", { presaleOnly: true });
  assert.ok(pricingMatches.some((entry) => entry.id === "payment"));

  // Deterministic search behavior
  assert.equal(searchHelpAnswers("", { presaleOnly: true }).length, PRESALE_FAQS.length);
  assert.equal(searchHelpAnswers("").length, HELP_ANSWERS.length);
  assert.equal(searchHelpAnswers("nonexistent-xylophone-token").length, 0);
});

test("Pre-Sale FAQ Helper + Back-to-Top widget renders cleanly and runs zero-cookie in a client harness", () => {
  const html = renderHelp({ nonce: "test-nonce" });
  assert.equal(html.includes('style="'), false, "renderHelp must not use inline styles");
  assert.equal(html.includes("Open this feature"), false, "renderHelp must not inject repeated Open this feature boilerplate into SSR HTML");
  assert.match(html, /<script type="application\/json" data-help-data nonce="test-nonce">/);
  assert.match(html, /data-back-to-top[^>]*aria-label="Back to top"[^>]*hidden>Top<\/button>/);
  assert.match(html, /data-help-open/);
  assert.match(html, /href="\/pricing#creator_lifetime"[^>]*>See Plans →<\/a>/);
  assert.match(html, /data-help-filter="presale"/);
  assert.match(html, /data-help-filter="all"/);

  const script = readFileSync(new URL("../public/help.js", import.meta.url), "utf8");
  assert.equal(/\binnerHTML\b/.test(script), false, "public/help.js must not use innerHTML");
  assert.equal(/\bdocument\.cookie\b/.test(script), false, "public/help.js must stay zero-cookie");
  assert.equal(/\blocalStorage\b|\bsessionStorage\b/.test(script), false, "public/help.js must stay zero-storage");

  // Run public/help.js in a minimal VM harness to test Back-to-Top & Pre-Sale filter
  const makeNode = (init = {}) => {
    const events = new Map();
    return {
      hidden: Boolean(init.hidden),
      value: init.value || "",
      textContent: init.textContent || "",
      dataset: { ...(init.dataset || {}) },
      attrs: new Map(Object.entries(init.attrs || {})),
      open: false,
      shown: false,
      focused: false,
      addEventListener(type, fn) {
        if (!events.has(type)) events.set(type, []);
        events.get(type).push(fn);
      },
      trigger(type, event = {}) {
        for (const fn of events.get(type) || []) fn({ target: this, ...event });
      },
      setAttribute(k, v) { this.attrs.set(k, String(v)); },
      focus() { this.focused = true; },
      showModal() { this.shown = true; },
      close() { this.shown = false; },
    };
  };

  const backBtn = makeNode({ hidden: true });
  const openBtn = makeNode();
  const closeBtn = makeNode();
  const feedbackBtn = makeNode();
  const searchInput = makeNode();
  const emptyEl = makeNode({ hidden: true });
  const presaleBtn = makeNode({ dataset: { helpFilter: "presale" } });
  const allBtn = makeNode({ dataset: { helpFilter: "all" } });
  const answerNodes = HELP_ANSWERS.map((entry) =>
    makeNode({
      hidden: !entry.presale,
      dataset: { helpTopic: entry.id, ...(entry.presale ? { helpPresale: "1" } : {}) },
      textContent: `${entry.question} ${entry.answer}`,
    }),
  );

  const dialog = makeNode();
  dialog.querySelector = (sel) => ({
    "[data-help-search]": searchInput,
    "[data-help-empty]": emptyEl,
    "[data-help-close]": closeBtn,
    "[data-help-feedback]": feedbackBtn,
  }[sel] || null);
  dialog.querySelectorAll = (sel) => ({
    "[data-help-topic]": answerNodes,
    "[data-help-filter]": [presaleBtn, allBtn],
  }[sel] || []);

  const scrollCalls = [];
  const windowListeners = new Map();
  const win = {
    scrollY: 0,
    addEventListener(type, fn) {
      if (!windowListeners.has(type)) windowListeners.set(type, []);
      windowListeners.get(type).push(fn);
    },
    matchMedia: () => ({ matches: false }),
    scrollTo: (opts) => scrollCalls.push({ top: opts.top, behavior: opts.behavior }),
    TierAnalytics: { track() {} },
  };

  runInNewContext(script, {
    window: win,
    document: {
      querySelector: (sel) => ({
        "[data-back-to-top]": backBtn,
        "[data-help-dialog]": dialog,
        "[data-help-open]": openBtn,
      }[sel] || null),
    },
  });

  // Back-to-top starts hidden at scrollY=0, appears past 420px, scrolls to top on click
  assert.equal(backBtn.hidden, true);
  win.scrollY = 500;
  for (const fn of windowListeners.get("scroll") || []) fn();
  assert.equal(backBtn.hidden, false);
  backBtn.trigger("click");
  assert.deepEqual(scrollCalls, [{ top: 0, behavior: "smooth" }]);

  // Opening dialog shows presale topics first; clicking All shows all; search filters across all
  openBtn.trigger("click");
  assert.equal(dialog.shown, true);
  assert.equal(answerNodes.filter((n) => !n.hidden).length, PRESALE_FAQS.length);

  allBtn.trigger("click");
  assert.equal(answerNodes.filter((n) => !n.hidden).length, HELP_ANSWERS.length);
  assert.equal(allBtn.attrs.get("aria-pressed"), "true");
  assert.equal(presaleBtn.attrs.get("aria-pressed"), "false");

  presaleBtn.trigger("click");
  searchInput.value = "alignment";
  searchInput.trigger("input");
  assert.equal(answerNodes.filter((n) => !n.hidden).length, 1);
  assert.equal(emptyEl.hidden, true);
});
