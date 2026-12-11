#!/usr/bin/env node
// A2 evidence for T-PAY-02: what Stripe's own embedded checkout renders when the
// browser asks for Chinese. The site legitimately requests `en`; the question is
// whether the third-party iframe follows the stored order snapshot or the
// browser's Accept-Language. Only the live paid page can answer that, so this
// opens a real checkout session against production.
//
// It never submits the form: no card is entered, no payment intent is created,
// nothing is charged. The order it leaves behind expires on its own.
//
//   BASE_URL=https://tier-list.org node scripts/pay-locale-probe.mjs
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve } from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "/Users/project/1B/sites/2026/UnlimitedOCR.com/node_modules/playwright-core");

const base = process.env.BASE_URL || "https://tier-list.org";
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const out = resolve(process.env.PROBE_DIR || join("artifacts", "pay-locale", stamp));
mkdirSync(out, { recursive: true });

const EMAIL = process.env.PROBE_EMAIL || "checkout-probe-20261029@example.com";
// Any English string Stripe prints on every card-based session. If the iframe
// came up in Chinese none of these appear.
const ENGLISH_MARKERS = ["Contact information", "Payment method", "Pay", "Powered by"];
const CHINESE_MARKERS = ["联系信息", "支付方式", "付款"];

const report = { startedAt: new Date().toISOString(), base, browserLocale: "zh-CN", acceptLanguage: "zh-CN,zh;q=0.9", checks: {} };
let browser;

try {
  browser = await chromium.launch({ args: ["--disable-breakpad", "--disable-crash-reporter"] });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    locale: "zh-CN",
    timezoneId: "Asia/Shanghai",
    extraHTTPHeaders: { "accept-language": "zh-CN,zh;q=0.9" },
    serviceWorkers: "block",
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("pageerror", (error) => consoleErrors.push(String(error)));

  await page.goto(`${base}/pricing`, { waitUntil: "domcontentloaded", timeout: 60000 });
  report.checks.documentLang = await page.evaluate(() => document.documentElement.lang);
  report.checks.navigatorLanguage = await page.evaluate(() => navigator.language);

  await page.fill("[data-buy-email]", EMAIL);
  await page.click("[data-buy]");

  // The widget mounts its own frame and then Stripe nests one inside it.
  const stripeFrame = await waitForStripeFrame(page, 90000);
  const frameText = await stripeFrame.locator("body").innerText({ timeout: 30000 }).catch(() => "");
  report.checks.frameText = frameText.slice(0, 2000);
  report.checks.englishMarkers = ENGLISH_MARKERS.filter((marker) => frameText.includes(marker));
  report.checks.chineseMarkers = CHINESE_MARKERS.filter((marker) => frameText.includes(marker));
  report.checks.stripeRenderedLanguage = report.checks.englishMarkers.length >= 2 && report.checks.chineseMarkers.length === 0 ? "en" : "unclear";

  // The amount and the currency Stripe is actually asking for.
  report.checks.amountShown = (frameText.match(/[¥$€£]\s?[\d,.]+/) || []).slice(0, 4);
  report.checks.payButtonVisible = await stripeFrame.getByRole("button", { name: /^Pay$|^付款$/ }).first().isVisible().catch(() => false);

  const shot = join(out, "stripe-embedded-zhcn.png");
  await page.screenshot({ path: shot, fullPage: true });
  report.screenshot = {
    path: shot,
    bytes: readFileSync(shot).length,
    sha256: createHash("sha256").update(readFileSync(shot)).digest("hex"),
  };

  // The order the site just created, as the site itself reports it.
  report.checks.consoleErrors = consoleErrors;
  report.status = report.checks.stripeRenderedLanguage === "en" ? "pass" : "fail";
} catch (error) {
  report.status = "error";
  report.error = String(error?.message || error).slice(0, 1200);
} finally {
  await browser?.close().catch(() => {});
}

report.finishedAt = new Date().toISOString();
writeFileSync(join(out, "probe.json"), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ status: report.status, lang: report.checks.documentLang, stripe: report.checks.stripeRenderedLanguage, english: report.checks.englishMarkers, chinese: report.checks.chineseMarkers, amount: report.checks.amountShown, screenshot: report.screenshot?.sha256, error: report.error }, null, 2));
process.exitCode = report.status === "pass" ? 0 : 1;

async function waitForStripeFrame(page, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    for (const frame of page.frames()) {
      const url = frame.url();
      if (!/js\.stripe\.com|checkout\.stripe\.com/.test(url)) continue;
      const heading = await frame.locator("body").innerText({ timeout: 3000 }).catch(() => "");
      if (/Contact information|Payment method|联系信息|支付方式/.test(heading)) return frame;
    }
    await page.waitForTimeout(1000);
  }
  throw new Error("No Stripe iframe rendered within " + timeoutMs + "ms");
}
