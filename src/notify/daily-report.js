// Daily build report, sent as plain email to the admin list.
//
// This is separate from the Feishu decision card on purpose: that card asks a
// human to approve pages, and mixing a status report into it is how the one
// actionable item gets buried. This report answers three questions — what came
// in, what went live, and how well the automated page generator is doing.

const SHANGHAI = "Asia/Shanghai";
const SECTION = "■ ";

const REASON_LABELS = {
  "no-source": "找不到源页面",
  "short-extract": "源页面正文太短",
  "broad-term": "词太泛，没有具体主体",
  "not-a-roster": "源页面不是名单",
  "not-a-work": "不是作品",
  "wikipedia-unavailable": "维基暂时不可用",
};

export function buildDailyReport(site, payload) {
  const {
    newKeywordsTotal = 0,
    newPagesTotal = 0,
    approvedCount = 0,
    pendingCount = 0,
    indexablePages = 0,
    lastRun = null,
    ageHours = null,
    stale = false,
    topNewKeywords = [],
    newPages = [],
    funnel = null,
    pipeline = null,
    collection = null,
    engagement = null,
  } = payload;

  const day = new Date().toLocaleDateString("en-CA", { timeZone: SHANGHAI });
  const subject = `${site.name} 日报 ${day} — 新增 ${newKeywordsTotal} 个关键词 / ${newPagesTotal} 个页面`;

  const lines = [
    `${site.name} · ${site.origin}`,
    `统计日：${day}（Asia/Shanghai，过去 24 小时）`,
    "",
    `新增关键词：${newKeywordsTotal}`,
    `新增页面：${newPagesTotal}`,
  ];

  if (pipeline?.day) {
    const today = pipeline.day;
    lines.push(`自动生成页成功率：${percent(today.rate)}（成功 ${today.published} / 尝试 ${today.attempts}，近 24 小时）`);
  }

  if (stale) {
    lines.push(
      "",
      "⚠️ 采集已停摆：超过 10 小时没有成功运行。今天的新增关键词可能为 0 是因为抓取失败，不是因为没有新词。",
    );
  }

  if (funnel) {
    lines.push(
      "",
      `${SECTION}关键词漏斗`,
      `  关键词总数：${funnel.total}　　今日新增：${funnel.added1d}　　近 7 天新增：${funnel.added7d}`,
      `  已批准：${funnel.approved}　　待审批：${funnel.pending}`,
      `  可发布（名单 ≥10）：${funnel.publishable}　　批准但名单不足：${funnel.thin}`,
      `  可索引页面总数：${indexablePages}`,
    );
  } else {
    lines.push("", `可索引页面总数：${indexablePages}`, `已批准：${approvedCount}`, `待审批：${pendingCount}`);
  }

  if (pipeline) {
    lines.push(
      "",
      `${SECTION}自动生成页`,
      `  近 24 小时：${windowText(pipeline.day)}`,
      `  近 7 天：${windowText(pipeline.week)}`,
      `  累计：${windowText(pipeline.allTime)}`,
    );
    if (pipeline.reasons?.length) {
      const reasons = pipeline.reasons.map((entry) => `${reasonLabel(entry.reason)} ${entry.count}`).join(" · ");
      lines.push(`  失败原因（近 7 天）：${reasons}`);
    }
  }

  if (collection) {
    lines.push(
      "",
      `${SECTION}关键词采集`,
      `  近 24 小时：${collection.runs} 轮运行 · 成功 ${collection.okRuns} · 覆盖 ${collection.windows} 个窗口 · 观测 ${collection.observations} 条`,
    );
  }

  if (lastRun?.ran_at) {
    const ago = ageHours == null ? "" : `（${ageHours} 小时前）`;
    lines.push(`  最近一次成功：${formatShanghai(lastRun.ran_at)}${ago}`, `  来源：${lastRun.source || "trends"}`);
  } else {
    lines.push(`  最近一次成功：没有成功记录`);
  }

  if (engagement) {
    lines.push(
      "",
      `${SECTION}用户与交易`,
      `  新增注册：${engagement.users ?? 0}　　新建榜单：${engagement.lists ?? 0}　　投票：${engagement.votes ?? 0}`,
      `  新订单：${engagement.orders ?? 0}　　累计已支付订单：${engagement.ordersPaid ?? 0}`,
      `  反馈：${engagement.feedback ?? 0}　　报价请求：${engagement.quotes ?? 0}`,
    );
  }

  if (topNewKeywords.length) {
    lines.push("", `${SECTION}今天进榜的关键词（按热度）`);
    for (const item of topNewKeywords.slice(0, 12)) {
      const score = item.score ? ` · 热度 ${item.score}` : "";
      lines.push(`  · ${item.term || item.slug}${score}`);
    }
  }

  if (newPages.length) {
    lines.push("", `${SECTION}今天上线的页面`);
    for (const page of newPages.slice(0, 12)) {
      lines.push(`  · ${site.origin}/tier-list/${page.slug} — ${page.display_name || page.slug}`);
    }
  }

  lines.push("", `后台：${site.origin}/admin`);

  return { subject, text: lines.join("\n"), html: renderHtml(site, lines) };
}

function percent(rate) {
  if (rate == null || !Number.isFinite(rate)) return "—";
  const value = rate * 100;
  if (value === 0) return "0%";
  return `${value >= 10 ? Math.round(value) : value.toFixed(1)}%`;
}

function windowText(entry) {
  if (!entry) return "没有记录";
  return `成功 ${entry.published} / 尝试 ${entry.attempts}，成功率 ${percent(entry.rate)}`;
}

function reasonLabel(reason) {
  if (REASON_LABELS[reason]) return REASON_LABELS[reason];
  const named = /^named-(\d+)$/.exec(reason || "");
  if (named) {
    return Number(named[1]) === 0 ? "模型没提取到名字" : `模型只提到 ${named[1]} 个名字`;
  }
  const model = /^model-(.+)$/.exec(reason || "");
  if (model) return `模型异常 ${model[1]}`;
  return reason || "未知";
}

export async function sendDailyReport(env, site, payload, send) {
  const recipients = site.adminEmails || [];
  if (!recipients.length) {
    return { status: "skipped", reason: "no admin email configured" };
  }
  const { subject, text, html } = buildDailyReport(site, payload);
  try {
    const result = await send(env, site, { to: recipients.join(","), subject, text, html });
    return { status: "sent", provider: result?.provider || null, id: result?.id || null };
  } catch (error) {
    console.error(`daily_report_email_failed: ${error?.message || error}`);
    return { status: "failed", error: error?.message || String(error) };
  }
}

function renderHtml(site, lines) {
  const body = lines
    .map((line) => {
      if (!line) return '<div style="height:10px"></div>';
      const safe = escape(line);
      if (line.startsWith("⚠️")) {
        return `<p style="margin:0 0 10px;padding:10px 12px;background:#3a1d1d;border-left:3px solid #f2695a;color:#ffd9d4;font-size:14px;line-height:1.5">${safe}</p>`;
      }
      if (line.startsWith("  · ")) {
        return `<p style="margin:0 0 4px 14px;color:#c7cdd8;font-size:13px;line-height:1.5">${safe}</p>`;
      }
      if (line.startsWith(SECTION)) {
        return `<p style="margin:0 0 8px;color:#c8f751;font-size:13px;font-weight:600;letter-spacing:.04em">${safe}</p>`;
      }
      if (/^(新增关键词|新增页面|自动生成页成功率)：/.test(line)) {
        return `<p style="margin:0 0 6px;color:#f2f4f8;font-size:17px;font-weight:600">${safe}</p>`;
      }
      if (/^[^：]{2,14}：/.test(line) && !line.includes("//")) {
        return `<p style="margin:0 0 6px;color:#9aa3b2;font-size:14px">${safe}</p>`;
      }
      return `<p style="margin:0 0 6px;color:#f2f4f8;font-size:14px;line-height:1.55">${safe}</p>`;
    })
    .join("");

  return `<!doctype html><html><body style="margin:0;background:#0a0b0f;color:#f2f4f8;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif">
  <div style="max-width:560px;margin:0 auto;padding:36px 22px">
    <p style="margin:0 0 6px;color:#c8f751;font-size:12px;letter-spacing:.14em;text-transform:uppercase">${escape(site.name)}</p>
    <h1 style="margin:0 0 20px;font-size:24px;line-height:1.25">每日构建日报</h1>
    ${body}
    <p style="margin:26px 0 0;color:#6f7787;font-size:12px;line-height:1.6">自动发送，无需回复。完整数据在后台的运营面板。</p>
  </div></body></html>`;
}

function formatShanghai(iso) {
  return new Date(iso).toLocaleString("zh-CN", {
    timeZone: SHANGHAI,
    hour12: false,
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function escape(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
