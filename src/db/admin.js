
export async function loadAdminSummary(db, { now = new Date() } = {}) {
  const since = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const [
    keywordCounts, pending, approved, runs, events, eventsAllTime, users, lists, votes, newToday,
    needsData, needsDataPages, feedbackRows, feedbackCount, indexableCount,
    readyCount, accounts, orderCounts, recentOrders,
  ] = await db.batch([
      db.prepare("SELECT status, COUNT(*) AS n FROM keywords GROUP BY status"),
      db.prepare(
        `SELECT id, slug, term, display_name, category, trend_score, window,
                first_seen_at, last_seen_at,
                CASE WHEN json_valid(items_json) THEN json_array_length(items_json) ELSE 0 END AS item_count
           FROM keywords WHERE status = 'pending'
          ORDER BY trend_score DESC, last_seen_at DESC LIMIT 40`,
      ),
      db.prepare(
        `SELECT id, slug, display_name, category, trend_score, approved_at, reviewed_at, source, window,
                CASE WHEN json_valid(items_json) THEN json_array_length(items_json) ELSE 0 END AS item_count
           FROM keywords WHERE status = 'approved'
          ORDER BY COALESCE(approved_at, last_seen_at) DESC LIMIT 40`,
      ),
      db.prepare(
        "SELECT id, ran_at, window, source, fetched, inserted, updated, skipped, status, error FROM trend_runs ORDER BY id DESC LIMIT 10",
      ),
      db.prepare(
        "SELECT name, COUNT(*) AS n FROM events WHERE created_at >= ? GROUP BY name ORDER BY n DESC",
      ).bind(since),
      db.prepare("SELECT name, COUNT(*) AS n FROM events GROUP BY name ORDER BY n DESC"),
      db.prepare("SELECT COUNT(*) AS n FROM users"),
      db.prepare("SELECT COUNT(*) AS n FROM tier_lists"),
      db.prepare("SELECT COUNT(*) AS n FROM votes"),
      db.prepare(
        "SELECT COUNT(*) AS n FROM keywords WHERE first_seen_at >= ? AND source NOT IN ('editorial', 'trends-seed')",
      ).bind(since),
      db.prepare(
        `SELECT COUNT(*) AS n FROM keywords
          WHERE status = 'approved'
            AND source NOT IN ('editorial')
            AND (items_json IS NULL OR items_json = '' OR (json_valid(items_json) AND json_array_length(items_json) < 10))`,
      ),
      db.prepare(
        `SELECT id, slug, display_name, trend_score, window,
                CASE WHEN json_valid(items_json) THEN json_array_length(items_json) ELSE 0 END AS item_count
           FROM keywords
          WHERE status = 'approved'
            AND source NOT IN ('editorial')
            AND (items_json IS NULL OR items_json = '' OR (json_valid(items_json) AND json_array_length(items_json) < 10))
          ORDER BY trend_score DESC, last_seen_at DESC LIMIT 8`,
      ),
      db.prepare(
        "SELECT id, email, message, page, created_at, emailed_at FROM feedback ORDER BY id DESC LIMIT 10",
      ),
      db.prepare("SELECT COUNT(*) AS n FROM feedback"),
      db.prepare(
        `SELECT COUNT(*) AS n FROM keywords
          WHERE status = 'approved'
            AND (source = 'editorial' OR (json_valid(items_json) AND json_array_length(items_json) >= 10))`,
      ),
      db.prepare(
        `SELECT COUNT(*) AS n FROM keywords
          WHERE status = 'pending'
            AND json_valid(items_json) AND json_array_length(items_json) >= 10`,
      ),
      db.prepare(
        "SELECT email, created_at, last_login_at FROM users ORDER BY COALESCE(last_login_at, created_at) DESC LIMIT 20",
      ),
      db.prepare("SELECT status, COUNT(*) AS n FROM orders GROUP BY status"),
      db.prepare(
        "SELECT id, sku, status, email, amount_cents, currency, created_at, paid_at FROM orders ORDER BY created_at DESC LIMIT 8",
      ),
    ]);
  const kc = { pending: 0, approved: 0, rejected: 0, total: 0 };
  for (const row of keywordCounts.results || []) {
    kc[row.status] = Number(row.n);
    kc.total += Number(row.n);
  }
  return {
    keywordCounts: kc,
    pending: pending.results || [],
    approved: approved.results || [],
    runs: runs.results || [],
    events: (events.results || []).map((row) => ({ name: row.name, count: Number(row.n) })),
    eventsAllTime: (eventsAllTime.results || []).map((row) => ({ name: row.name, count: Number(row.n) })),
    users: Number(users.results?.[0]?.n || 0),
    lists: Number(lists.results?.[0]?.n || 0),
    votes: Number(votes.results?.[0]?.n || 0),
    newToday: Number(newToday.results?.[0]?.n || 0),
    needsData: Number(needsData.results?.[0]?.n || 0),
    needsDataPages: needsDataPages.results || [],
    feedback: feedbackRows.results || [],
    feedbackCount: Number(feedbackCount.results?.[0]?.n || 0),
    indexableCount: Number(indexableCount.results?.[0]?.n || 0),
    readyCount: Number(readyCount.results?.[0]?.n || 0),
    accounts: accounts.results || [],
    orderCounts: Object.fromEntries((orderCounts.results || []).map((row) => [row.status, Number(row.n)])),
    recentOrders: recentOrders.results || [],
  };
}

export async function digestPayload(db, { ingestPaused = false } = {}) {
  const summary = await loadAdminSummary(db);
  const latestRun = summary.runs[0] || null;
  const lastRun = summary.runs.find((run) => run.status === "ok") || null;
  const ageHours = lastRun
    ? (Date.now() - new Date(lastRun.ran_at).getTime()) / (60 * 60 * 1000)
    : Infinity;
  const stale = ingestPaused
    ? latestRun?.status === "error"
    : (!lastRun || ageHours > 10 || latestRun?.status === "error");
  return {
    pendingCount: summary.keywordCounts.pending,
    approvedCount: summary.keywordCounts.approved,
    totalPages: summary.indexableCount,
    topPending: summary.pending.slice(0, 8),
    newToday: summary.newToday,
    needsDataCount: summary.needsData,
    topNeedsData: summary.needsDataPages,
    newPages: summary.approved
      .filter((row) => row.approved_at && Date.now() - new Date(row.approved_at).getTime() <= 24 * 60 * 60 * 1000)
      .filter((row) => row.source === "editorial" || Number(row.item_count || 0) >= 10)
      .slice(0, 12),
    feedbackCount: summary.feedbackCount,
    lastRun,
    latestRun,
    stale,
    ingestPaused: Boolean(ingestPaused),
    ageHours: Number.isFinite(ageHours) ? Math.round(ageHours) : null,
  };
}

// The daily email report. Kept apart from digestPayload because it answers a
// different question: "what did yesterday add?" rather than "what needs a
// decision now?". Counts are exact; the lists are capped for the email body.
export async function dailyReportPayload(db, { now = new Date() } = {}) {
  const summary = await loadAdminSummary(db, { now });
  const since = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const since7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  // The page generator stamps skips as `roster-skip:YYYY-MM-DD:reason` in UTC,
  // so those windows are compared as text and the reason starts at character 24.
  const day1 = since.slice(0, 10);
  const day7 = since7.slice(0, 10);

  const [
    newKeywordsCount, newKeywordRows, newPagesCount, newPageRows,
    funnelRow, pipelineRow, reasonRows, runRow, observationRow, engagementRows,
  ] = await db.batch([
    db.prepare(
      `SELECT COUNT(*) AS n FROM keywords
        WHERE first_seen_at >= ? AND source NOT IN ('editorial', 'trends-seed')`,
    ).bind(since),
    db.prepare(
      `SELECT slug, term, display_name, trend_score FROM keywords
        WHERE first_seen_at >= ? AND source NOT IN ('editorial', 'trends-seed')
        ORDER BY trend_score DESC, first_seen_at DESC LIMIT 12`,
    ).bind(since),
    db.prepare(
      `SELECT COUNT(*) AS n FROM keywords
        WHERE status = 'approved' AND approved_at >= ?
          AND (source = 'editorial'
               OR (json_valid(items_json) AND json_array_length(items_json) >= 10))`,
    ).bind(since),
    db.prepare(
      `SELECT slug, display_name FROM keywords
        WHERE status = 'approved' AND approved_at >= ?
          AND (source = 'editorial'
               OR (json_valid(items_json) AND json_array_length(items_json) >= 10))
        ORDER BY approved_at DESC LIMIT 12`,
    ).bind(since),
    // Keyword funnel: how many terms exist, how many arrived, and how many can
    // actually be published. The gap between approved and publishable is the
    // backlog of boards with fewer than ten names, which is invisible otherwise.
    db.prepare(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN first_seen_at >= ? THEN 1 ELSE 0 END) AS added1,
              SUM(CASE WHEN first_seen_at >= ? THEN 1 ELSE 0 END) AS added7,
              SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
              SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
              SUM(CASE WHEN status = 'approved'
                        AND (source = 'editorial'
                             OR (json_valid(items_json) AND json_array_length(items_json) >= 10))
                       THEN 1 ELSE 0 END) AS publishable
         FROM keywords`,
    ).bind(since, since7),
    // Automated page pipeline. A term carries either a citation note (published)
    // or the reason of its most recent failed attempt, so the two sums are the
    // denominator and numerator of the generator's success rate.
    db.prepare(
      `SELECT SUM(CASE WHEN source IN ('cited-extract', 'human-reviewed-extract') AND approved_at >= ? THEN 1 ELSE 0 END) AS published1,
              SUM(CASE WHEN source IN ('cited-extract', 'human-reviewed-extract') AND approved_at >= ? THEN 1 ELSE 0 END) AS published7,
              SUM(CASE WHEN source IN ('cited-extract', 'human-reviewed-extract') THEN 1 ELSE 0 END) AS publishedAll,
              SUM(CASE WHEN note LIKE 'roster-skip:%' AND substr(note, 13, 10) >= ? THEN 1 ELSE 0 END) AS skipped1,
              SUM(CASE WHEN note LIKE 'roster-skip:%' AND substr(note, 13, 10) >= ? THEN 1 ELSE 0 END) AS skipped7,
              SUM(CASE WHEN note LIKE 'roster-skip:%' THEN 1 ELSE 0 END) AS skippedAll
         FROM keywords`,
    ).bind(since, since7, day1, day7),
    db.prepare(
      `SELECT substr(note, 24) AS reason, COUNT(*) AS n FROM keywords
        WHERE note LIKE 'roster-skip:%' AND substr(note, 13, 10) >= ?
        GROUP BY reason ORDER BY n DESC LIMIT 10`,
    ).bind(day7),
    db.prepare(
      `SELECT COUNT(*) AS runs,
              SUM(CASE WHEN status = 'ok' THEN 1 ELSE 0 END) AS okRuns,
              COUNT(DISTINCT CASE WHEN status = 'ok' THEN "window" END) AS windows
         FROM trend_runs WHERE ran_at >= ?`,
    ).bind(since),
    db.prepare("SELECT COUNT(*) AS n FROM trend_observations WHERE observed_at >= ?").bind(since),
    // D1 rejects compound SELECTs with more than a handful of terms, so these
    // six counters live as scalar subqueries of one row instead of a UNION chain.
    db.prepare(
      `SELECT (SELECT COUNT(*) FROM users WHERE created_at >= ?) AS users,
              (SELECT COUNT(*) FROM tier_lists WHERE created_at >= ?) AS lists,
              (SELECT COUNT(*) FROM votes WHERE created_at >= ?) AS votes,
              (SELECT COUNT(*) FROM orders WHERE created_at >= ?) AS orders,
              (SELECT COUNT(*) FROM feedback WHERE created_at >= ?) AS feedback,
              (SELECT COUNT(*) FROM quote_requests WHERE created_at >= ?) AS quotes,
              (SELECT COUNT(*) FROM orders WHERE status = 'paid') AS ordersPaid`,
    ).bind(since, since, since, since, since, since),
  ]);

  const lastRun = summary.runs.find((run) => run.status === "ok") || null;
  const latestRun = summary.runs[0] || null;
  const ageHours = lastRun
    ? (now.getTime() - new Date(lastRun.ran_at).getTime()) / (60 * 60 * 1000)
    : Infinity;

  const count = (value) => Number(value || 0);
  const funnel = funnelRow.results?.[0] || {};
  const pipeline = pipelineRow.results?.[0] || {};
  const runs = runRow.results?.[0] || {};
  const tryRate = (published, skipped) => {
    const attempts = published + skipped;
    return { attempts, published, rate: attempts ? published / attempts : null };
  };

  return {
    newKeywordsTotal: Number(newKeywordsCount.results?.[0]?.n || 0),
    topNewKeywords: (newKeywordRows.results || []).map((row) => ({
      slug: row.slug,
      term: row.term,
      name: row.display_name,
      score: Number(row.trend_score || 0),
    })),
    newPagesTotal: Number(newPagesCount.results?.[0]?.n || 0),
    newPages: (newPageRows.results || []).map((row) => ({
      slug: row.slug,
      display_name: row.display_name,
    })),
    approvedCount: summary.keywordCounts.approved,
    pendingCount: summary.keywordCounts.pending,
    indexablePages: summary.indexableCount,
    lastRun,
    latestRun,
    stale: !lastRun || ageHours > 10 || latestRun?.status === "error",
    ageHours: Number.isFinite(ageHours) ? Math.round(ageHours) : null,
    funnel: {
      total: count(funnel.total),
      added1d: count(funnel.added1),
      added7d: count(funnel.added7),
      approved: count(funnel.approved),
      pending: count(funnel.pending),
      publishable: count(funnel.publishable),
      thin: Math.max(0, count(funnel.approved) - count(funnel.publishable)),
    },
    pipeline: {
      day: tryRate(count(pipeline.published1), count(pipeline.skipped1)),
      week: tryRate(count(pipeline.published7), count(pipeline.skipped7)),
      allTime: tryRate(count(pipeline.publishedAll), count(pipeline.skippedAll)),
      reasons: (reasonRows.results || []).map((row) => ({
        reason: row.reason || "unknown",
        count: count(row.n),
      })),
    },
    collection: {
      runs: count(runs.runs),
      okRuns: count(runs.okRuns),
      windows: count(runs.windows),
      observations: count(observationRow.results?.[0]?.n),
    },
    engagement: {
      users: count(engagementRows.results?.[0]?.users),
      lists: count(engagementRows.results?.[0]?.lists),
      votes: count(engagementRows.results?.[0]?.votes),
      orders: count(engagementRows.results?.[0]?.orders),
      feedback: count(engagementRows.results?.[0]?.feedback),
      quotes: count(engagementRows.results?.[0]?.quotes),
      ordersPaid: count(engagementRows.results?.[0]?.ordersPaid),
    },
  };
}
