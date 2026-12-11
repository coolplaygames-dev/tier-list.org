import { KEYWORDS, rosterOf } from "../data/keywords.js";
import { asBoard, sectionHead, tierBoard } from "./components.js";
import { escapeHtml } from "./escape.js";
import { renderMaker } from "./maker.js";

const HUB_CAP = 12;

// A visible roster first, then one editor. Hub pages were a list of links
// with the tool on another URL, so a visitor who wanted to rank something
// left. The cap keeps a 100-name roster from becoming the whole page.
export function liveBoardAndMaker({ page } = {}) {
  const sample = withBoard(page?.roster?.length ? page : catalogSample());
  if (!sample) return "";
  return `<section id="board" class="stack-sm">
    ${sectionHead({
      eyebrow: "The board",
      title: `${sample.name} tier list`,
      description: "This is a real roster you can look at before you move anything. Open the full page for every name and the vote.",
      action: `<a class="btn btn-sm" href="${escapeHtml(sample.path)}">Full ${escapeHtml(sample.name)} page</a>`,
    })}
    ${tierBoard({ board: sample.board, showUnranked: true })}
  </section>
  <section id="maker" class="stack">
    ${sectionHead({
      eyebrow: "Make your own",
      title: `Rank ${sample.name} on this page`,
      description: "Same names as the board above. Drag, or tap an item and then a tier. Saving creates your list and does not change the public vote.",
    })}
    ${renderMaker({
      title: `${sample.name} Tier List`,
      board: sample.board,
      pool: sample.board.unranked || [],
      slug: sample.slug,
      mode: "new",
      note: "Tap an item, then tap a tier.",
    })}
  </section>`;
}

function withBoard(page) {
  if (!page?.roster?.length) return null;
  const roster = page.roster.slice(0, HUB_CAP);
  const starters = new Map(roster.filter((item) => item.starter).map((item) => [item.name, item.starter]));
  return {
    name: page.name,
    slug: page.slug,
    path: page.path || `/tier-list/${page.slug}`,
    roster,
    board: asBoard(roster, starters),
  };
}

function catalogSample() {
  const keyword = KEYWORDS.find((entry) => rosterOf(entry).some((item) => item.starter)) || KEYWORDS[0];
  if (!keyword) return null;
  return {
    name: keyword.name,
    slug: keyword.slug,
    path: `/tier-list/${keyword.slug}`,
    roster: rosterOf(keyword),
  };
}
