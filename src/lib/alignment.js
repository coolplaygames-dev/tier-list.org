// Validation for the 3x3 alignment chart. The grid is exactly nine cells,
// row-major, and an item may appear only once across the whole chart. The
// limits are deliberately small: a chart with forty labels is unreadable.

export const ALIGNMENT_CELLS = 9;
export const ALIGNMENT_MAX_PER_CELL = 6;
export const ALIGNMENT_MAX_TOTAL = 40;
export const ALIGNMENT_MAX_TITLE = 90;
export const ALIGNMENT_MAX_AXIS = 40;
export const ALIGNMENT_MAX_ITEM = 60;

export function blankAlignmentCells() {
  return Array.from({ length: ALIGNMENT_CELLS }, () => []);
}

export function normaliseAlignment(input) {
  const title = clean(input?.title, ALIGNMENT_MAX_TITLE) || "Untitled alignment chart";
  const yAxis = clean(input?.yAxis, ALIGNMENT_MAX_AXIS) || "Better ↑";
  const xAxis = clean(input?.xAxis, ALIGNMENT_MAX_AXIS) || "More →";
  const cells = Array.isArray(input?.cells) ? input.cells : null;
  if (!cells || cells.length !== ALIGNMENT_CELLS) {
    reject(`cells must be an array of exactly ${ALIGNMENT_CELLS} cells`);
  }

  const seen = new Set();
  let total = 0;
  const normalised = cells.map((cell, index) => {
    if (!Array.isArray(cell)) reject(`cell ${index + 1} must be an array of item names`);
    const names = [];
    for (const value of cell) {
      const name = clean(value, ALIGNMENT_MAX_ITEM);
      if (!name) continue;
      const key = name.toLowerCase();
      if (seen.has(key)) reject(`"${name}" appears more than once; move it to one cell only`);
      seen.add(key);
      names.push(name);
      total += 1;
      if (names.length > ALIGNMENT_MAX_PER_CELL) {
        reject(`cell ${index + 1} has more than ${ALIGNMENT_MAX_PER_CELL} items`);
      }
    }
    return names;
  });

  if (!total) reject("add at least one item before saving");
  if (total > ALIGNMENT_MAX_TOTAL) reject(`keep the chart to ${ALIGNMENT_MAX_TOTAL} items or fewer`);
  return { title, yAxis, xAxis, cells: normalised };
}

export function alignmentFromRow(row) {
  if (!row) return null;
  let cells;
  try {
    cells = JSON.parse(row.cells);
  } catch {
    throw new Error(`stored alignment chart ${row.id} has invalid cells JSON`);
  }
  if (!Array.isArray(cells) || cells.length !== ALIGNMENT_CELLS) {
    throw new Error(`stored alignment chart ${row.id} does not have ${ALIGNMENT_CELLS} cells`);
  }
  return {
    id: row.id,
    title: row.title,
    yAxis: row.y_axis,
    xAxis: row.x_axis,
    cells,
    createdAt: row.created_at,
  };
}

function clean(value, max) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function reject(message) {
  const error = new Error(message);
  error.status = 400;
  throw error;
}
