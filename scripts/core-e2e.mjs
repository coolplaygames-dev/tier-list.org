#!/usr/bin/env node
// Real, bounded browser checks against an isolated local Worker/D1/R2 instance.
// Never point this runner at production. Third-party telemetry is suppressed;
// only the failure-state and paid-renderer suites use explicitly named fixtures.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { chromium, firefox, webkit } from "@playwright/test";
import { browserTarget, requestPolicy, runBrowserSession } from "./browser-session.mjs";

const target = browserTarget(process.env.BASE_URL || "http://localhost:8789");
assert(target.writable, "Core E2E requires an exact loopback origin; production writes are forbidden");
const testIp = process.env.CORE_TEST_IP || "";
assert(!testIp || /^(192\.0\.2|198\.51\.100)\.(?:[1-9]|[1-9]\d|1\d\d|2[0-4]\d|25[0-4])$/.test(testIp), "CORE_TEST_IP must use an RFC 5737 documentation address");
const engines = { chromium, firefox, webkit };
const names = (process.env.CORE_BROWSERS || "chromium,firefox,webkit").split(",");
const profiles = (process.env.CORE_PROFILES || "desktop,mobile").split(",");
const suiteFilter = process.env.CORE_SUITE?.split(",");
for (const name of names) assert(engines[name], `Unknown browser: ${name}`);
for (const name of profiles) assert(["desktop", "mobile"].includes(name), `Unknown profile: ${name}`);
const suites = { editor, persistence, "failure-states": failureStates, pages: focusedPages, "pro-render-fixture": proRenderFixture };
if (suiteFilter) for (const name of suiteFilter) assert(suites[name], `Unknown suite: ${name}`);
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const out = resolve(process.env.CORE_REPORT_DIR || `artifacts/quality-20261109/runtime/${stamp}`);
mkdirSync(out, { recursive: true });
const sourcePaths = ["scripts/core-e2e.mjs", "public/maker.js", "public/analytics.js", "src/worker.js", "src/ui/maker.js", "src/ui/styles.js", "src/api/lists.js", "src/api/uploads.js", "src/pages/maker.js", "src/pages/shared.js", "src/pages/embed.js", "src/pages/home.js", "src/pages/directory.js", "src/content/search.js"];
const fingerprints = () => Object.fromEntries(sourcePaths.map((path) => [path, createHash("sha256").update(readFileSync(path)).digest("hex")]));
const report = {
  startedAt: new Date().toISOString(), origin: target.origin,
  sourceFingerprints: fingerprints(),
  ...(testIp ? { localTestIp: testIp, testIpNote: "Trusted-proxy fixture on exact loopback only; isolates the test run's rate-limit counter without changing application limits" } : {}),
  limits: ["Local isolated D1/R2 only", "Viewport/touch emulation, not physical phones", "Lab performance, not CrUX p75", "Stripe/Yito payment not exercised", "Pro renderer uses a named entitlement response fixture"],
  sessions: [],
};
for (const engine of names) for (const profile of profiles) for (const [name, exercise] of Object.entries(suites)) {
  if (suiteFilter && !suiteFilter.includes(name)) continue;
  // One real canvas/export engine check per browser is enough for the mocked
  // paid rendering path. Core editor/save checks still run at both viewports.
  if (name === "pro-render-fixture" && profile === "mobile") continue;
  const evidence = { browser: engine, profile, suite: name, checks: [], fixtures: [], pageErrors: [], consoleErrors: [], screenshotDriverWarnings: [], suppressedExternalRequests: 0 };
  const started = Date.now();
  try {
    const session = async (browser) => {
      const context = await newContext(browser, engine, profile, evidence);
      const page = await context.newPage();
      const test = { browser, context, page, engine, profile, evidence, label: `${engine}-${profile}-${name}` };
      try {
        await exercise(test);
        assert.deepEqual(evidence.pageErrors, [], "Unexpected JavaScript errors");
        assert.deepEqual(evidence.consoleErrors, [], "Unexpected browser console errors");
      } catch (error) {
        await screenshot(test, "failure").catch(() => {});
        throw error;
      } finally {
        await context.close();
      }
    };
    // The local Chromium launcher owns and verifies its isolated process group.
    // Firefox/WebKit are also bounded and their exact child process is checked.
    Object.assign(evidence, engine === "chromium" && !process.env.CI
      ? await runBrowserSession(chromium, session)
      : await boundedBrowser(engines[engine], session));
    evidence.status = "PASS";
  } catch (error) {
    Object.assign(evidence, error.browserSession || {});
    evidence.status = /Executable doesn't exist|browserType\.launchServer:.*not found/.test(error.message) ? "BLOCKED" : "FAIL";
    evidence.error = error instanceof AggregateError ? error.errors.map((item) => item.message).join("; ") : error.message;
  }
  evidence.durationMs = Date.now() - started;
  report.sessions.push(evidence);
  report.finishedAt = new Date().toISOString();
  report.sourceStable = JSON.stringify(report.sourceFingerprints) === JSON.stringify(fingerprints());
  report.counts = Object.fromEntries(["PASS", "FAIL", "BLOCKED"].map((status) => [status, report.sessions.filter((item) => item.status === status).length]));
  writeFileSync(join(out, "summary.json"), JSON.stringify(report, null, 2) + "\n");
  console.log(`${evidence.status} ${engine}/${profile}/${name}: ${evidence.checks.length} checks${evidence.error ? ` — ${evidence.error}` : ""}`);
}
console.log(`Evidence: ${out}`);
if (!report.sourceStable) console.error("Runtime source changed during the run; a fresh stable run is required.");
process.exitCode = report.sessions.some((item) => item.status !== "PASS") || !report.sourceStable ? 1 : 0;

async function boundedBrowser(type, exercise) {
  let server, browser, deadline, failure, cleanup;
  try {
    server = await type.launchServer({ headless: true, timeout: 15000 });
    browser = await type.connect(server.wsEndpoint(), { timeout: 5000 });
    await Promise.race([
      exercise(browser),
      new Promise((_, reject) => { deadline = setTimeout(() => reject(new Error("Browser exercise exceeded 45000ms")), 45000); }),
    ]);
  } catch (error) {
    failure = error;
  } finally {
    clearTimeout(deadline);
    await browser?.close().catch(() => {});
    await server?.close().catch(() => {});
    const process = server?.process();
    if (process && process.exitCode === null && process.signalCode === null) {
      await Promise.race([new Promise((resolve) => process.once("exit", resolve)), delay(2000)]);
    }
    if (process && process.exitCode === null && process.signalCode === null) {
      await server.kill().catch((error) => { failure ||= error; });
      failure ||= new Error("Browser required emergency cleanup after close");
    }
    cleanup = { browserProcessExited: Boolean(process && (process.exitCode !== null || process.signalCode !== null)) };
    if (!cleanup.browserProcessExited && server) failure ||= new Error("Browser process exit was not verified");
  }
  if (failure) { failure.browserSession = cleanup; throw failure; }
  return cleanup;
}

async function newContext(browser, engine, profile, evidence) {
  const mobile = profile === "mobile";
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    hasTouch: mobile, ...(engine === "firefox" ? {} : { isMobile: mobile }),
    locale: "en-US", reducedMotion: "reduce", serviceWorkers: "block", acceptDownloads: true,
    ...(testIp ? { extraHTTPHeaders: { "cf-connecting-ip": testIp } } : {}),
  });
  context.setDefaultTimeout(5000);
  context.setDefaultNavigationTimeout(12000);
  await context.addInitScript(() => {
    window.__coreMetrics = { lcpMs: null, cls: null, supported: PerformanceObserver.supportedEntryTypes || [] };
    if (window.__coreMetrics.supported.includes("largest-contentful-paint")) {
      new PerformanceObserver((list) => { for (const entry of list.getEntries()) window.__coreMetrics.lcpMs = entry.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
    }
    if (window.__coreMetrics.supported.includes("layout-shift")) {
      window.__coreMetrics.cls = 0;
      let first = 0, previous = 0, sessionScore = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.hadRecentInput) continue;
          if (entry.startTime - previous > 1000 || entry.startTime - first > 5000) {
            first = entry.startTime;
            sessionScore = 0;
          }
          previous = entry.startTime;
          sessionScore += entry.value;
          window.__coreMetrics.cls = Math.max(window.__coreMetrics.cls, sessionScore);
        }
      }).observe({ type: "layout-shift", buffered: true });
    }
  });
  await context.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (!/^https?:$/.test(url.protocol)) return route.continue();
    if (url.origin !== target.origin) {
      evidence.suppressedExternalRequests++;
      return route.fulfill({ status: 200, contentType: "application/javascript", body: "" });
    }
    if (requestPolicy(target, request.url(), request.method()) === "block-write") {
      evidence.pageErrors.push(`Unexpected write blocked: ${request.method()} ${url.pathname}`);
      return route.fulfill({ status: 403, contentType: "application/json", body: '{"error":"E2E blocks this write"}' });
    }
    return route.continue();
  });
  context.on("page", (page) => {
    page.on("dialog", (dialog) => dialog.accept());
    page.on("pageerror", (error) => evidence.pageErrors.push(error.message));
    page.on("console", (message) => {
      // Playwright's WebKit screenshotter injects <style>body {}</style> to
      // synchronize animations. The site's CSP correctly rejects that driver
      // style. Preserve this exact, screenshot-scoped diagnostic separately;
      // never loosen the page CSP or suppress errors outside a capture.
      if (message.type() === "error" && engine === "webkit" && evidence.capturingScreenshot && message.text() === "Refused to apply a stylesheet because its hash, its nonce, or 'unsafe-inline' does not appear in the style-src directive of the Content Security Policy.") {
        evidence.screenshotDriverWarnings.push(message.text());
        return;
      }
      if (message.type() === "error" && !/Failed to load resource.*status of (403|404|413|415|503)/.test(message.text())) evidence.consoleErrors.push(message.text());
    });
  });
  return context;
}

function check(test, description) { test.evidence.checks.push(description); }
async function ready(test, path = "/tier-list-maker") {
  const response = await test.page.goto(target.origin + path, { waitUntil: "domcontentloaded" });
  assert.equal(response.status(), 200, `HTTP status for ${path.split("?")[0]}`);
  await test.page.waitForFunction(() => document.querySelector("[data-maker]")?.dataset.makerReady === "true");
}
async function activate(test, selector) {
  const locator = typeof selector === "string" ? test.page.locator(selector) : selector;
  await (test.profile === "mobile" ? locator.tap() : locator.click());
}
function item(test, name) { return test.page.getByRole("button", { name: `Select ${name}`, exact: true }); }
async function place(test, name, row) {
  await activate(test, item(test, name));
  await activate(test, test.page.locator("[data-row-label]").nth(row));
  assert.equal(await test.page.locator(".maker-row").nth(row).getByRole("button", { name: `Select ${name}`, exact: true }).count(), 1);
}
async function add(test, name) {
  await test.page.locator("[data-maker-new]").fill(name);
  await activate(test, "[data-maker-add] button");
}
async function capture(test, name) {
  const overflow = await test.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert(overflow <= 1, `Horizontal overflow is ${overflow}px`);
  await screenshot(test, name);
}
async function screenshot(test, name) {
  test.evidence.capturingScreenshot = true;
  try {
    await test.page.screenshot({ path: join(out, `${test.label}-${name}.png`), caret: "initial" });
  } finally { delete test.evidence.capturingScreenshot; }
}
async function downloadedPng(test, width, name) {
  await test.page.evaluate(() => {
    window.__pngDiagnostic = { clicks: 0, encodes: [] };
    document.querySelector('[data-maker-action="png"]').addEventListener("click", () => { window.__pngDiagnostic.clicks++; }, { once: true });
    const nativeToBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, ...args) {
      const encoding = { width: this.width, height: this.height, startedAt: performance.now(), finishedAt: null };
      window.__pngDiagnostic.encodes.push(encoding);
      return nativeToBlob.call(this, (blob) => {
        encoding.finishedAt = performance.now();
        encoding.bytes = blob?.size ?? null;
        callback(blob);
      }, ...args);
    };
  });
  let download;
  try {
    // Chromium's native PNG encoder can wait 1s + 5.7s before forcing an
    // unfinished idle encoding task. A 5s action deadline can expire before
    // that fallback. Give only the download its own bounded 12s budget; keep
    // real file, dimensions and transparency assertions below unchanged.
    // See chromium/src: canvas_async_blob_creator.cc, IdleTaskStartTimeoutEvent.
    [download] = await Promise.all([test.page.waitForEvent("download", { timeout: 12000 }), activate(test, '[data-maker-action="png"]')]);
  } catch (error) {
    const atDeadline = await test.page.evaluate(() => ({ ...window.__pngDiagnostic, status: document.querySelector("[data-maker-status]")?.textContent }));
    // Observe a pending native encoder after failure without converting the
    // failed download assertion into a pass.
    await test.page.waitForFunction(() => window.__pngDiagnostic.encodes.some((entry) => entry.finishedAt !== null), undefined, { timeout: 8000 }).catch(() => {});
    test.evidence.pngDiagnostic = { atDeadline, afterObservation: await test.page.evaluate(() => ({ ...window.__pngDiagnostic, status: document.querySelector("[data-maker-status]")?.textContent })) };
    console.error("PNG failure diagnostic:", JSON.stringify(test.evidence.pngDiagnostic));
    throw error;
  }
  test.evidence.pngEncodings = await test.page.evaluate(() => window.__pngDiagnostic.encodes.map((entry) => ({
    width: entry.width, height: entry.height, bytes: entry.bytes,
    durationMs: entry.finishedAt === null ? null : entry.finishedAt - entry.startedAt,
  })));
  const path = join(out, `${test.label}-${name}.png`);
  await download.saveAs(path);
  const bytes = readFileSync(path);
  assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(bytes.readUInt32BE(16), width);
  assert(bytes.readUInt32BE(20) > 100);
  check(test, `Real canvas download: valid ${width}px PNG (${bytes.readUInt32BE(20)}px tall)`);
  return bytes;
}
async function save(test) {
  const response = test.page.waitForResponse((response) => /\/api\/lists(?:\/[^/]+)?$/.test(new URL(response.url()).pathname) && ["POST", "PUT"].includes(response.request().method()));
  await activate(test, '[data-maker-action="save"]');
  const result = await response;
  assert.equal(result.status(), 200, "Save API must return 200");
  const payload = await result.json();
  assert(payload.id);
  await test.page.waitForFunction(() => document.querySelector("[data-maker-share-url]")?.value.includes("/t/"));
  const publicUrl = await test.page.locator("[data-maker-share-url]").inputValue();
  assert.equal(new URL(publicUrl).origin, target.origin);
  assert.equal(new URL(publicUrl).search, "", "Public URL must not expose edit credentials");
  // This return stays in process memory; only public checks are written into
  // the evidence. Never serialize the capability in a report or screenshot.
  return { id: payload.id, publicUrl, method: result.request().method(), capability: payload.editToken };
}

async function editor(test) {
  await ready(test);
  const { page } = test;
  const originalItems = await page.locator("[data-maker] [data-item]").count();
  await add(test, "   ");
  assert.equal(await page.locator("[data-maker] [data-item]").count(), originalItems);
  await add(test, "QA item 中文");
  await add(test, "qa item 中文");
  assert.equal(await page.locator("[data-maker] [data-item]").count(), originalItems + 1);
  assert.match(await page.locator("[data-maker-status]").textContent(), /already on the board/);
  if (test.profile === "desktop") {
    await page.evaluate(() => {
      window.__e2eDragCounts = {};
      for (const type of ["dragstart", "dragover", "drop", "dragend"]) document.addEventListener(type, () => { window.__e2eDragCounts[type] = (window.__e2eDragCounts[type] || 0) + 1; }, true);
    });
    await item(test, "QA item 中文").scrollIntoViewIfNeeded();
    // Keep source and destination visible throughout a real pointer gesture.
    // WebKit must cross the native drag threshold before a target is reached.
    await item(test, "QA item 中文").dragTo(page.locator("[data-row-items]").last(), { steps: 12 });
    test.evidence.dragEvents = await page.evaluate(() => window.__e2eDragCounts);
    assert.equal(await page.locator(".maker-row").last().getByRole("button", { name: "Select QA item 中文", exact: true }).count(), 1);
    check(test, "Desktop pointer drag-and-drop moves the actual item");
  } else {
    await place(test, "QA item 中文", 0);
    check(test, "Touch tap-to-place moves the actual item");
  }
  await place(test, "QA item 中文", 1);
  await item(test, "Sushi").focus();
  await page.keyboard.press("Enter");
  await page.locator("[data-row-label]").nth(2).focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator(".maker-row").nth(2).getByRole("button", { name: "Select Sushi", exact: true }).count(), 1);
  check(test, "Keyboard Enter selects and places an item");
  await activate(test, page.locator("[data-row-settings]").first());
  await page.locator("[data-tier-name]").fill("Top picks");
  await page.locator('[data-tier-dialog] input[value="c"]').check();
  await activate(test, "[data-tier-save]");
  assert.equal((await page.locator("[data-row-label]").first().textContent()).trim(), "Top picks");
  assert(await page.locator("[data-row-label]").first().evaluate((element) => element.classList.contains("t-c")));
  await activate(test, '[data-maker-action="add-tier"]');
  assert.equal(await page.locator(".maker-row").count(), 7);
  await activate(test, page.locator('.maker-row [data-row-action="up"]').last());
  assert.match(await page.locator("[data-row-label]").nth(5).textContent(), /Tier 7/);
  await activate(test, page.locator("[data-row-delete]").nth(5));
  assert.equal(await page.locator(".maker-row").count(), 6);
  check(test, "Tier name, color, add, reorder and delete work");
  await activate(test, item(test, "QA item 中文"));
  await activate(test, "[data-maker-remove]");
  assert.equal(await item(test, "QA item 中文").count(), 0);
  await delay(350); // Wait until the edit draft has actually reached storage.
  await activate(test, '[data-maker-action="undo"]');
  assert.equal(await item(test, "QA item 中文").count(), 1);
  await delay(350);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelector("[data-maker]")?.dataset.makerReady === "true");
  assert.equal(await item(test, "QA item 中文").count(), 1, "Undo must survive a page refresh");
  check(test, "Item removal and undo persist across refresh");
  await activate(test, '[data-maker-action="reset"]');
  assert.equal(await page.locator("[data-maker] [data-item]").count(), originalItems);
  await delay(350);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelector("[data-maker]")?.dataset.makerReady === "true");
  assert.equal(await page.locator("[data-maker] [data-item]").count(), originalItems, "Reset must survive refresh");
  check(test, "Reset restores the starter board and survives refresh");
  await capture(test, "editor");
}

async function persistence(test) {
  await ready(test);
  const { page, context } = test;
  let title = "QA </script><img src=x onerror=window.__xss=1>";
  const hostileItem = "<img src=x onerror=window.__xss=2>";
  await page.locator("[data-maker-title]").fill(title);
  await add(test, hostileItem);
  await place(test, hostileItem, 0);
  await page.setInputFiles("[data-maker-files]", { name: "reject.txt", mimeType: "text/plain", buffer: Buffer.from("not an image") });
  await page.waitForFunction(() => /under 5 MB/.test(document.querySelector("[data-maker-status]")?.textContent));
  await page.setInputFiles("[data-maker-files]", { name: "qa-image.png", mimeType: "image/png", buffer: readFileSync("public/apple-touch-icon.png") });
  await item(test, "qa-image").waitFor();
  await place(test, "qa-image", 1);
  await page.waitForFunction(() => {
    const image = document.querySelector('[data-item="qa-image"] img');
    return image?.complete && image.naturalWidth > 0;
  });
  const first = await save(test);
  assert.equal(first.method, "POST");
  check(test, "Invalid file rejected; real PNG uploaded to local R2, ranked and saved anonymously");
  const saved = await context.request.get(`${target.origin}/api/lists/${first.id}`);
  const source = await saved.json();
  assert.equal(source.title, title);
  assert.equal("editToken" in source || "edit_hash" in source, false);
  const rejected = await context.request.put(`${target.origin}/api/lists/${first.id}`, { headers: { origin: target.origin }, data: { title: "Unauthorized replacement", data: source.data } });
  assert.equal(rejected.status(), 403);
  const bogus = await context.request.put(`${target.origin}/api/lists/${first.id}`, { headers: { origin: target.origin, "x-edit-token": "invalid-e2e-token" }, data: { title: "Unauthorized replacement", data: source.data } });
  assert.equal(bogus.status(), 403);
  check(test, "Anonymous GET exposes no edit credentials; missing and invalid token updates return 403");
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelector("[data-maker]")?.dataset.makerReady === "true");
  assert.equal(await page.locator("[data-maker-title]").inputValue(), title, "Saved anonymous board must recover after refresh");
  assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/, "Edit URLs must be noindex");
  await page.locator("[data-maker-title]").fill(title + " draft");
  await delay(350);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelector("[data-maker]")?.dataset.makerReady === "true");
  assert.equal(await page.locator("[data-maker-title]").inputValue(), title + " draft", "Unsaved changes must survive refresh");
  await page.locator("[data-maker-title]").fill(title);
  check(test, "Unsaved edits recover after refresh before the next explicit save");
  await place(test, "Pizza", 2);
  const second = await save(test);
  assert.equal(second.method, "PUT", "Recovered board must update, not silently create a second board");
  assert.equal(second.id, first.id);
  check(test, "Anonymous refresh recovers the board and edit capability; next save updates the same ID");
  const current = await (await context.request.get(`${target.origin}/api/lists/${first.id}`)).json();
  assert.equal(typeof first.capability, "string", "Anonymous create must return an editing capability");
  title += " refreshed";
  const remoteUpdate = await context.request.put(`${target.origin}/api/lists/${first.id}`, { headers: { origin: target.origin, "x-edit-token": first.capability }, data: { title, data: current.data } });
  assert.equal(remoteUpdate.status(), 200);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelector("[data-maker]")?.dataset.makerReady === "true");
  assert.equal(await page.locator("[data-maker-title]").inputValue(), title, "A clean saved tab must load the newer server edit, not a stale saved draft");
  check(test, "A second client updates using the in-memory edit capability; refresh loads the newer server title");
  let releaseDelivery, markServerReady;
  const deliveryGate = new Promise((resolve) => { releaseDelivery = resolve; });
  const serverReady = new Promise((resolve) => { markServerReady = resolve; });
  const listRoute = (url) => url.origin === target.origin && url.pathname === `/api/lists/${first.id}`;
  await page.route(listRoute, async (route) => {
    if (route.request().method() !== "PUT") return route.continue();
    const response = await route.fetch(); // The real local Worker saves the request.
    markServerReady(response.status());
    await deliveryGate; // Delay delivery only; do not fabricate a successful save.
    return route.fulfill({ response });
  });
  test.evidence.fixtures.push("One real PUT response delayed after route.fetch to exercise editing while Save is in flight");
  try {
    await activate(test, '[data-maker-action="save"]');
    assert.equal(await serverReady, 200);
    await add(test, "Changed during save");
    await place(test, "Changed during save", 2);
    releaseDelivery();
    await page.waitForFunction(() => !document.querySelector('[data-maker-action="save"]')?.disabled);
  } finally {
    releaseDelivery();
    await page.unroute(listRoute);
  }
  await delay(350);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelector("[data-maker]")?.dataset.makerReady === "true");
  assert.equal(await page.locator(".maker-row").nth(2).getByRole("button", { name: "Select Changed during save", exact: true }).count(), 1, "Edits made while Save was in flight must recover after refresh");
  const inFlightSaved = await (await context.request.get(`${target.origin}/api/lists/${first.id}`)).json();
  assert.equal([...inFlightSaved.data.rows.flatMap((row) => row.items), ...inFlightSaved.data.pool].some((entry) => entry.name === "Changed during save"), false, "Newer edits must not be falsely treated as included in the older request");
  assert.equal((await save(test)).id, first.id);
  check(test, "Real in-flight save retains later edits as a draft through refresh; only the next explicit save publishes them");
  await activate(test, '[data-maker-action="share"]');
  await page.waitForFunction(() => /copied|Ctrl\/Cmd\+C/.test(document.querySelector("[data-maker-status]")?.textContent));
  assert.equal(await page.locator("[data-maker-share-url]").inputValue(), first.publicUrl);
  check(test, "Share offers the same public link through clipboard copy or its visible manual-copy fallback");
  await downloadedPng(test, 1400, "free-export");
  await page.goto(first.publicUrl, { waitUntil: "domcontentloaded" });
  assert.equal(await page.locator("h1").textContent(), title);
  assert.equal(await page.locator("[data-maker]").count(), 0);
  assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
  assert.equal(await page.locator('img[src="x"]').count(), 0);
  assert.equal(await page.evaluate(() => window.__xss), undefined);
  assert.equal(await page.locator('[data-item="qa-image"] img').count(), 1);
  await capture(test, "shared");
  await page.goto(`${target.origin}/embed/t/${first.id}`, { waitUntil: "domcontentloaded" });
  assert.equal(await page.locator("h1").textContent(), title);
  assert.equal(await page.locator("script, form, [data-maker]").count(), 0);
  assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
  assert.equal(await page.locator(`a[href="${first.publicUrl}"][rel="noopener"]`).count(), 1);
  await capture(test, "embed");
  check(test, "Share and embed are read-only/noindex, preserve the uploaded image and escape hostile text");
  await ready(test, `/tier-list-maker?remix=${first.id}`);
  assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/, "Remix URLs must be noindex");
  await page.locator("[data-maker-title]").fill("Independent remix");
  const remix = await save(test);
  assert.notEqual(remix.id, first.id);
  const original = await (await context.request.get(`${target.origin}/api/lists/${first.id}`)).json();
  assert.equal(original.title, title);
  check(test, "Remix creates a new ID and leaves the original unchanged");
  const stranger = await newContext(test.browser, test.engine, test.profile, test.evidence);
  try {
    const strangerPage = await stranger.newPage();
    const strangerTest = { ...test, context: stranger, page: strangerPage };
    await ready(strangerTest, `/tier-list-maker?edit=${first.id}`);
    await activate(strangerTest, '[data-maker-action="save"]');
    await strangerPage.waitForFunction(() => /not allowed to edit/.test(document.querySelector("[data-maker-status]")?.textContent));
    assert.equal(await strangerPage.locator('[data-maker-action="save"]').isEnabled(), true);
    assert.equal((await (await context.request.get(`${target.origin}/api/lists/${first.id}`)).json()).title, title);
    check(test, "A fresh browser without the edit capability sees a clear denial and cannot change the original");
  } finally { await stranger.close(); }
}

async function failureStates(test) {
  await ready(test);
  const { page, context } = test;
  await page.route("**/api/lists", (route) => route.fulfill({ status: 503, contentType: "application/json", body: '{"error":"Temporary test outage"}' }));
  test.evidence.fixtures.push("Only save failure response mocked: POST /api/lists → HTTP 503");
  await activate(test, '[data-maker-action="save"]');
  await page.waitForFunction(() => document.querySelector("[data-maker-status]")?.textContent.includes("Temporary test outage"));
  assert.equal(await page.locator('[data-maker-action="save"]').isEnabled(), true);
  assert.equal(await page.locator("[data-maker-share-url]").inputValue(), "");
  await page.unroute("**/api/lists");
  check(test, "Failed save displays its error and re-enables Save without issuing a share URL");
  const wrongType = await context.request.post(`${target.origin}/api/uploads`, { headers: { origin: target.origin, "content-type": "image/png" }, data: Buffer.from("not a PNG") });
  assert.equal(wrongType.status(), 415);
  const oversize = await context.request.post(`${target.origin}/api/uploads`, { headers: { origin: target.origin, "content-type": "image/png" }, data: Buffer.alloc(5 * 1024 * 1024 + 1) });
  assert.equal(oversize.status(), 413);
  check(test, "Upload API rejects spoofed MIME bytes (415) and >5MB payload (413)");
  const crossOrigin = await context.request.post(`${target.origin}/api/lists`, { headers: { origin: "https://other.invalid" }, data: { title: "Rejected cross-origin fixture", data: { rows: [], pool: [] } } });
  assert.equal(crossOrigin.status(), 403);
  check(test, "Cross-origin list creation returns 403 before validation or storage");
  await place(test, "Pizza", 0);
  await activate(test, page.locator("[data-row-delete]").first());
  assert.equal(await item(test, "Pizza").count(), 1, "Deleting a populated tier must retain its item in the pool");
  assert.equal(await page.locator("[data-maker-pool]").getByRole("button", { name: "Select Pizza", exact: true }).count(), 1);
  check(test, "Deleting a populated tier preserves its items in the unranked tray");
  await capture(test, "errors");
}

async function focusedPages(test) {
  test.evidence.performance = [];
  for (const path of ["/", "/tier-list/pokebonk", "/tier-list/bfdi", "/tier-list/z-universe-energy-burst", "/tier-list/aba"]) {
    const response = await test.page.goto(target.origin + path, { waitUntil: "load" });
    assert.equal(response.status(), 200, `${path} status`);
    assert.equal(await test.page.locator("h1").count(), 1, `${path} H1`);
    await delay(120);
    const measurements = await test.page.evaluate(() => ({
      ...window.__coreMetrics,
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth,
      navigationDurationMs: performance.getEntriesByType("navigation")[0]?.duration ?? null,
    }));
    assert(measurements.documentWidth - measurements.viewportWidth <= 1, `${path} horizontal overflow`);
    test.evidence.performance.push({ path, ...measurements, environment: "Local unthrottled lab; ads/analytics suppressed" });
    check(test, `HTTP 200, one H1 and no horizontal overflow: ${path}`);
    if (path === "/") {
      const featured = test.page.getByRole("navigation", { name: "Featured topics" });
      const focusSlugs = ["pokebonk", "bfdi-characters", "z-universe-energy-burst", "aba", "anime-dimensions"];
      assert.equal(await featured.locator("a").count(), focusSlugs.length);
      for (const slug of focusSlugs) {
        assert.equal(await featured.locator(`a[href="/tier-list/${slug}"]`).count(), 1);
      }
      check(test, `Homepage exposes all ${focusSlugs.length} focus topics as direct navigation links`);
    }
    if (path === "/tier-list/pokebonk") {
      await screenshot(test, "pokebonk");
    }
  }
  await test.page.goto(target.origin + "/tier-lists", { waitUntil: "domcontentloaded" });
  for (const [alias, slug] of [["Poke Bonk", "pokebonk"], ["BFDI", "bfdi-characters"], ["Anime Battle Arena", "aba"]]) {
    await test.page.locator("#board-search").fill(alias);
    await Promise.all([
      test.page.waitForNavigation({ waitUntil: "domcontentloaded" }),
      activate(test, test.page.getByRole("button", { name: "Search boards", exact: true })),
    ]);
    assert.equal(await test.page.locator(`a[data-track="card:${slug}"]`).count(), 1, `${alias} must find its canonical board`);
    assert.match(await test.page.locator('meta[name="robots"]').getAttribute("content"), /noindex/, "Search result URLs must be noindex");
    assert.equal(await test.page.locator('link[rel="canonical"]').getAttribute("href"), target.origin + "/tier-lists");
    await capture(test, `search-${slug}`);
    check(test, `Actual search form finds ${slug} from ${alias}; search parameters are noindex and canonicalize to the directory`);
  }
  await test.page.locator("#board-search").fill("core-e2e-no-such-topic-1109");
  await Promise.all([
    test.page.waitForNavigation({ waitUntil: "domcontentloaded" }),
    activate(test, test.page.getByRole("button", { name: "Search boards", exact: true })),
  ]);
  assert.match(await test.page.locator(".empty").textContent(), /No matching boards/);
  assert.equal(await test.page.locator('.empty a[href="/tier-list-maker"]').count(), 1);
  check(test, "Empty search offers a clear message and a working maker path");
}

async function proRenderFixture(test) {
  await test.context.route("**/api/entitlement", (route) => route.fulfill({ status: 200, contentType: "application/json", body: '{"pro":true}' }));
  test.evidence.fixtures.push("GET /api/entitlement → {pro:true}; renderer proof ONLY, not payment/entitlement proof");
  await ready(test);
  await test.page.locator("[data-maker-transparent]").check();
  await place(test, "Pizza", 0);
  const bytes = await downloadedPng(test, 3850, "pro-renderer");
  const alpha = await test.page.evaluate(async (base64) => {
    const image = new Image();
    image.src = "data:image/png;base64," + base64;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width; canvas.height = image.height;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    return context.getImageData(0, 0, 1, 1).data[3];
  }, bytes.toString("base64"));
  assert.equal(alpha, 0);
  check(test, "Paid renderer fixture draws a transparent 3850px PNG; billing entitlement not claimed");
}
