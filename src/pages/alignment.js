import { ALIGNMENT_PRESET_ORDER, ALIGNMENT_PRESETS } from "../data/alignments.js";
import { pageMeta } from "../seo/meta.js";
import { breadcrumbSchema, webAppSchema, webPageSchema } from "../seo/schema.js";
import { breadcrumbs, ctaBand, faqList, sectionHead } from "../ui/components.js";
import { escapeAttr, escapeHtml } from "../ui/escape.js";
import { faqPageSchema } from "./schema-helpers.js";

const PATH = "/alignment-chart-maker";

const FAQS = [
  [
    "What is an alignment chart?",
    "An alignment chart is a 3×3 grid that sorts things along two axes. The classic version uses good-to-evil and lawful-to-chaotic, but the labels are yours: quality and rewatch value, price and reliability, or anything else you want to compare.",
  ],
  [
    "Is the alignment chart maker free?",
    "Yes. The editor, the PNG export and the share link are free and do not require an account. There are no watermarks on the downloaded image.",
  ],
  [
    "Do I need to sign up to save a chart?",
    "No. Saving creates a public link with a short id. Anyone with the link can view the chart. Do not put private information in a cell; the link is not password-protected.",
  ],
  [
    "Can I rename the axes?",
    "Yes. Both axis labels are editable, and so is the chart title. The grid stays 3×3, but the meaning of each row and column comes from your labels.",
  ],
  [
    "Can I download the chart as an image?",
    "Yes. Download PNG renders the current chart, including the title and both axis labels, at 1200×1200. The image is generated in your browser, so the site does not upload it anywhere.",
  ],
  [
    "Why only nine cells?",
    "Because a 3×3 grid is the format people recognise. A 5×5 grid has 25 cells and usually ends up with one item per box, which is a list rather than a comparison. If you need a longer ranking, the tier list maker is the better tool.",
  ],
];

export function renderAlignmentMaker({ site }) {
  const preset = ALIGNMENT_PRESETS.movies;
  const meta = pageMeta({
    site,
    title: "Alignment Chart Maker — Free 3×3 Grid",
    description:
      "Build a free 3×3 alignment chart in your browser. Add items to nine cells, rename both axes, download a PNG and share a link. No sign-up.",
    path: PATH,
  });
  const schema = [
    breadcrumbSchema(site, [
      { label: "Home", href: "/" },
      { label: "Alignment chart maker", href: PATH },
    ]),
    webAppSchema(site, { name: "Alignment Chart Maker", path: PATH }),
    faqPageSchema(FAQS),
  ];
  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Alignment chart maker", href: PATH },
  ])}
  <p class="eyebrow">Alignment chart maker</p>
  <h1>Alignment Chart Maker</h1>
  <p class="lede">Put anything on a 3×3 grid. Name both axes, add your picks, download a clean PNG or share a link. Free, no account, and the chart is generated in your browser.</p>
  <div class="row"><span class="badge">3×3 grid</span><span class="badge">No sign-up</span><span class="badge">PNG export</span><span class="badge">Share link</span></div>
  <div class="hero-actions">
    <a class="btn btn-primary" href="#editor">Start a chart</a>
    <a class="btn" href="/tier-list-maker">Need a longer ranking?</a>
  </div>
</div>

<section class="section-tight" id="editor"><div class="wrap">
  ${sectionHead({
    eyebrow: "The editor",
    title: "Build your alignment chart",
    description:
      "The sample is loaded so you can see the shape. Change the title, rename the axes, then click a cell and type an item. Press Enter to add it; click the × to remove it.",
  })}
  <div class="alignment-editor" data-alignment>
    <div class="alignment-meta">
      <div class="field">
        <label for="alignment-title">Chart title</label>
        <input class="input" id="alignment-title" data-alignment-title maxlength="90" value="${escapeAttr(preset.title)}">
      </div>
      <div class="alignment-meta-axes">
        <div class="field">
          <label for="alignment-y">Vertical axis (top to bottom)</label>
          <input class="input" id="alignment-y" data-alignment-y maxlength="40" value="${escapeAttr(preset.yAxis)}">
        </div>
        <div class="field">
          <label for="alignment-x">Horizontal axis (left to right)</label>
          <input class="input" id="alignment-x" data-alignment-x maxlength="40" value="${escapeAttr(preset.xAxis)}">
        </div>
      </div>
    </div>
    <div class="row alignment-presets" aria-label="Starter boards">
      <span class="small muted">Load a starter board:</span>
      ${ALIGNMENT_PRESET_ORDER.map(
        (name) =>
          `<button class="chip" type="button" data-alignment-preset="${escapeAttr(name)}">${escapeHtml(
            ALIGNMENT_PRESETS[name].title,
          )}</button>`,
      ).join("")}
      <button class="chip" type="button" data-alignment-reset>Start over</button>
    </div>
    <div class="alignment-board">
      <div class="alignment-y-label" data-alignment-y-label>${escapeHtml(preset.yAxis)}</div>
      <div class="alignment-grid" data-alignment-grid>
        ${preset.cells.map((names, index) => cellMarkup(names, index)).join("")}
      </div>
    </div>
    <p class="alignment-x-label" data-alignment-x-label>${escapeHtml(preset.xAxis)}</p>
    <div class="row">
      <button class="btn btn-primary" type="button" data-alignment-download>Download PNG</button>
      <button class="btn" type="button" data-alignment-save>Save &amp; share</button>
      <span class="small muted">Rendered locally at 1200×1200 PNG with zero watermark. Share link is public; do not add private info.</span>
    </div>
    <p class="form-error" data-alignment-status role="status" aria-live="polite"></p>
  </div>
  <div class="start-strip" data-alignment-next-tools>
    <p class="card-kicker">Finished your 3×3 grid? Keep ranking</p>
    <div class="chips">
      <a class="chip" href="/tier-list-maker" data-track="alignment:next-maker">📊 S–F Tier List Maker →</a>
      <a class="chip" href="/blind-rank" data-track="alignment:next-blind-rank">🎲 Blind Rank 1–10 →</a>
      <a class="chip" href="/with-friends" data-track="alignment:next-with-friends">🎮 Rank With Friends →</a>
      <a class="chip" href="/templates" data-track="alignment:next-templates">📚 Preloaded Roster Templates →</a>
      <a class="chip" href="/4k-tier-list-export" data-track="alignment:next-4k">✨ 4K Transparent PNG Export ($19 once) →</a>
    </div>
  </div>
  <script type="application/json" id="alignment-data">${JSON.stringify(preset).replace(/</g, "\\u003c")}</script>
  <script type="application/json" id="alignment-presets">${JSON.stringify(ALIGNMENT_PRESETS).replace(/</g, "\\u003c")}</script>
</div></section>

<section class="section-tight"><div class="wrap narrow">
  ${sectionHead({ eyebrow: "The format", title: "What an alignment chart actually is" })}
  <div class="article-prose">
    <p>An alignment chart is a three-by-three grid with two axes. One axis runs from top to bottom, the other from left to right. Each of the nine boxes is a position: the top-left box is high on the vertical axis and low on the horizontal one, the centre box is the middle of both, and the bottom-right box is the opposite corner. The format became popular through the lawful-chaotic and good-evil tabletop alignment system, but the labels are not fixed. That is the useful part: the same nine boxes can compare films, games, food, tools, co-workers or anything else people argue about.</p>
    <p>A tier list answers “how good is each item?”. An alignment chart answers “where does each item sit when two qualities matter at once?”. A film can be excellent and still be something you never rewatch; a game can be mediocre and still be the one you return to every year. Putting both qualities on the same image makes the trade-off visible, which is why the chart is easy to share and easy to disagree with.</p>
    <p>This page keeps the grid small on purpose. Nine boxes force a choice. A twenty-five-box grid invites you to give every item its own box, and the comparison disappears. If you need a longer ordered list, use the <a href="/tier-list-maker">tier list maker</a>; if you need exactly two dimensions, the alignment chart is the better fit.</p>
  </div>
</div></section>

<section class="section-tight"><div class="wrap">
  ${sectionHead({ eyebrow: "How it works", title: "Three steps, about a minute" })}
  <div class="grid cols-3">
    <div class="card"><p class="card-kicker">01 · Name the axes</p><h3>Decide what the grid measures</h3><p class="small muted">Write the two questions the chart answers. “Quality” and “rewatch value” are a good start; “price” and “reliability” work for tools. The labels appear on the exported PNG.</p></div>
    <div class="card"><p class="card-kicker">02 · Fill the cells</p><h3>One item, one box</h3><p class="small muted">Click a cell, type a name and press Enter. Up to six items fit in a cell and forty in the whole chart. An item can only appear once, so the chart stays a set of choices rather than a list of everything.</p></div>
    <div class="card"><p class="card-kicker">03 · Export or share</p><h3>PNG or public link</h3><p class="small muted">Download a 1200×1200 PNG for a group chat, or save a public link that renders the same grid on any device. The image is drawn in the browser; the save only stores the text labels.</p></div>
  </div>
</div></section>

<section class="section-tight"><div class="wrap narrow">
  ${sectionHead({ eyebrow: "Reading the grid", title: "What each row and column means" })}
  <div class="table-wrap">
    <table>
      <thead><tr><th>Position</th><th>Vertical axis</th><th>Horizontal axis</th><th>Typical use</th></tr></thead>
      <tbody>
        <tr><td>Top row</td><td>High</td><td>Low to high, left to right</td><td>Things you rate highly, split by the second quality.</td></tr>
        <tr><td>Middle row</td><td>Average</td><td>Low to high, left to right</td><td>The honest middle: fine, situational, not a strong recommendation.</td></tr>
        <tr><td>Bottom row</td><td>Low</td><td>Low to high, left to right</td><td>Things you would not recommend, split by the second quality.</td></tr>
        <tr><td>Left column</td><td>Top to bottom, high to low</td><td>Low</td><td>Weak on the horizontal quality.</td></tr>
        <tr><td>Centre</td><td>Average</td><td>Average</td><td>The neutral position; use it sparingly or the middle becomes a dumping ground.</td></tr>
        <tr><td>Right column</td><td>Top to bottom, high to low</td><td>High</td><td>Strong on the horizontal quality.</td></tr>
      </tbody>
    </table>
  </div>
  <p class="small muted">The labels are yours, so the table describes the geometry, not a fixed moral scale. If you rename the vertical axis “price”, the top row means expensive, not good.</p>
</div></section>

<section class="section-tight"><div class="wrap">
  ${sectionHead({ eyebrow: "Ideas", title: "What to put on a chart" })}
  <div class="grid cols-3">
    <div class="card"><h3>Movies and TV</h3><p class="small muted">Quality against rewatch value. The top-right box is the comfort watch you can defend; the bottom-right is the guilty pleasure.</p></div>
    <div class="card"><h3>Games</h3><p class="small muted">Quality against replay value. Separate the one-time masterpiece from the game you still open every week.</p></div>
    <div class="card"><h3>Food</h3><p class="small muted">Quality against craveability. It explains why a cheap snack can beat a tasting menu on the right night.</p></div>
    <div class="card"><h3>Music</h3><p class="small muted">Craft against replay value, or album quality against live-show energy.</p></div>
    <div class="card"><h3>Work and tools</h3><p class="small muted">Price against reliability, or learning curve against payoff. Useful when a team is choosing a stack.</p></div>
    <div class="card"><h3>Internet culture</h3><p class="small muted">Staying power against how often a format is reused. The top-right box is the meme that refuses to die.</p></div>
  </div>
</div></section>

<section class="section-tight"><div class="wrap narrow" id="use-cases">
  ${sectionHead({
    eyebrow: "Use-case matrix",
    title: "Six proven axis pairs for a 3×3 alignment chart",
    description: "Strong alignment charts pair two independent qualities so every corner reveals a real trade-off instead of putting every item on a diagonal.",
  })}
  <div class="table-wrap">
    <table>
      <thead><tr><th>Scenario</th><th>Vertical axis</th><th>Horizontal axis</th><th>What the corners separate</th><th>When to use Tier List Maker instead</th></tr></thead>
      <tbody>
        <tr><td>Movies &amp; TV shows</td><td>Craft / writing</td><td>Rewatch value</td><td>One-time masterpieces vs comfort classics vs guilty pleasures</td><td>When ranking 20+ franchise entries in strict S–F order</td></tr>
        <tr><td>Video games &amp; builds</td><td>Skill ceiling</td><td>Solo reliability</td><td>Tournament specialists vs all-round carries vs meme picks</td><td>When sorting a full patch roster across roles</td></tr>
        <tr><td>Food &amp; restaurants</td><td>Taste / quality</td><td>Everyday convenience</td><td>Special-occasion spots vs weekday staples vs late-night snacks</td><td>When voting on 15+ chains on one scale</td></tr>
        <tr><td>Software &amp; AI tools</td><td>Capability depth</td><td>Setup simplicity</td><td>Power-user suites vs plug-and-play tools vs legacy bloat</td><td>When ranking tools strictly by value for money</td></tr>
        <tr><td>Fandom characters</td><td>Lawful → Chaotic</td><td>Good → Evil</td><td>Classic nine-box personality and story-arc debates</td><td>When grading combat power or story arcs</td></tr>
        <tr><td>Product &amp; team ideas</td><td>User impact</td><td>Shipping speed</td><td>Quick wins vs big bets vs low-priority distractions</td><td>When prioritizing a long backlog linearly</td></tr>
      </tbody>
    </table>
  </div>
</div></section>

<section class="section-tight"><div class="wrap narrow" id="axis-playbook">
  ${sectionHead({
    eyebrow: "Practical guide",
    title: "How to design a sharp 3×3 chart in two minutes",
    description: "Avoid the three mistakes that turn a 3×3 grid into a cluttered list.",
  })}
  <div class="grid cols-3">
    <div class="card"><h3>Pick independent axes</h3><p class="small muted">Avoid pairing two labels that mean the same thing (such as “Quality” and “Enjoyment”), or every pick collapses onto the diagonal and leaves six boxes empty.</p></div>
    <div class="card"><h3>Fill the four corners first</h3><p class="small muted">Place one obvious example in each corner before touching the middle cell. Corners lock the scale so readers immediately grasp what “high” and “low” mean.</p></div>
    <div class="card"><h3>Keep 1–3 items per box</h3><p class="small muted">Nine boxes work because of contrast. Once a box holds more than three or four names, split the topic or move the full roster into the <a href="/tier-list-maker">tier list maker</a>.</p></div>
  </div>
</div></section>

<section class="section-tight"><div class="wrap narrow">
  ${sectionHead({ eyebrow: "FAQ", title: "Alignment chart questions" })}
  ${faqList(FAQS)}
</div></section>

<section class="section-tight"><div class="wrap">
  ${sectionHead({ eyebrow: "Keep going", title: "Related tools and guides" })}
  <div class="grid cols-3">
    <a class="card card-hover" href="/tier-list-maker"><p class="card-kicker">Maker</p><h3>Tier list maker</h3><p class="small muted">Rank a longer roster into S–F tiers, then share a link or download a PNG.</p></a>
    <a class="card card-hover" href="/tier-lists"><p class="card-kicker">Directory</p><h3>Published tier lists</h3><p class="small muted">Browse starter boards for games, anime, movies and more.</p></a>
    <a class="card card-hover" href="/blog/how-to-make-a-tier-list"><p class="card-kicker">Guide</p><h3>How to make a tier list</h3><p class="small muted">The method behind a board that people actually want to share.</p></a>
  </div>
</div></section>

${ctaBand({
  site,
  title: "Need more than nine boxes?",
  text: "The tier list maker handles a full roster with S–F tiers, live votes and a shareable link.",
})}
`;
  return { meta, schema, body, includeAlignment: true };
}

export function renderAlignmentChart({ site, chart }) {
  const title = String(chart.title || "Alignment chart");
  const meta = pageMeta({
    site,
    title: `${title} — Alignment Chart`,
    description: `A 3×3 alignment chart: ${title}. Created with the free alignment chart maker on Tier List.`,
    path: `/a/${chart.id}`,
    robots: "noindex,follow",
  });
  const schema = [
    breadcrumbSchema(site, [
      { label: "Home", href: "/" },
      { label: "Alignment chart maker", href: PATH },
      { label: title, href: `/a/${chart.id}` },
    ]),
    webPageSchema(site, {
      name: `${title} — alignment chart`,
      path: `/a/${chart.id}`,
      description: `A 3×3 alignment chart: ${title}.`,
    }),
  ];
  const created = String(chart.createdAt || "").slice(0, 10);
  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Alignment chart maker", href: PATH },
    { label: title, href: `/a/${chart.id}` },
  ])}
  <p class="eyebrow">Shared alignment chart</p>
  <h1>${escapeHtml(title)}</h1>
  <p class="lede">A 3×3 alignment chart created with the free maker.${created ? ` Saved ${escapeHtml(created)}.` : ""}</p>
  <div class="hero-actions">
    <a class="btn btn-primary" href="${PATH}">Make your own</a>
    <a class="btn" href="/tier-list-maker">Open the tier list maker</a>
  </div>
</div>

<section class="section-tight"><div class="wrap">
  <div class="alignment-board alignment-readonly">
    <div class="alignment-y-label">${escapeHtml(chart.yAxis)}</div>
    <div class="alignment-grid">
      ${chart.cells.map((names) => `<div class="alignment-cell"><ul class="alignment-items">${names.map((name) => `<li class="alignment-chip">${escapeHtml(name)}</li>`).join("")}</ul></div>`).join("")}
    </div>
  </div>
  <p class="alignment-x-label">${escapeHtml(chart.xAxis)}</p>
</div></section>

<section class="section-tight"><div class="wrap narrow">
  <div class="notice"><strong>This link is public.</strong> Anyone with the URL can read the chart. The maker stores only the title, the two axis labels and the item names.</div>
</div></section>

${ctaBand({
  site,
  title: "Build a chart like this",
  text: "Nine boxes, two axes, a PNG export and a share link. No account required.",
})}
`;
  return { meta, schema, body, includeAlignment: false, status: 200 };
}

function cellMarkup(names, index) {
  return `<div class="alignment-cell" data-cell="${index}">
    <ul class="alignment-items" data-items>${names
      .map(
        (name) =>
          `<li class="alignment-chip"><span>${escapeHtml(name)}</span><button type="button" data-remove="${escapeAttr(
            name,
          )}" aria-label="Remove ${escapeAttr(name)}">×</button></li>`,
      )
      .join("")}</ul>
    <input class="input alignment-add" data-add type="text" maxlength="60" placeholder="Add item" aria-label="Add an item to cell ${index + 1}">
  </div>`;
}
