export async function insertFeedback(db, { email, message, page, ipHash, now }) {
  const result = await db
    .prepare(
      "INSERT INTO feedback (email, message, page, ip_hash, created_at) VALUES (?, ?, ?, ?, ?)",
    )
    .bind(email || null, message, page || null, ipHash || null, now)
    .run();
  return Number(result.meta?.last_row_id || 0);
}

export async function markFeedbackEmailed(db, id, now) {
  await db.prepare("UPDATE feedback SET emailed_at = ? WHERE id = ?").bind(now, id).run();
}
