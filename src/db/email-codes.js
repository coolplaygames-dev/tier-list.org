export async function insertCode(db, { email, codeHash, expiresAt, now }) {
  await db
    .prepare("INSERT INTO email_codes (email, code_hash, expires_at, created_at) VALUES (?, ?, ?, ?)")
    .bind(email, codeHash, expiresAt, now)
    .run();
  // Only the newest two codes per inbox are worth keeping; older rows can never
  // be used again and would otherwise grow without limit.
  await db
    .prepare(
      `DELETE FROM email_codes
        WHERE email = ? AND id NOT IN (
          SELECT id FROM email_codes WHERE email = ? ORDER BY id DESC LIMIT 2
        )`,
    )
    .bind(email, email)
    .run();
}

export async function latestCode(db, email) {
  return db
    .prepare(
      "SELECT id, email, code_hash, expires_at, attempts, created_at FROM email_codes WHERE email = ? COLLATE NOCASE ORDER BY id DESC LIMIT 1",
    )
    .bind(email)
    .first();
}

export async function incrementAttempts(db, id) {
  await db.prepare("UPDATE email_codes SET attempts = attempts + 1 WHERE id = ?").bind(id).run();
}

export async function consumeCodes(db, email) {
  await db.prepare("DELETE FROM email_codes WHERE email = ? COLLATE NOCASE").bind(email).run();
}

export async function pruneCodes(db, now) {
  await db.prepare("DELETE FROM email_codes WHERE expires_at <= ?").bind(now).run();
}
