#!/usr/bin/env node
// Bounded, isolated UI checks. Only exact loopback targets can save test boards.
// BASE_URL=https://tier-list.org runs read-only checks; it never sends email.
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { browserTarget, requestPolicy, runBrowserSession } from "./browser-session.mjs";

const target = browserTarget(process.env.BASE_URL);
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const out = resolve(process.env.BROWSER_REPORT_DIR || join("artifacts", "browser-smoke", stamp));
const blogPath = "/blog/tier-list-maker-on-mobile";
const hostileTitle = "</script><img src=x onerror=window.__tierSmoke=1>";
const hostileItem = "<img src=x onerror=window.__tierSmoke=2>";
const localTestIp = target.writable && /^192\.0\.2\.\d{1,3}$/.test(process.env.SMOKE_TEST_IP || "") ? process.env.SMOKE_TEST_IP : null;
const report = { startedAt: new Date().toISOString(), origin: target.origin, mode: target.writable ? "local fixtures" : "read-only", localTestIdentity: localTestIp ? "RFC5737 loopback-only fixture" : null, sessions: [] };
mkdirSync(out, { recursive: true });

const suites = [
  ["desktop-pages", false, browsePages],
  ["mobile-pages", true, browsePages],
  ["desktop-maker", false, desktopMaker],
  ["mobile-maker", true, mobileMaker],
  ["alignment", false, alignmentMaker],
  ["mobile-blog", true, blogMaker],
  ["desktop-growth", false, growthPages],
  ["mobile-growth", true, growthPages],
  ["desktop-collections", false, collectionPages],
  ["mobile-collections", true, collectionPages],
].filter(([name]) => !process.env.SMOKE_SUITE || name === process.env.SMOKE_SUITE);
assert(suites.length, `Unknown SMOKE_SUITE: ${process.env.SMOKE_SUITE}`);

for (const [name, mobile, exercise] of suites) {
  const evidence = { name, checks: [], errors: [], suppressedRequests: 0 };
  try {
    Object.assign(evidence, await runBrowserSession(chromium, async (browser) => {
      const session = await openContext(browser, mobile, evidence);
      await exercise(session);
      assert.deepEqual(evidence.errors, [], `${name}: browser errors`);
    }));
    evidence.status = "pass";
  } catch (error) {
    Object.assign(evidence, error.browserSession);
    evidence.status = "fail";
    evidence.failure = error instanceof AggregateError ? error.errors.map((entry) => entry.message).join("; ") : error.message;
  }
  report.sessions.push(evidence);
  writeFileSync(join(out, "summary.json"), `${JSON.stringify(report, null, 2)}\n`);
  console.log(`${evidence.status.toUpperCase()} ${name} (${evidence.durationMs || 0}ms)${evidence.failure ? `: ${evidence.failure}` : ""}`);
}
process.exitCode = report.sessions.some((entry) => entry.status === "fail") ? 1 : 0;
console.log(`Browser evidence: ${out}`);

async function openContext(browser, mobile, evidence) {
  const context = await browser.newContext({
    ...(localTestIp ? { extraHTTPHeaders: { "cf-connecting-ip": localTestIp } } : {}),
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile,
    colorScheme: mobile ? "light" : "dark", reducedMotion: "reduce", serviceWorkers: "block", locale: mobile ? "zh-CN" : "en-US",
  });
  context.setDefaultTimeout(5000);
  context.setDefaultNavigationTimeout(10000);
  await context.addInitScript(() => {
    if (location.protocol === "http:" || location.protocol === "https:") {
      try { localStorage.setItem("tl:language", "zh"); } catch { /* Opaque third-party frames have no storage. */ }
    }
  });
  await context.route((url) => /^https?:$/.test(url.protocol), (route) => routeRequest(route, evidence));
  context.on("page", (page) => observePage(page, evidence));
  const page = await context.newPage();
  return { context, page, mobile, evidence, suffix: mobile ? "mobile" : "desktop" };
}

async function routeRequest(route, evidence) {
  const request = route.request();
  const url = new URL(request.url());
  // Cloudflare injects an integrity hash for this public script. Let the real
  // bytes load, then suppress its telemetry POST; an empty stub breaks SRI.
  if (url.hostname === "static.cloudflareinsights.com" && request.method() === "GET") return route.continue();
  const analytics = /(^|\.)(google-analytics\.com|googletagmanager\.com|googlesyndication\.com|doubleclick\.net|plausible\.io|click\.pageview\.click|cloudflareinsights\.com)$/.test(url.hostname);
  const policy = requestPolicy(target, request.url(), request.method());
  if (analytics || policy === "suppress-telemetry") {
    evidence.suppressedRequests++;
    return route.fulfill({ status: 204 });
  }
  if (policy === "block-write") {
    evidence.errors.push(`Blocked write: ${request.method()} ${url.origin}${url.pathname}`);
    return route.fulfill({ status: 403, contentType: "application/json", body: '{"error":"Browser smoke blocks this write"}' });
  }
  return route.continue();
}

function observePage(page, evidence) {
  page.on("dialog", (dialog) => dialog.accept());
  page.on("pageerror", (error) => evidence.errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") evidence.errors.push(message.text()); });
  page.on("response", (response) => {
    if (response.status() >= 400) evidence.errors.push(`${response.status()} ${new URL(response.url()).pathname}`);
  });
}

async function openPage(session, path) {
  const response = await session.page.goto(`${target.origin}${path}`, { waitUntil: "domcontentloaded" });
  assert.equal(response?.status(), 200, `${path} HTTP status`);
  assert((await session.page.title()).trim().length > 5, `${path} title`);
  await session.page.locator("h1").waitFor();
  assert.equal(await session.page.locator("h1").count(), 1, `${path} must have one H1`);
  assert.equal(/\p{Script=Han}/u.test(await session.page.locator("body").innerText()), false, `${path} contains Chinese product text`);
  session.evidence.checks.push(`HTTP 200 and H1: ${path}`);
}

async function capture(session, name, selector) {
  await inspectLayout(session.page);
  const screenshot = selector ? session.page.locator(selector) : session.page;
  await screenshot.screenshot({ path: join(out, `${name}-${session.suffix}.png`) });
  session.evidence.checks.push(`Screenshot, overflow and focused ARIA checks: ${name}`);
}

async function inspectLayout(page) {
  const issues = await page.evaluate(() => {
    const found = [];
    const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    if (overflow > 1) found.push(`Horizontal overflow: ${overflow}px`);
    for (const element of document.querySelectorAll("[data-item], [data-row-settings]")) {
      if (!element.getClientRects().length) continue;
      const copy = element.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove());
      const visible = copy.textContent.trim().replace(/\s+/g, " ").toLowerCase();
      const label = (element.getAttribute("aria-label") || "").toLowerCase();
      if (!label.includes(visible)) found.push(`Accessible name omits visible label: ${visible}`);
    }
    for (const badge of document.querySelectorAll("button .mono-badge")) {
      if (badge.getAttribute("aria-hidden") !== "true") found.push("Decorative item initial is exposed to assistive technology");
    }
    return found;
  });
  assert.deepEqual(issues, [], `${new URL(page.url()).pathname}: layout/accessibility`);
}

async function browsePages(session) {
  for (const [name, path] of [["home", "/"], ["keyword", "/tier-list/genshin-impact"], ["templates", "/templates"], ["category", "/templates/gaming"], ["pricing", "/pricing"]]) {
    await openPage(session, path);
    if (name === "home") await checkHelp(session);
    if (name === "keyword") await checkKeyword(session);
    if (["templates", "category"].includes(name)) assert((await session.page.locator(".template-card").count()) >= 6, "Template cards missing");
    await capture(session, name);
  }
}

async function checkHelp(session) {
  const { page } = session;
  await activate(page.locator("[data-help-open]"), session.mobile);
  await page.locator("[data-help-dialog]").waitFor({ state: "visible" });
  await page.locator("[data-help-search]").fill("phone");
  assert((await page.locator("[data-help-topic]:not([hidden])").count()) > 0, "English help search has no matches");
  await capture(session, "help");
  await page.locator("[data-help-search]").fill("smoke-no-such-topic-1986");
  assert(await page.locator("[data-help-empty]").isVisible(), "Empty help state missing");
  await page.locator("[data-help-close]").click();
  assert.equal(await page.locator("[data-help-dialog]").isVisible(), false);
  await activate(page.locator("[data-help-open]"), session.mobile);
  await page.locator("[data-help-feedback]").click();
  await page.locator("[data-feedback-modal]").waitFor({ state: "visible" });
  assert(await page.locator("#feedback-message").evaluate((element) => element === document.activeElement), "Feedback must focus its message field");
  assert.equal(/\p{Script=Han}/u.test(await page.locator("[data-feedback-modal]").innerText()), false);
  await page.locator("[data-feedback-form] button[type=submit]").focus();
  await page.keyboard.press("Tab");
  assert(await page.locator(".feedback-close").evaluate((element) => element === document.activeElement), "Feedback keyboard focus must stay inside the dialog");
  await page.locator("#feedback-message").focus();
  await capture(session, "feedback");
  await page.locator(".feedback-close").click();
  assert(await page.locator("[data-help-open]").evaluate((element) => element === document.activeElement), "Closing feedback must return to a visible control");
  session.evidence.checks.push("English help search, no-match state and feedback dialog; no message submitted");
}

async function growthPages(session) {
  const { page } = session;
  for (const slug of ["pokemon-survivor", "one-piece-arcs", "bleach-mirrors-high", "arknights-endfield"]) {
    await openPage(session, `/tier-list/${slug}`);
    // The comparison comes before the editor (50b1c44, and the unit tests
    // enforce it). What must never regress is the editor sitting above the
    // community vote: below it, the maker is the last thing on a long page.
    assert(
      await page.evaluate(() => Boolean(document.querySelector("#board").compareDocumentPosition(document.querySelector("#maker")) & Node.DOCUMENT_POSITION_FOLLOWING)),
      `${slug}: the board must precede the maker`,
    );
    assert(
      await page.evaluate(() => Boolean(document.querySelector("#maker").compareDocumentPosition(document.querySelector("#vote")) & Node.DOCUMENT_POSITION_FOLLOWING)),
      `${slug}: the maker must precede the community vote`,
    );
    await page.locator('[data-item]').first().click();
    await page.locator('[data-row-items]').last().click();
    assert((await page.locator('[data-row-items]').last().locator('[data-item]').count()) > 0);
    await page.locator('[data-maker-action="undo"]').click();
    await capture(session, slug);
  }
  await openPage(session, blogPath);
  assert.equal(await page.locator('.article-summary').count(), 1);
  assert.equal(await page.locator('[data-maker]').count(), 1);
  await capture(session, "blog-answer");
  session.evidence.checks.push("Four search landing pages: English roster, move and undo; blog answer and embedded editor");
}

async function checkKeyword(session) {
  const { page } = session;
  assert((await page.locator("[data-vote]").count()) > 100, "Vote buttons missing");
  assert((await page.locator('script[type="application/ld+json"]').count()) >= 2, "JSON-LD missing");
  const token = await page.locator("#board .tier-label.t-s").evaluate((element) => {
    const style = getComputedStyle(element);
    return { tier: style.getPropertyValue("--tier").trim(), expected: style.getPropertyValue("--s").trim(), painted: style.backgroundColor !== "rgba(0, 0, 0, 0)" };
  });
  assert(token.painted && token.tier === token.expected, "S tier does not use the current design token");
  const html = await (await session.context.request.get(page.url())).text();
  assert(!/<[a-z][^>]*\sstyle=["']/i.test(html), "Served HTML contains a CSP-blocked inline style attribute");
  assert(html.includes("<style"), "Nonce-covered stylesheet missing");
}

async function collectionPages(session) {
  const { page } = session;
  await readyMaker(session, "/tier-list/pokemon-survivor");
  const collection = page.locator("[data-roster-collection]");
  await collection.locator("summary").click();
  assert.equal(await collection.locator("a").count(), 10, "Nine regions and the moves board must be reachable");
  await capture(session, "survivor-collection");
  for (const [slug, count] of [
    ["pokemon-survivor-kanto", 151], ["pokemon-survivor-galar", 87],
    ["pokemon-survivor-paldea", 92], ["pokemon-survivor-moves", 103],
    ["chaos-zero-nightmare", 20], ["stella-sora", 29],
  ]) {
    await readyMaker(session, `/tier-list/${slug}`);
    assert.equal(await page.locator("[data-maker] [data-item]").count(), count, `${slug}: roster truncated`);
    await activate(page.locator("[data-maker] [data-item]").last(), session.mobile);
    await activate(page.locator("[data-row-items]").first(), session.mobile);
    assert.equal(await page.locator("[data-row-items]").first().locator("[data-item]").count(), 1);
    await page.locator('[data-maker-action="undo"]').click();
    await capture(session, slug);
  }
  session.evidence.checks.push("Complete regional navigation; 151-item maximum roster and five other boards render without truncation, move and undo on touch/desktop");
}

async function readyMaker(session, path = "/tier-list-maker") {
  await openPage(session, path);
  await session.page.waitForFunction(() => document.querySelector("[data-maker]")?.dataset.makerReady === "true");
}

async function activate(locator, mobile) {
  if (mobile) await locator.tap();
  else await locator.click();
}

async function placeItem(session, name, row) {
  await activate(session.page.getByRole("button", { name: `Select ${name}`, exact: true }), session.mobile);
  await activate(session.page.locator(".maker-row").nth(row).locator("[data-row-label]"), session.mobile);
  assert.equal(await session.page.locator(".maker-row").nth(row).getByRole("button", { name: `Select ${name}`, exact: true }).count(), 1, `Item ${name} did not move`);
}

async function addItem(session, name) {
  await session.page.locator("[data-maker-new]").fill(name);
  await activate(session.page.locator("[data-maker-add] button"), session.mobile);
}

async function editRows(session) {
  const { page } = session;
  await page.locator("[data-row-label]").first().click();
  await page.locator("[data-row-label] input").fill("S+ Tier");
  await page.locator("[data-row-label] input").press("Enter");
  await page.locator("[data-row-settings]").first().click();
  await page.locator('[data-tier-dialog] input[value="c"]').check();
  await page.locator("[data-tier-save]").click();
  assert.match(await page.locator(".maker-row .tier-label.t-c").first().textContent(), /S\+ Tier/);
  const count = await page.locator(".maker-row").count();
  await page.locator('[data-maker-action="add-tier"]').click();
  assert.equal(await page.locator(".maker-row").count(), count + 1);
  await page.locator("[data-row-delete]").last().click();
  assert.equal(await page.locator(".maker-row").count(), count);
}

async function uploadImage(session) {
  const { page } = session;
  await page.setInputFiles("[data-maker-files]", { name: "reject.txt", mimeType: "text/plain", buffer: Buffer.from("not an image") });
  await page.waitForFunction(() => /under 5 MB/.test(document.querySelector("[data-maker-status]")?.textContent));
  await page.setInputFiles("[data-maker-files]", {
    name: "probe-image.png", mimeType: "image/png", buffer: readFileSync(join(process.cwd(), "public", "apple-touch-icon.png")),
  });
  await page.getByRole("button", { name: "Select probe-image", exact: true }).waitFor();
  await placeItem(session, "probe-image", 0);
  session.evidence.checks.push("Invalid file rejected; PNG upload ranked successfully");
}

async function desktopMaker(session) {
  await session.context.addInitScript(() => {
    Object.defineProperty(navigator, "canShare", { configurable: true, value: () => false });
  });
  await readyMaker(session);
  if (!target.writable) {
    // Exporting and dismissing the paid offer are client-side only, so the
    // read-only run proves them without writing anything to the server.
    await exportPng(session, "[data-maker-action=png]", "maker", 1400);
    await checkExportUpsell(session);
    return capture(session, "maker");
  }
  await editRows(session);
  await session.page.getByRole("button", { name: "Select Pizza", exact: true }).click();
  await session.page.locator("[data-maker-remove]").click();
  assert.equal(await session.page.getByRole("button", { name: "Select Pizza", exact: true }).count(), 0);
  await session.page.locator("[data-maker-names]").uncheck();
  assert.equal(await session.page.locator('[data-item="Sushi"] span:not(.mono-badge)').evaluate((node) => getComputedStyle(node).display), "none");
  await session.page.locator("[data-maker-names]").check();
  await uploadImage(session);
  await session.page.locator("[data-maker-title]").fill(hostileTitle);
  await addItem(session, hostileItem);
  await placeItem(session, hostileItem, 1);
  await addItem(session, hostileItem);
  await session.page.waitForFunction(() => /already on the board/.test(document.querySelector("[data-maker-status]")?.textContent));
  const shareUrl = await saveBoard(session);
  await exportPng(session, "[data-maker-action=png]", "maker", 1400);
  await checkExportUpsell(session);
  assert.equal(await session.page.locator("[data-maker-share-image]").isVisible(), false, "Unsupported native image sharing must stay hidden");
  await capture(session, "maker", "[data-maker]");
  await verifySharedBoard(session, shareUrl, hostileTitle, [hostileItem, "probe-image"]);
  session.evidence.checks.push("Row editing, remove, names, duplicate rejection, hostile text save → share, and image persistence");
}

async function saveBoard(session) {
  const saved = session.page.waitForResponse((response) => /\/api\/lists(?:\/[^/]+)?$/.test(new URL(response.url()).pathname) && ["POST", "PUT"].includes(response.request().method()));
  await activate(session.page.locator("[data-maker-action=save]"), session.mobile);
  assert.equal((await saved).status(), 200, "Save response");
  await session.page.waitForFunction(() => document.querySelector("[data-maker-share-url]")?.value.includes("/t/"));
  const shareUrl = await session.page.locator("[data-maker-share-url]").inputValue();
  assert.equal(new URL(shareUrl).origin, target.origin, "Share link must stay on the tested origin");
  assert(await session.page.locator("[data-maker-signup]").isVisible(), "Post-success account invitation missing");
  session.evidence.checks.push("Local anonymous board saved and share link issued");
  return shareUrl;
}

async function verifySharedBoard(session, shareUrl, title, items) {
  const page = await session.context.newPage();
  assert.equal((await page.goto(shareUrl, { waitUntil: "domcontentloaded" })).status(), 200);
  assert.equal(await page.locator("h1").textContent(), title);
  for (const name of items) assert.equal(await page.getByRole("button", { name: `Select ${name}`, exact: true }).count(), 1, `Shared item missing: ${name}`);
  assert.equal(await page.locator('img[src="x"]').count(), 0, "Hostile text became an image element");
  assert.equal(await page.evaluate(() => window.__tierSmoke), undefined, "Hostile text executed");
  if (items.includes("probe-image")) assert.equal(await page.locator('[data-item="probe-image"] img').count(), 1, "Shared image missing");
  await inspectLayout(page);
  await page.screenshot({ path: join(out, `shared-${session.evidence.name}.png`) });
  await page.close();
}

async function exportPng(session, selector, name, expectedWidth) {
  const [download] = await Promise.all([session.page.waitForEvent("download"), activate(session.page.locator(selector), session.mobile)]);
  const path = join(out, `${name}-export-${session.suffix}.png`);
  await download.saveAs(path);
  const bytes = readFileSync(path);
  assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", "Export is not a PNG");
  assert.equal(bytes.readUInt32BE(16), expectedWidth, "PNG width");
  assert(bytes.readUInt32BE(20) > 100, "PNG is unexpectedly short");
  session.evidence.checks.push(`Downloaded valid ${expectedWidth}px PNG: ${name}`);
}

// The paid export is offered from the export callback, never on load: before a
// free PNG exists there is nothing to compare it against. It must sit in the
// flow (it may not cover the board), name the paid width and price, and
// dismiss for the rest of the visit.
async function checkExportUpsell(session) {
  const { page } = session;
  const upsell = page.locator("[data-maker-upsell]");
  await upsell.waitFor({ state: "visible" });
  const copy = await upsell.innerText();
  assert.match(copy, /3850 px/, "The offer must name the paid export width");
  assert.match(copy, /\$19|\$49/, "The offer must name the paid export price");
  assert.equal(await page.locator('[data-maker-upsell-link][href="/pricing#creator_lifetime"]').count(), 1, "The offer must point at the pricing anchor");
  await capture(session, "export-upsell", "[data-maker-upsell]");
  await upsell.locator("[data-maker-upsell-close]").click();
  assert.equal(await upsell.isVisible(), false, "Dismissing the offer must hide it");
  session.evidence.checks.push("Free PNG export offers the paid one in the flow, then dismisses");
}

async function mobileMaker(session) {
  if (target.writable) await installFileShareFixture(session.context);
  await readyMaker(session);
  assert.equal((await session.page.locator("[data-maker-action=save]").textContent()).trim(), "Save");
  assert.equal(await session.page.locator("[data-maker-language]").count(), 0);
  if (!target.writable) {
    await exportPng(session, "[data-maker-action=png]", "maker", 1400);
    await checkExportUpsell(session);
    return capture(session, "maker");
  }
  await placeItem(session, "Pizza", 0);
  await placeItem(session, "Pizza", 1);
  await session.page.locator(".maker-row").nth(1).locator('[data-row-action="up"]').tap();
  assert.equal((await session.page.locator("[data-row-label]").first().textContent()).trim(), "A");
  assert.equal(await session.page.locator(".maker-row").first().getByRole("button", { name: "Select Pizza", exact: true }).count(), 1);
  const shareUrl = await saveBoard(session);
  await session.page.locator("[data-maker-action=share]").tap();
  await session.page.waitForFunction(() => /copied|Ctrl\/Cmd\+C/.test(document.querySelector("[data-maker-status]")?.textContent));
  await exportPng(session, "[data-maker-action=png]", "maker", 1400);
  await checkExportUpsell(session);
  await checkFileShare(session);
  await capture(session, "maker", "[data-maker]");
  await verifySharedBoard(session, shareUrl, "My tier list", ["Pizza"]);
  session.evidence.checks.push("Mobile tap → rank → move → reorder → save → share → PNG; English despite zh-CN browser and legacy preference");
}

async function installFileShareFixture(context) {
  await context.addInitScript(() => {
    window.__tierFileShares = [];
    Object.defineProperty(navigator, "canShare", { configurable: true, value: ({ files }) => files?.every((file) => file instanceof File) });
    Object.defineProperty(navigator, "share", { configurable: true, value: async ({ files, title }) => {
      if (window.__tierShareCancelled) throw new DOMException("User cancelled", "AbortError");
      window.__tierFileShares.push({ title, files: files.map((file) => ({ name: file.name, type: file.type, size: file.size })) });
    } });
  });
}

async function checkFileShare(session) {
  const button = session.page.locator("[data-maker-share-image]");
  await button.tap();
  const shared = await session.page.evaluate(() => window.__tierFileShares);
  assert.equal(shared.length, 1, "Native share fixture did not receive the file");
  assert.equal(shared[0].files[0].type, "image/png");
  assert.match(shared[0].files[0].name, /\.png$/);
  assert(shared[0].files[0].size > 100, "Native share received an empty file");
  await session.page.evaluate(() => { window.__tierShareCancelled = true; });
  await button.tap();
  await session.page.waitForFunction(() => /cancelled.*still downloaded/.test(document.querySelector("[data-maker-status]")?.textContent));
  await placeItem(session, "Pizza", 1);
  assert.equal(await button.isVisible(), false, "Editing must invalidate the old share image");
  session.evidence.checks.push("PNG file share payload, cancellation fallback, and stale export invalidation; native sharing stubbed, nothing sent externally");
}

async function alignmentMaker(session) {
  await openPage(session, "/alignment-chart-maker");
  await session.page.waitForFunction(() => document.querySelector("[data-alignment]")?.dataset.alignmentReady === "true");
  assert.equal(await session.page.locator("[data-cell]").count(), 9);
  if (!target.writable) return capture(session, "alignment");
  await session.page.locator('[data-cell="0"] [data-add]').fill("Smoke item");
  await session.page.locator('[data-cell="0"] [data-add]').press("Enter");
  await exportPng(session, "[data-alignment-download]", "alignment", 1200);
  await session.page.locator("[data-alignment-save]").click();
  await session.page.waitForURL(/\/a\/ac_/);
  assert.equal(new URL(session.page.url()).origin, target.origin);
  assert.equal(await session.page.locator('.alignment-chip:has-text("Smoke item")').count(), 1);
  await capture(session, "alignment-share");
  session.evidence.checks.push("Nine-cell chart → add item → PNG → persisted share page");
}

async function blogMaker(session) {
  await readyMaker(session, blogPath);
  assert.equal(await session.page.locator("article [data-maker]").count(), 1, "Blog inline maker missing");
  await session.page.locator("#try-it").scrollIntoViewIfNeeded();
  await session.page.waitForFunction(() => document.querySelector("[data-reading-progress]")?.value > 0);
  if (target.writable) {
    await addItem(session, "Phone guide pick");
    await placeItem(session, "Phone guide pick", 0);
    const title = await session.page.locator("[data-maker-title]").inputValue();
    const url = await saveBoard(session);
    await verifySharedBoard(session, url, title, ["Phone guide pick"]);
    await exportPng(session, "[data-maker-action=png]", "blog-maker", 1400);
    session.evidence.checks.push("Article inline maker accepts an item, ranks, saves, shares and exports on mobile");
  }
  await capture(session, "blog-maker", "#try-it");
  session.evidence.checks.push("Article progress responds to scrolling");
}
