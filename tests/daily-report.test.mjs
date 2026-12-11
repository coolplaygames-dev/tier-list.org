import assert from "node:assert/strict";
import test from "node:test";

import { buildDailyReport, sendDailyReport } from "../src/notify/daily-report.js";
import worker from "../src/worker.js";

const site = {
  name: "Tier List",
  origin: "https://tier-list.org",
  host: "tier-list.org",
  adminEmails: ["charlie0simmon@gmail.com"],
};

const base = {
  newKeywordsTotal: 19,
  newPagesTotal: 3,
  approvedCount: 337,
  pendingCount: 4,
  indexablePages: 297,
  lastRun: { ran_at: "2026-11-06T06:31:00.000Z", source: "google-trends" },
  ageHours: 2,
  stale: false,
  topNewKeywords: [
    { slug: "battle-cats", term: "battle cats tier list", score: 70 },
    { slug: "epic-seven", term: "tier list epic seven", score: 64 },
  ],
  newPages: [{ slug: "wow-forever", display_name: "WoW Forever" }],
};

test("报头两个数字就是新增关键词与新增页面", () => {
  const { subject, text } = buildDailyReport(site, base);
  assert.match(subject, /新增 19 个关键词/);
  assert.match(subject, /3 个页面/);
  assert.match(text, /新增关键词：19/);
  assert.match(text, /新增页面：3/);
});

test("采集停摆时明确说明 0 是抓取失败而不是没有新词", () => {
  const { text } = buildDailyReport(site, { ...base, stale: true, newKeywordsTotal: 0 });
  assert.match(text, /采集已停摆/);
  assert.match(text, /不是因为没有新词/);
});

test("关键词与页面清单出现在正文里", () => {
  const { text } = buildDailyReport(site, base);
  assert.match(text, /battle cats tier list/);
  assert.match(text, /https:\/\/tier-list\.org\/tier-list\/wow-forever/);
});

test("没有管理员邮箱时不尝试发送", async () => {
  let called = false;
  const result = await sendDailyReport({}, { ...site, adminEmails: [] }, base, async () => {
    called = true;
  });
  assert.equal(result.status, "skipped");
  assert.equal(called, false);
});

test("发送失败不抛出，返回失败状态让 cron 继续", async () => {
  const result = await sendDailyReport({}, site, base, async () => {
    throw new Error("boom");
  });
  assert.equal(result.status, "failed");
  assert.match(result.error, /boom/);
});

test("发送成功回传 provider", async () => {
  let seen = null;
  const result = await sendDailyReport({}, site, base, async (env, s, message) => {
    seen = message;
    return { provider: "cloudflare", id: "abc" };
  });
  assert.equal(result.status, "sent");
  assert.equal(seen.to, "charlie0simmon@gmail.com");
  assert.match(seen.subject, /Tier List 日报/);
});

test("HTML 转义尖括号，避免关键词把标签注进邮件", () => {
  const { html } = buildDailyReport(site, {
    ...base,
    topNewKeywords: [{ slug: "x", term: "<script>alert(1)</script>", score: 1 }],
  });
  assert.ok(!html.includes("<script>alert(1)</script>"));
  assert.match(html, /&lt;script&gt;/);
});

const detailed = {
  ...base,
  funnel: { total: 421, added1d: 5, added7d: 59, approved: 344, pending: 1, publishable: 249, thin: 95 },
  pipeline: {
    day: { attempts: 5, published: 0, rate: 0 },
    week: { attempts: 82, published: 4, rate: 4 / 82 },
    allTime: { attempts: 82, published: 4, rate: 4 / 82 },
    reasons: [
      { reason: "no-source", count: 47 },
      { reason: "named-0", count: 13 },
      { reason: "named-3", count: 2 },
    ],
  },
  collection: { runs: 9, okRuns: 9, windows: 9, observations: 253 },
  engagement: { users: 0, lists: 0, votes: 0, orders: 0, ordersPaid: 0, feedback: 0, quotes: 0 },
};

test("自动生成页成功率单列一行，近 7 天与累计也给出来", () => {
  const { text } = buildDailyReport(site, detailed);
  assert.match(text, /自动生成页成功率：0%（成功 0 \/ 尝试 5，近 24 小时）/);
  assert.match(text, /近 7 天：成功 4 \/ 尝试 82，成功率 4\.9%/);
  assert.match(text, /累计：成功 4 \/ 尝试 82，成功率 4\.9%/);
});

test("关键词漏斗把「已批准但名单不足」单独列出来", () => {
  const { text } = buildDailyReport(site, detailed);
  assert.match(text, /关键词总数：421/);
  assert.match(text, /可发布（名单 ≥10）：249/);
  assert.match(text, /批准但名单不足：95/);
});

test("跳过原因翻成中文，named-N 带上具体数量", () => {
  const { text } = buildDailyReport(site, detailed);
  assert.match(text, /找不到源页面 47/);
  assert.match(text, /模型没提取到名字 13/);
  assert.match(text, /模型只提到 3 个名字 2/);
});

test("采集健康与用户行为都进正文", () => {
  const { text } = buildDailyReport(site, detailed);
  assert.match(text, /9 轮运行 · 成功 9 · 覆盖 9 个窗口 · 观测 253 条/);
  assert.match(text, /新增注册：0/);
  assert.match(text, /累计已支付订单：0/);
});

test("没有任何尝试时成功率写成破折号而不是 NaN", () => {
  const { text } = buildDailyReport(site, {
    ...base,
    pipeline: {
      day: { attempts: 0, published: 0, rate: null },
      week: { attempts: 0, published: 0, rate: null },
      allTime: { attempts: 0, published: 0, rate: null },
      reasons: [],
    },
  });
  assert.match(text, /自动生成页成功率：—/);
  assert.ok(!text.includes("NaN"));
});

test("旧数据结构（没有新增字段）仍能生成完整日报", () => {
  const { subject, text } = buildDailyReport(site, base);
  assert.match(subject, /Tier List 日报/);
  assert.match(text, /可索引页面总数：297/);
  assert.ok(!text.includes("undefined"));
});

test("scheduled cron 默认不发送每日日报邮件，避免持续打扰（2026-11-27 关闭）", async () => {
  let emailSent = false;
  const waited = [];
  const fakeDb = {
    prepare() {
      const result = {
        async first() { return null; },
        async all() { return { results: [] }; },
        async run() { return { meta: { changes: 0 } }; },
      };
      return { bind() { return result; }, ...result };
    },
  };
  await worker.scheduled(
    { cron: "0 23 * * *" },
    {
      SITE_ORIGIN: "https://tier-list.org",
      APP_NAME: "Tier List",
      ADMIN_EMAILS: "charlie0simmon@gmail.com",
      MAIL_FROM: "noreply@tier-list.org",
      EMAIL_PROVIDER: "cloudflare",
      EMAIL: {
        async send() {
          emailSent = true;
        },
      },
      DB: fakeDb,
    },
    { waitUntil(promise) { waited.push(promise); } },
  );
  await Promise.all(waited);
  assert.equal(emailSent, false, "scheduled cron must not send daily report email when DAILY_REPORT_EMAIL_ENABLED is unset");
});
