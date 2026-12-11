import { randomToken } from "../lib/crypto.js";

export async function createAlignment(db, { title, yAxis, xAxis, cells, now }) {
  const id = `ac_${randomToken(9)}`;
  await db
    .prepare(
      "INSERT INTO alignment_charts (id, title, y_axis, x_axis, cells, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .bind(id, title, yAxis, xAxis, JSON.stringify(cells), now)
    .run();
  return id;
}

export async function getAlignment(db, id) {
  return db
    .prepare("SELECT id, title, y_axis, x_axis, cells, created_at FROM alignment_charts WHERE id = ?")
    .bind(id)
    .first();
}
