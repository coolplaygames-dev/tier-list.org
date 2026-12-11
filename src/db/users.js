import { randomId } from "../lib/crypto.js";

export async function findUserByEmail(db, email) {
  return db
    .prepare("SELECT id, email, created_at, last_login_at FROM users WHERE email = ? COLLATE NOCASE")
    .bind(email)
    .first();
}

export async function createUser(db, email, now = new Date().toISOString()) {
  const id = randomId("u_");
  await db
    .prepare("INSERT INTO users (id, email, created_at) VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING")
    .bind(id, email, now)
    .run();
  const user = await findUserByEmail(db, email);
  if (!user) throw new Error("user creation completed without a readable user");
  return { user, created: user.id === id };
}

export async function touchLogin(db, userId, now = new Date().toISOString()) {
  await db.prepare("UPDATE users SET last_login_at = ? WHERE id = ?").bind(now, userId).run();
}

export async function deleteUser(db, userId) {
  await db.batch([
    db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId),
    db.prepare("UPDATE tier_lists SET user_id = NULL WHERE user_id = ?").bind(userId),
    db.prepare("DELETE FROM users WHERE id = ?").bind(userId),
  ]);
}

export async function countUsers(db) {
  const row = await db.prepare("SELECT COUNT(*) AS n FROM users").first();
  return Number(row?.n || 0);
}
