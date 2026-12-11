// One SQLite statement owns the increment and returns its value. A separate
// SELECT followed by an UPSERT loses increments when requests overlap.

/** @typedef {{prepare(sql:string): {bind(...values:(string|number)[]): {first():Promise<Record<string,unknown>|null>, run():Promise<unknown>}}}} CounterDatabase */

/** @param {CounterDatabase} db @param {{key:string,limit:number,windowSeconds:number,now?:number}} options */
export async function hit(db, { key, limit, windowSeconds, now = Date.now() }) {
  const windowStart = Math.floor(now / 1000 / windowSeconds) * windowSeconds;
  const row = await db
    .prepare(
      `INSERT INTO rate_limits (key, window_start, count) VALUES (?, ?, 1)
       ON CONFLICT(key) DO UPDATE SET
         count = CASE WHEN rate_limits.window_start = excluded.window_start THEN rate_limits.count + 1 ELSE 1 END,
         window_start = excluded.window_start
       RETURNING count`,
    )
    .bind(key, windowStart)
    .first();
  const count = Number(row?.count);
  if (!Number.isSafeInteger(count) || count < 1) throw new Error("Rate limit counter unavailable");
  return {
    allowed: count <= limit,
    remaining: Math.max(0, limit - count),
    retryAfter: Math.max(1, windowStart + windowSeconds - Math.floor(now / 1000)),
  };
}

/** @param {CounterDatabase} db */
export async function prune(db, now = Date.now()) {
  const cutoff = Math.floor(now / 1000) - 7 * 24 * 60 * 60;
  await db.prepare("DELETE FROM rate_limits WHERE window_start < ?").bind(cutoff).run();
}
