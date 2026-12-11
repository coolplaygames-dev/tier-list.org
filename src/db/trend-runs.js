export async function recordRun(db, run) {
  const result = await db
    .prepare(
      `INSERT INTO trend_runs (ran_at, window, source, fetched, inserted, updated, skipped, status, error)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      run.ranAt,
      run.window,
      run.source,
      run.fetched || 0,
      run.inserted || 0,
      run.updated || 0,
      run.skipped || 0,
      run.status,
      run.error || null,
    )
    .run();
  return result.meta?.last_row_id;
}

export async function recentRuns(db, limit = 12) {
  return (
    await db
      .prepare(
        "SELECT id, ran_at, window, source, fetched, inserted, updated, skipped, status, error FROM trend_runs ORDER BY id DESC LIMIT ?",
      )
      .bind(limit)
      .all()
  ).results;
}

export async function lastSuccessfulRun(db, window = null) {
  const query = db.prepare(`SELECT ran_at, window, source FROM trend_runs WHERE status = 'ok'${window ? " AND window = ?" : ""} ORDER BY id DESC LIMIT 1`);
  return (window ? query.bind(window) : query).first();
}

export async function latestWindowRun(db, window) {
  return db.prepare("SELECT ran_at, status FROM trend_runs WHERE window = ? ORDER BY id DESC LIMIT 1").bind(window).first();
}
