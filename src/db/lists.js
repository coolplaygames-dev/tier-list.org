import { randomId } from "../lib/crypto.js";

const MAX_BYTES = 48 * 1024;

export async function createList(db, { title, data, userId = null, slug = null, editHash, now }) {
  const id = randomId("tl_");
  const payload = JSON.stringify(data);
  if (payload.length > MAX_BYTES) {
    const error = new Error("tier list is too large");
    error.status = 413;
    throw error;
  }
  await db
    .prepare(
      `INSERT INTO tier_lists (id, slug, title, data, user_id, edit_hash, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(id, slug, title, payload, userId, editHash, now, now)
    .run();
  return { id, title, data, created_at: now, updated_at: now };
}

export async function getList(db, id) {
  return db
    .prepare(
      "SELECT id, slug, title, data, user_id, edit_hash, created_at, updated_at FROM tier_lists WHERE id = ?",
    )
    .bind(id)
    .first();
}

export async function updateList(db, id, { title, data, now }) {
  const payload = JSON.stringify(data);
  if (payload.length > MAX_BYTES) {
    const error = new Error("tier list is too large");
    error.status = 413;
    throw error;
  }
  await db
    .prepare("UPDATE tier_lists SET title = ?, data = ?, updated_at = ? WHERE id = ?")
    .bind(title, payload, now, id)
    .run();
}

export async function deleteList(db, id) {
  await db.prepare("DELETE FROM tier_lists WHERE id = ?").bind(id).run();
}

export async function listsForUser(db, userId, limit = 50) {
  return (
    await db
      .prepare(
        "SELECT id, slug, title, updated_at FROM tier_lists WHERE user_id = ? ORDER BY updated_at DESC LIMIT ?",
      )
      .bind(userId, limit)
      .all()
  ).results;
}

export async function countLists(db) {
  const row = await db.prepare("SELECT COUNT(*) AS n FROM tier_lists").first();
  return Number(row?.n || 0);
}
