import { pageMeta } from "../seo/meta.js";
import { breadcrumbSchema } from "../seo/schema.js";
import { breadcrumbs, faqList, sectionHead } from "../ui/components.js";
import { escapeAttr, escapeHtml } from "../ui/escape.js";
import { faqPageSchema } from "./schema-helpers.js";
import {
  PZ_B42_CATEGORIES,
  PZ_B42_LOCATIONS,
  PZ_B42_PRESET_ROUTES,
  PZ_B42_TOWNS,
} from "../data/pz-b42-locations.js";

const PATH = "/b42-map-project-zomboid";

const FAQS = [
  [
    "What new towns were added to the Project Zomboid Build 42 (B42) map?",
    "Build 42 expands western and southwestern Knox County with four major destinations: Echo Creek (the new low-population rural spawn town with a gas station diner and livestock farms), Irvington (a large farming and speedway hub with a gun club and livestock auction), Brandenburg (an Ohio River town featuring the PS Delilah riverboat and tornado-damaged district), and the heavily reworked Ekron featuring the multi-story Ekron Community College library.",
  ],
  [
    "Where is the best beginner spawn base on the B42 Project Zomboid map?",
    "For peaceful Build 42 survival and animal husbandry, Echo Creek Gas Station & Diner Base (3560, 10895) offers fuel pumps, upstairs living quarters, a B42 basement, and nearby creek fishing with low zombie density. For classic day-one weapon and tool tempo, Rosewood Fire Station (8135, 11740) remains the fastest opener thanks to tall perimeter fencing and immediate proximity to the Police Station.",
  ],
  [
    "How do I use the /teleportto X,Y,0 coordinates copied from this PZ interactive map?",
    "In a single-player debug session (-debug launch option) or a multiplayer server where you hold Admin privileges, open chat or the admin console and paste the copied command such as /teleportto 3560,10895,0. The third number (0) sets ground floor elevation; wait a moment for the Build 42 map cell and zombie population to stream in.",
  ],
  [
    "Where is Guns Unlimited and the best B42 firearms loot on the Knox County map?",
    "Guns Unlimited Mega-Store sits southwest of Echo Creek at (2815, 11790) along the highway toward Irvington. It holds one of the largest rifle and shotgun stockpiles in Build 42, guarded by extreme zombie density. Lower-risk alternatives include Rosewood Police Station (8070, 11735), Brandenburg Police & Fire Complex (2160, 6085), and Irvington Shooting Range (1840, 14560).",
  ],
  [
    "Where can I find B42 skill books, Blacksmithing manuals, and How to Use Generators?",
    "Ekron Community College & Library (715, 9765) is the single highest-density library in Build 42. For safer early-game book runs, target Riverside High School Library (6430, 5440), Irvington School & Public Library (2565, 13840), Brandenburg Downtown Bookshop & Post (2135, 6145), or Rosewood Bookstore (8340, 11590).",
  ],
  [
    "Can I save and share my custom Project Zomboid B42 spawn route with co-op friends?",
    "Yes. Click Add to Route on any location or load one of the three preset routes (Echo Creek Peaceful Farm Start, Rosewood Fire-Police Rush, or Irvington B42 Loot Run), then click Copy #b42= Share Link. Your exact route stops and selected pin are encoded directly in the URL hash with zero account required, or you can export a Markdown checklist or JSON file.",
  ],
];

function webAppSchema(site) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Project Zomboid Build 42 (B42) Interactive Map & Spawn Route Planner",
    url: `${site.origin}${PATH}`,
    description:
      "Interactive Project Zomboid Build 42 (B42) Knox County map covering Echo Creek, Irvington, Brandenburg, Ekron, Rosewood, Muldraugh, Riverside, West Point, March Ridge, and Louisville with coordinates, loot filters, /teleportto commands, and shareable spawn routes.",
    applicationCategory: "GameApplication",
    operatingSystem: "Web Browser",
    browserRequirements: "Requires JavaScript; runs 100% locally in desktop and mobile browsers.",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: site.origin,
      logo: {
        "@type": "ImageObject",
        url: `${site.origin}/apple-touch-icon.png`,
        width: 180,
        height: 180,
      },
    },
  };
}

function safeJsonForScript(data) {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function densityClass(density) {
  const key = String(density || "").toLowerCase();
  if (key === "low") return "pz-dens-low";
  if (key === "medium") return "pz-dens-med";
  if (key === "high") return "pz-dens-high";
  return "pz-dens-ext";
}

function townNameById(townId) {
  return PZ_B42_TOWNS.find((t) => t.id === townId)?.name || townId;
}

function catLabelById(catId) {
  return PZ_B42_CATEGORIES.find((c) => c.id === catId)?.label || catId;
}

function mapCoordX(x) {
  // Map Knox County X [0..15000] -> SVG [40..960]
  return Math.round((40 + (x / 15000) * 920) * 10) / 10;
}

function mapCoordY(y) {
  // Map Knox County Y [0..15500] -> SVG [30..610]
  return Math.round((30 + (y / 15500) * 580) * 10) / 10;
}

export function renderB42Map({ site }) {
  const fullTitle =
    "Project Zomboid B42 Interactive Map — Build 42 Locations, Coords & Spawn Planner";
  const meta = {
    ...pageMeta({
      site,
      title: fullTitle,
      description:
        "Interactive Project Zomboid Build 42 (B42) Knox County map with 45 Echo Creek, Irvington, Brandenburg, Ekron & Louisville coordinates, loot filters, /teleportto commands & spawn planner.",
      path: PATH,
    }),
    title: fullTitle,
  };

  const schema = [
    breadcrumbSchema(site, [
      { label: "Home", href: "/" },
      { label: "Project Zomboid B42 Map", href: PATH },
    ]),
    webAppSchema(site),
    faqPageSchema(FAQS),
  ];

  const initialLoc = PZ_B42_LOCATIONS[0];
  const b42NewCount = PZ_B42_LOCATIONS.filter((l) => l.b42New).length;

  const seedPayload = {
    categories: PZ_B42_CATEGORIES,
    towns: PZ_B42_TOWNS,
    locations: PZ_B42_LOCATIONS,
    presets: PZ_B42_PRESET_ROUTES,
  };

  // Pre-render static SVG pins so even before JS hydrates, the map shows full Knox County geography & pins.
  const townZonesSvg = PZ_B42_TOWNS.map((t) => {
    const cx = mapCoordX(t.x);
    const cy = mapCoordY(t.y);
    const cls = t.b42New ? "pz-zone pz-zone-b42" : "pz-zone";
    return `<g class="${cls}" data-pz-zone="${escapeAttr(t.id)}">
      <circle cx="${cx}" cy="${cy}" r="${t.id === "louisville" ? 56 : t.b42New ? 34 : 30}" class="pz-zone-ring"></circle>
      <text x="${cx}" y="${cy - (t.id === "louisville" ? 62 : 38)}" text-anchor="middle" class="pz-zone-label">${escapeHtml(t.name)}${t.b42New ? " ★" : ""}</text>
    </g>`;
  }).join("");

  const pinsSvg = PZ_B42_LOCATIONS.map((loc, idx) => {
    const cx = mapCoordX(loc.x);
    const cy = mapCoordY(loc.y);
    const active = idx === 0 ? " is-selected" : "";
    const b42Cls = loc.b42New ? " is-b42" : "";
    return `<g class="pz-pin pz-cat-${escapeAttr(loc.category)}${b42Cls}${active}" data-pz-pin="${escapeAttr(loc.id)}" tabindex="0" role="button" aria-label="${escapeAttr(`${loc.name} (${loc.x}, ${loc.y})`)}">
      <circle cx="${cx}" cy="${cy}" r="9" class="pz-pin-halo"></circle>
      <circle cx="${cx}" cy="${cy}" r="5.5" class="pz-pin-dot"></circle>
      <title>${escapeHtml(loc.name)} — ${escapeHtml(townNameById(loc.town))} (${loc.x}, ${loc.y})</title>
    </g>`;
  }).join("");

  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Project Zomboid B42 Map", href: PATH },
  ])}
  <p class="eyebrow">Project Zomboid Build 42 · Pure-browser interactive Knox County atlas</p>
  <h1>Project Zomboid Build 42 Interactive Map</h1>
  <p class="lede">Explore <strong>${PZ_B42_LOCATIONS.length} high-value Knox County B42 coordinates</strong> across <strong>Echo Creek</strong>, <strong>Irvington</strong>, <strong>Brandenburg</strong>, <strong>Ekron</strong>, and classic towns. Filter by loot type, zombie density, or <code>B42 New</code>, copy one-click <code>/teleportto</code> commands, and build a shareable <code>#b42=</code> spawn route.</p>
  <div class="row">
    <span class="badge">${PZ_B42_LOCATIONS.length} Verified B42 POIs</span>
    <span class="badge">${b42NewCount} Build 42 New Locations</span>
    <span class="badge">10 Knox County Towns</span>
    <span class="badge">Zero Login · 100% Browser</span>
  </div>
</div>

<section class="section-tight" id="pz-map-workbench"><div class="wrap">
  <div class="pz-app" data-pz-app>
    <script type="application/json" data-pz-seed>${safeJsonForScript(seedPayload)}</script>

    <div class="pz-controls-bar" aria-label="Map filters and search">
      <div class="pz-filter-row">
        <div class="field pz-search-field">
          <label for="pz-search">Search locations, loot, or coords</label>
          <input class="input" id="pz-search" data-pz-search type="search" placeholder="Echo Creek, Guns Unlimited, library, generator, 3560…" autocomplete="off">
        </div>
        <div class="field">
          <label for="pz-town-select">Town / Region</label>
          <select class="input" id="pz-town-select" data-pz-town>
            <option value="all">All 10 Knox County Towns (${PZ_B42_LOCATIONS.length})</option>
            ${PZ_B42_TOWNS.map(
              (t) =>
                `<option value="${escapeAttr(t.id)}">${escapeHtml(t.name)}${t.b42New ? " (B42 New)" : ""}</option>`,
            ).join("")}
          </select>
        </div>
        <div class="field">
          <label for="pz-density-select">Zombie Density</label>
          <select class="input" id="pz-density-select" data-pz-density>
            <option value="all">All Densities</option>
            <option value="Low">Low (Beginner Safe)</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Extreme">Extreme (Endgame)</option>
          </select>
        </div>
        <div class="pz-b42-toggle-wrap">
          <label class="pz-check-pill">
            <input type="checkbox" data-pz-b42-only>
            <span>B42 New Only (${b42NewCount})</span>
          </label>
        </div>
      </div>

      <div class="pz-cat-chips" role="group" aria-label="Filter by loot category">
        <button type="button" class="btn btn-sm is-active" data-pz-cat="all" aria-pressed="true">All Loot (${PZ_B42_LOCATIONS.length})</button>
        ${PZ_B42_CATEGORIES.map(
          (cat) =>
            `<button type="button" class="btn btn-sm" data-pz-cat="${escapeAttr(cat.id)}" aria-pressed="false"><span class="pz-swatch pz-sw-${escapeAttr(cat.id)}" aria-hidden="true"></span>${escapeHtml(cat.label)}</button>`,
        ).join("")}
      </div>
    </div>

    <div class="pz-workbench-grid">
      <div class="pz-map-card">
        <div class="pz-map-toolbar">
          <div class="pz-map-meta">
            <strong data-pz-visible-count>Showing ${PZ_B42_LOCATIONS.length} of ${PZ_B42_LOCATIONS.length} locations</strong>
            <span class="mono small muted" data-pz-cursor-coords>Cursor: X 3560 · Y 10895</span>
          </div>
          <div class="pz-zoom-group" role="group" aria-label="Map zoom controls">
            <button type="button" class="btn btn-sm" data-pz-zoom-in aria-label="Zoom in">+ Zoom In</button>
            <button type="button" class="btn btn-sm" data-pz-zoom-out aria-label="Zoom out">− Zoom Out</button>
            <button type="button" class="btn btn-sm" data-pz-zoom-reset>Reset 1×</button>
            <span class="badge mono" data-pz-zoom-label>1.0×</span>
          </div>
        </div>

        <div class="pz-svg-stage" data-pz-stage>
          <svg class="pz-svg" data-pz-svg viewBox="0 0 1000 640" role="img" aria-label="Interactive Project Zomboid Build 42 Knox County Map">
            <rect x="0" y="0" width="1000" height="640" class="pz-bg-rect"></rect>
            <!-- Coordinate Grid (every 2500 tiles) -->
            <g class="pz-grid-lines" aria-hidden="true">
              <line x1="40" y1="30" x2="40" y2="610"></line>
              <line x1="193" y1="30" x2="193" y2="610"></line>
              <line x1="347" y1="30" x2="347" y2="610"></line>
              <line x1="500" y1="30" x2="500" y2="610"></line>
              <line x1="653" y1="30" x2="653" y2="610"></line>
              <line x1="807" y1="30" x2="807" y2="610"></line>
              <line x1="960" y1="30" x2="960" y2="610"></line>
              <line x1="40" y1="30" x2="960" y2="30"></line>
              <line x1="40" y1="124" x2="960" y2="124"></line>
              <line x1="40" y1="217" x2="960" y2="217"></line>
              <line x1="40" y1="311" x2="960" y2="311"></line>
              <line x1="40" y1="404" x2="960" y2="404"></line>
              <line x1="40" y1="498" x2="960" y2="498"></line>
              <line x1="40" y1="591" x2="960" y2="591"></line>
            </g>
            <!-- Axis labels -->
            <g class="pz-axis-labels" aria-hidden="true">
              <text x="44" y="22">X:0</text>
              <text x="193" y="22" text-anchor="middle">2500</text>
              <text x="347" y="22" text-anchor="middle">5000</text>
              <text x="500" y="22" text-anchor="middle">7500</text>
              <text x="653" y="22" text-anchor="middle">10000</text>
              <text x="807" y="22" text-anchor="middle">12500</text>
              <text x="956" y="22" text-anchor="end">15000</text>
              <text x="10" y="128">Y:2.5k</text>
              <text x="10" y="221">5k</text>
              <text x="10" y="315">7.5k</text>
              <text x="10" y="408">10k</text>
              <text x="10" y="502">12.5k</text>
              <text x="10" y="595">15k</text>
            </g>
            <!-- Ohio River -->
            <path class="pz-river" d="M 40 285 Q 170 230 280 238 T 490 218 T 740 278 T 812 140 T 940 48"></path>
            <text x="295" y="216" class="pz-river-label">Ohio River</text>
            <!-- Major Knox Highways -->
            <g class="pz-highways" aria-hidden="true">
              <!-- Louisville -> West Point -> Muldraugh -> Rosewood / March Ridge -->
              <path d="M 818 115 L 810 185 L 774 286 L 696 392 L 693 426 L 656 508"></path>
              <!-- West Point -> Riverside -> Brandenburg -->
              <path d="M 774 286 L 664 278 L 432 232 L 172 256"></path>
              <!-- Rosewood -> Echo Creek -> Irvington -->
              <path d="M 538 464 L 259 439 L 214 472 L 185 556"></path>
              <!-- Brandenburg -> Ekron -> Echo Creek -->
              <path d="M 172 256 L 88 395 L 259 439"></path>
              <!-- Muldraugh -> Rosewood -->
              <path d="M 693 426 L 538 464"></path>
            </g>
            <!-- Town Zones -->
            <g data-pz-zones>${townZonesSvg}</g>
            <!-- Active Spawn Route Polyline -->
            <g data-pz-route-layer></g>
            <!-- Interactive POI Pins -->
            <g data-pz-pins>${pinsSvg}</g>
          </svg>
        </div>

        <div class="pz-map-legend">
          <span><i class="pz-swatch pz-sw-safehouse"></i>Safehouse</span>
          <span><i class="pz-swatch pz-sw-guns"></i>Guns &amp; Ammo</span>
          <span><i class="pz-swatch pz-sw-books"></i>Books &amp; VHS</span>
          <span><i class="pz-swatch pz-sw-medical"></i>Medical</span>
          <span><i class="pz-swatch pz-sw-tools"></i>Tools &amp; Gen</span>
          <span><i class="pz-swatch pz-sw-farming"></i>Farming &amp; Livestock</span>
          <span class="muted">★ = Build 42 New Town · Drag map to pan · Click any pin</span>
        </div>
      </div>

      <aside class="pz-side">
        <div class="pz-card pz-inspector" data-pz-inspector aria-live="polite">
          <div class="pz-card-head">
            <div>
              <p class="card-kicker" data-pz-detail-town>${escapeHtml(townNameById(initialLoc.town))} · ${escapeHtml(catLabelById(initialLoc.category))}</p>
              <h2 data-pz-detail-name>${escapeHtml(initialLoc.name)}</h2>
            </div>
            <span class="badge ${densityClass(initialLoc.density)}" data-pz-detail-density>${escapeHtml(initialLoc.density)} Density</span>
          </div>

          <div class="pz-coord-strip">
            <code class="mono" data-pz-detail-coords>X: ${initialLoc.x} · Y: ${initialLoc.y} · Z: 0</code>
            <span class="badge badge-live" data-pz-detail-b42>${initialLoc.b42New ? "B42 New" : "Classic + B42"}</span>
          </div>

          <div class="pz-attr-row" data-pz-detail-attrs>
            ${initialLoc.attrs.map((attr) => `<span class="badge">${escapeHtml(attr)}</span>`).join("")}
          </div>

          <div class="pz-detail-copy">
            <p><strong>Loot highlights:</strong> <span data-pz-detail-loot>${escapeHtml(initialLoc.loot)}</span></p>
            <p class="small muted"><strong>Survival tip:</strong> <span data-pz-detail-tip>${escapeHtml(initialLoc.tip)}</span></p>
          </div>

          <div class="pz-cmd-box">
            <span class="tiny muted">Admin / Debug Teleport Command</span>
            <code class="mono" data-pz-detail-tp>/teleportto ${initialLoc.x},${initialLoc.y},0</code>
          </div>

          <div class="pz-btn-group">
            <button type="button" class="btn btn-primary btn-sm" data-pz-copy-tp>Copy /teleportto</button>
            <button type="button" class="btn btn-sm" data-pz-toggle-route>Add to Spawn Route</button>
            <button type="button" class="btn btn-sm" data-pz-focus-pin>Center on Map</button>
          </div>
          <p class="small pz-status" data-pz-status role="status" aria-live="polite"></p>
        </div>

        <div class="pz-card pz-route-card" data-pz-route-panel>
          <div class="pz-card-head">
            <div>
              <h3>My B42 Spawn Route</h3>
              <p class="tiny muted" data-pz-route-meta>0 stops selected · Pick a preset or click Add to Spawn Route</p>
            </div>
            <button type="button" class="btn btn-sm" data-pz-route-clear>Clear</button>
          </div>

          <div class="pz-presets" role="group" aria-label="B42 starter route presets">
            ${PZ_B42_PRESET_ROUTES.map(
              (preset) =>
                `<button type="button" class="btn btn-sm" data-pz-preset="${escapeAttr(preset.id)}">${escapeHtml(preset.name)}</button>`,
            ).join("")}
          </div>

          <ol class="pz-route-list" data-pz-route-list></ol>

          <div class="pz-btn-group">
            <button type="button" class="btn btn-primary btn-sm" data-pz-copy-md>Copy Markdown</button>
            <button type="button" class="btn btn-sm" data-pz-export-json>Export JSON</button>
            <button type="button" class="btn btn-sm" data-pz-copy-share>Copy #b42= Link</button>
          </div>
        </div>
      </aside>
    </div>

    <div class="pz-list-section">
      <div class="pz-card-head">
        <div>
          <h2>Matching Build 42 Locations</h2>
          <p class="small muted">Click any card to inspect coordinates, highlight it on the Knox County map, or add it to your route.</p>
        </div>
        <span class="badge" data-pz-list-count>${PZ_B42_LOCATIONS.length} locations</span>
      </div>
      <div class="pz-loc-grid" data-pz-loc-grid>
        ${PZ_B42_LOCATIONS.slice(0, 12)
          .map(
            (loc) => `<article class="pz-loc-card" data-pz-card="${escapeAttr(loc.id)}">
          <div class="between">
            <span class="tiny muted">${escapeHtml(townNameById(loc.town))}</span>
            <span class="badge ${densityClass(loc.density)}">${escapeHtml(loc.density)}</span>
          </div>
          <h3>${escapeHtml(loc.name)}</h3>
          <p class="mono tiny muted">X: ${loc.x} · Y: ${loc.y}${loc.b42New ? " · B42 New" : ""}</p>
          <p class="small muted">${escapeHtml(loc.loot)}</p>
        </article>`,
          )
          .join("")}
      </div>
    </div>
  </div>
</div></section>

<section class="section-tight" id="b42-towns"><div class="wrap">
  ${sectionHead({
    eyebrow: "Build 42 Expansion Guide",
    title: "Knox County B42 towns & new region comparison",
    description:
      "Compare Build 42's four new or reworked western towns (Echo Creek, Irvington, Brandenburg, Ekron) against the six classic Knox County spawns.",
  })}
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th scope="col">Town</th>
          <th scope="col">Build 42 Status</th>
          <th scope="col">Spawn?</th>
          <th scope="col">Zombie Density</th>
          <th scope="col">Best Starter Base</th>
          <th scope="col">Signature Loot &amp; B42 Role</th>
        </tr>
      </thead>
      <tbody>
        ${PZ_B42_TOWNS.map(
          (t) => `<tr>
          <th scope="row">${escapeHtml(t.name)}</th>
          <td>${t.b42New ? "<strong>B42 New / Reworked</strong>" : "Classic + Basements"}</td>
          <td>${t.spawnable ? "Yes" : "Travel Target"}</td>
          <td><span class="badge ${densityClass(t.density)}">${escapeHtml(t.density)}</span></td>
          <td class="mono small">${escapeHtml(t.bestBase)}</td>
          <td>${escapeHtml(t.keyLoot)}</td>
        </tr>`,
        ).join("")}
      </tbody>
    </table>
  </div>
  <p class="table-hint">Swipe horizontally on mobile to compare every Knox County town.</p>
</div></section>

<section class="section-tight" id="b42-coordinates-index"><div class="wrap">
  ${sectionHead({
    eyebrow: "Complete Reference Index",
    title: "Top Project Zomboid Build 42 coordinates & /teleportto index",
    description:
      "Full crawlable coordinate sheet for high-priority B42 safehouses, gun stores, libraries, livestock yards, and generator warehouses.",
  })}
  <div class="table-wrap table-bounded">
    <table>
      <thead>
        <tr>
          <th scope="col">Location</th>
          <th scope="col">Town</th>
          <th scope="col">Category</th>
          <th scope="col">Coords (X, Y)</th>
          <th scope="col">Density</th>
          <th scope="col">Teleport Command</th>
        </tr>
      </thead>
      <tbody>
        ${PZ_B42_LOCATIONS.map(
          (loc) => `<tr>
          <th scope="row">${escapeHtml(loc.name)}${loc.b42New ? " <span class=\"badge\">B42</span>" : ""}</th>
          <td>${escapeHtml(townNameById(loc.town))}</td>
          <td>${escapeHtml(catLabelById(loc.category))}</td>
          <td class="num">${loc.x}, ${loc.y}</td>
          <td>${escapeHtml(loc.density)}</td>
          <td class="mono small">/teleportto ${loc.x},${loc.y},0</td>
        </tr>`,
        ).join("")}
      </tbody>
    </table>
  </div>
  <p class="table-hint">Swipe horizontally on mobile to copy full teleport commands.</p>
</div></section>

<section class="section-tight" id="b42-faq"><div class="wrap">
  ${sectionHead({
    eyebrow: "Survivor FAQ",
    title: "Project Zomboid Build 42 Interactive Map FAQ",
  })}
  ${faqList(FAQS, { id: "pz-b42-faq-list" })}
</div></section>

<section class="section-tight"><div class="wrap">
  <div class="cta-band">
    <div>
      <h2>Rank your favorite Project Zomboid spawns, weapons &amp; traits</h2>
      <p>Turn your survival strategy into a shareable S–F tier list PNG in our free browser maker — zero account required.</p>
    </div>
    <div class="row">
      <a class="btn" href="/tier-list-maker">Open Tier List Maker</a>
      <a class="btn btn-ghost" href="/tier-lists/gaming">Browse Gaming Tier Lists</a>
    </div>
  </div>
</div></section>
`;

  return {
    meta,
    schema,
    body,
    includePzB42Map: true,
    publicCacheable: true,
  };
}
