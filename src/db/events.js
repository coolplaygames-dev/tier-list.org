export async function logEvent(db, { name, path = null, props = null, ipHash = null, now }) {
  await db
    .prepare("INSERT INTO events (name, path, props, ip_hash, created_at) VALUES (?, ?, ?, ?, ?)")
    .bind(name, path, props ? JSON.stringify(props).slice(0, 2000) : null, ipHash, now)
    .run();
}

// A retry uses the same event key. Legacy events remain separate so existing
// operational counts retain their meaning; new funnels query this contract only.
export async function logProductEvent(db, { name, path = null, props = {}, eventKey, context, now }) {
  return db.prepare(`INSERT OR IGNORE INTO events
    (name,path,props,created_at,event_key,session_id,landing_page,device,source)
    VALUES (?,?,?,?,?,?,?,?,?)`).bind(name, path, JSON.stringify(props), now, eventKey,
      context.sessionId, context.landingPage, context.device, context.source).run();
}

export async function eventCounts(db, since) {
  const rows = (
    await db
      .prepare(
        "SELECT name, COUNT(*) AS n FROM events WHERE created_at >= ? GROUP BY name ORDER BY n DESC",
      )
      .bind(since)
      .all()
  ).results;
  return rows.map((row) => ({ name: row.name, count: Number(row.n) }));
}

export async function pruneEvents(db, before) {
  await db.prepare("DELETE FROM events WHERE created_at < ?").bind(before).run();
}
