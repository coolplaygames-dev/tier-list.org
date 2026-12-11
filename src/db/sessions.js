export async function insertSession(db, { tokenHash, userId, expiresAt, now }) {
  await db
    .prepare("INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
    .bind(tokenHash, userId, expiresAt, now)
    .run();
}

export async function findSessionWithUser(db, { tokenHash, now }) {
  return db
    .prepare(
      `SELECT s.token_hash, s.user_id, s.expires_at, u.email
         FROM sessions s
         JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .bind(tokenHash, now)
    .first();
}

export async function deleteSession(db, tokenHash) {
  await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
}

export async function pruneSessions(db, now) {
  await db.prepare("DELETE FROM sessions WHERE expires_at <= ?").bind(now).run();
}
