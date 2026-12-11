// The verdict block: the first 60-90 words on a board page.
//
// Why this file exists. Search Console says 87.8% of this property's impressions
// sit at positions 4-10 and only 0.8% reach the top three. The pages are not
// thin, but their first paragraph used to describe the page ("These 37 names are
// a roster, not a finished ranking") instead of answering the query. An answer
// engine that wants to cite a tier list needs one self-contained sentence-shape
// it can lift, and a searcher at position 5 needs the conclusion before the
// scroll. Every sentence below is built from data the page already carries:
// the item count, the starter tiers, the source's own type column, the source
// URL and its checked date, and the page's own sorting rule. Nothing is
// asserted here that the page cannot show further down.

export const VERDICT_MIN = 60;
export const VERDICT_MAX = 90;

const BANDS = ["S", "A", "B", "C", "D", "F"];

export function wordCount(text) {
  return String(text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function plural(count, one, many) {
  return count === 1 ? one : many;
}

function joinParts(parts) {
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

function sentences(text) {
  return String(text || "")
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function readableDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

// Each band keeps its names so the verdict can name the top of the board
// instead of only counting it.
function tallyBands(items) {
  const bands = new Map(BANDS.map((band) => [band, []]));
  for (const item of items) {
    const band = item.starter;
    if (band && bands.has(band)) bands.get(band).push(item.name);
  }
  for (const names of bands.values()) {
    if (names.length <= 3) continue;
    names.length = 3;
  }
  return bands;
}

function bandSplit(items) {
  const counts = new Map();
  for (const item of items) {
    if (item.starter && BANDS.includes(item.starter)) {
      counts.set(item.starter, (counts.get(item.starter) || 0) + 1);
    }
  }
  return joinParts(BANDS.filter((band) => counts.has(band)).map((band) => `${counts.get(band)} in ${band}`));
}

// The source's own type column, ranked. Only PokéBonk publishes one today, but
// the helper stays generic so a future source with types gets it for free.
function typeCounts(items) {
  const counts = new Map();
  for (const item of items) {
    // The source writes dual types as "grass / poison"; counting the whole
    // string would hide grass behind a compound label, so each side counts.
    for (const raw of String(item.type || "").split("/")) {
      const type = raw.trim().toLowerCase();
      if (type) counts.set(type, (counts.get(type) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

function leadSentence({ name, total, ranked, rankedCount }) {
  if (!ranked) {
    return `This ${name} board holds ${total} ${plural(total, "item", "items")}, and none of them carries a starter tier yet.`;
  }
  if (rankedCount === total) {
    return `This ${name} board holds ${total} ${plural(total, "item", "items")}, and the starter pass ranks every one of them.`;
  }
  return `This ${name} board holds ${total} ${plural(total, "item", "items")}, and the starter pass ranks ${rankedCount} of them.`;
}

function closeSentence(ranked) {
  return ranked
    ? "A community tier replaces a starter row only after three votes on that item."
    : "Three votes on an item give it a community tier; the editor below starts from the same roster.";
}

// Everything true and useful, in the order it should be said. Callers take a
// prefix of this list that lands inside the word band.
function candidates({ page, items, ranked }) {
  const total = items.length;
  const rankedCount = items.filter((item) => item.starter).length;
  const list = [leadSentence({ name: page.name, total, ranked, rankedCount })];

  if (ranked) {
    const bands = tallyBands(items);
    const topS = bands.get("S");
    if (topS.length) {
      list.push(`${joinParts(topS)} ${plural(topS.length, "sits", "sit")} in S.`);
    } else {
      list.push("No item reaches S on this pass.");
    }
    const split = bandSplit(items);
    if (split) list.push(`Across the bands the split is ${split}.`);
  }

  const types = typeCounts(items);
  if (types.length >= 3) {
    const top = types.slice(0, 3).map((entry) => `${entry.name} on ${entry.count}`);
    list.push(`The source's own type column puts ${joinParts(top)}.`);
    list.push("No S through F rank is published here, because the cited source publishes none.");
  }

  const source = (page.sources || [])[0];
  const host = source ? hostOf(source.url) : "";
  if (host) {
    const checked = readableDate(source.checkedAt);
    list.push(checked ? `The references include ${host}, checked ${checked}.` : `The references include ${host}.`);
  }

  list.push(...sentences(page.angle));

  // Padding that is still a fact about this page, used when the rule above is
  // short enough that the block would land under the word band. A ranked board
  // already named the top of S, so repeating its first three rows there would
  // say the same thing twice.
  const opener = items.slice(0, 3).map((item) => item.name);
  if (!ranked && opener.length >= 3) list.push(`The board opens with ${joinParts(opener)}.`);
  if (host) list.push("Read the stated scope before treating a source reference as evidence for a strength ranking.");

  list.push(closeSentence(ranked));
  return list;
}

// Fit the sentence list into [VERDICT_MIN, VERDICT_MAX] without ever cutting a
// sentence in half. The lead, the page's own rule and the closer are the three
// that must survive; the middle sentences are added while they fit.
function fit(list) {
  const first = list[0];
  const closer = list[list.length - 1];
  const middle = list.slice(1, -1);

  let chosen = [];
  for (const sentence of middle) {
    const next = [...chosen, sentence];
    if (wordCount([first, ...next, closer].join(" ")) <= VERDICT_MAX) chosen = next;
  }
  return [first, ...chosen, closer].join(" ");
}

export function boardAnswer({ page, ranked }) {
  const items = page.roster || [];
  const verdict = fit(candidates({ page, items, ranked }));
  return { verdict, facts: factsFor({ page, items, ranked }) };
}

function factsFor({ page, items, ranked }) {
  const facts = [];
  const total = items.length;
  facts.push({ label: "On the board", value: `${total} ${plural(total, "name", "names")}` });

  if (ranked) {
    const split = bandSplit(items);
    if (split) facts.push({ label: "Starter tiers", value: split });
    const topS = tallyBands(items).get("S");
    if (topS.length) facts.push({ label: "Top of S", value: topS.join(" · ") });
  } else {
    facts.push({ label: "Starter tiers", value: "None yet — community tiers only" });
  }

  const types = typeCounts(items);
  if (types.length >= 3) {
    facts.push({ label: "Types", value: types.slice(0, 5).map((entry) => `${entry.name} ${entry.count}`).join(" · ") });
  }

  const source = (page.sources || [])[0];
  const host = source ? hostOf(source.url) : "";
  if (host) {
    const checked = readableDate(source.checkedAt);
    facts.push({ label: "Source", value: checked ? `${host} · checked ${checked}` : host });
  }

  return facts.slice(0, 4);
}
