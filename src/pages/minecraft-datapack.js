import { pageMeta } from "../seo/meta.js";
import { breadcrumbSchema, webAppSchema } from "../seo/schema.js";
import { breadcrumbs, ctaBand, faqList, sectionHead } from "../ui/components.js";
import { faqPageSchema } from "./schema-helpers.js";

const PATH = "/minecraft-datapack-maker";

const FAQS = [
  [
    "What Minecraft versions does this datapack maker support?",
    "It generates valid packs for Minecraft Java Edition 1.21.4 (pack_format 61), 1.21–1.21.1 (pack_format 48), 1.20.4 (pack_format 26), 1.20.1 (pack_format 15), and 1.19.4 (pack_format 12). When you choose 1.21 or newer, the tool automatically switches folder names from plural (functions/, recipes/, advancements/) to Mojang's required singular paths (function/, recipe/, advancement/).",
  ],
  [
    "How do I install the downloaded datapack ZIP in Minecraft?",
    "Download the .zip file, open your world folder (.minecraft/saves/<YourWorld>/datapacks/), and drop the ZIP straight inside—no unzipping required. In-game, run /reload and check /datapack list to confirm it is enabled.",
  ],
  [
    "Is this Minecraft datapack generator free and safe?",
    "Yes. Everything runs locally in your browser using pure JavaScript. No account is needed, there are no watermarks or locked exports, and every generated .mcfunction and JSON file is readable in the live inspector before you download.",
  ],
  [
    "Why did my old 1.20 datapack stop working in Minecraft 1.21?",
    "In Minecraft 1.21 (pack_format 48+), Mojang renamed several data folders to singular names: functions became function, recipes became recipe, loot_tables became loot_table, and advancements became advancement. This maker automatically formats both the folder structure and recipe JSON schema for the version you select.",
  ],
  [
    "Can I add both custom crafting recipes and mcfunction commands in one pack?",
    "Yes. A single download bundles pack.mcmeta, minecraft:load and minecraft:tick tags, your load.mcfunction and tick.mcfunction scripts, an optional custom 3×3 crafting recipe, and an optional custom advancement.",
  ],
];

export function renderMinecraftDatapackMaker({ site }) {
  const meta = pageMeta({
    site,
    title: "Minecraft Datapack Maker — Free Online 1.21.4 ZIP Generator",
    description:
      "Build a Minecraft Java Edition datapack in your browser. Supports 1.21.4–1.19.4, 3×3 crafting recipes, mcfunctions, advancements, and instant .zip export.",
    path: PATH,
  });

  const schema = [
    breadcrumbSchema(site, [
      { label: "Home", href: "/" },
      { label: "Minecraft datapack maker", href: PATH },
    ]),
    webAppSchema(site, { name: "Minecraft Datapack Maker", path: PATH }),
    faqPageSchema(FAQS),
  ];

  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Minecraft datapack maker", href: PATH },
  ])}
  <p class="eyebrow">Free browser Minecraft Java tool</p>
  <h1>Minecraft Datapack Maker</h1>
  <p class="lede">Generate a ready-to-play Minecraft Java Edition datapack (.zip) in seconds. Pick your game version (1.21.4 down to 1.19.4), load a starter template or craft custom 3×3 recipes, functions, and advancements, inspect every file live, and download with zero sign-up.</p>
  <div class="row">
    <span class="badge">MC 1.21.4 – 1.19.4</span>
    <span class="badge">Auto 1.21+ folder names</span>
    <span class="badge">3×3 recipe builder</span>
    <span class="badge">Instant .zip export</span>
  </div>
  <div class="hero-actions">
    <a class="btn btn-primary" href="#datapack-studio">Build datapack</a>
    <a class="btn" href="/tier-lists/gaming">Browse gaming tier lists</a>
  </div>
</div>

<section class="section-tight" id="datapack-studio"><div class="wrap">
  ${sectionHead({
    eyebrow: "Interactive datapack builder",
    title: "Configure pack metadata, recipes, functions & download .zip",
    description:
      "Start with a one-click preset or edit any field below. Folder structure (function/ vs functions/) and pack_format update automatically when you switch Minecraft versions.",
  })}

  <div class="dp-studio" data-datapack-studio>
    <div class="dp-presets" role="group" aria-label="Starter datapack presets">
      <span class="dp-preset-label">Starter presets:</span>
      <button type="button" class="btn btn-sm is-active" data-dp-preset="one_player_sleep">One-Player Sleep</button>
      <button type="button" class="btn btn-sm" data-dp-preset="starter_kit">Starter Survival Kit</button>
      <button type="button" class="btn btn-sm" data-dp-preset="op_recipe">Custom Crafting Recipe</button>
      <button type="button" class="btn btn-sm" data-dp-preset="welcome_buffs">Welcome Title + Haste</button>
      <button type="button" class="btn btn-sm" data-dp-preset="blank">Blank Pack</button>
    </div>

    <div class="dp-grid">
      <div class="dp-left">
        <div class="dp-card">
          <h3>1. Pack metadata &amp; Minecraft version</h3>
          <div class="dp-form-row">
            <div class="field">
              <label for="dp-namespace">Namespace (lowercase, no spaces)</label>
              <input class="input" id="dp-namespace" data-dp-namespace value="my_pack" maxlength="32" pattern="[a-z0-9_.-]+">
            </div>
            <div class="field">
              <label for="dp-version">Minecraft Java version</label>
              <select class="input" id="dp-version" data-dp-version>
                <option value="61" selected>1.21.4 (pack_format 61 · singular folders)</option>
                <option value="48">1.21 / 1.21.1 (pack_format 48 · singular folders)</option>
                <option value="26">1.20.4 (pack_format 26 · plural folders)</option>
                <option value="15">1.20.1 (pack_format 15 · plural folders)</option>
                <option value="12">1.19.4 (pack_format 12 · plural folders)</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label for="dp-desc">Pack description (shown in /datapack list)</label>
            <input class="input" id="dp-desc" data-dp-desc value="One-player sleep utility datapack built with tier-list.org" maxlength="140">
          </div>
        </div>

        <div class="dp-card">
          <h3>2. Functions (load.mcfunction &amp; tick.mcfunction)</h3>
          <div class="field">
            <label for="dp-load">load.mcfunction (runs once on /reload or world join)</label>
            <textarea class="input dp-code" id="dp-load" data-dp-load rows="4"></textarea>
          </div>
          <div class="field">
            <label for="dp-tick">tick.mcfunction (runs 20× per second — keep lightweight)</label>
            <textarea class="input dp-code" id="dp-tick" data-dp-tick rows="4"></textarea>
          </div>
        </div>

        <div class="dp-card">
          <div class="dp-card-head">
            <h3>3. Optional 3×3 crafting recipe</h3>
            <label class="dp-toggle"><input type="checkbox" data-dp-recipe-enabled checked> Include custom recipe</label>
          </div>
          <div class="dp-recipe-wrap" data-dp-recipe-panel>
            <div class="dp-form-row">
              <div class="field">
                <label for="dp-recipe-name">Recipe ID</label>
                <input class="input" id="dp-recipe-name" data-dp-recipe-name value="enchanted_apple" maxlength="40">
              </div>
              <div class="field">
                <label for="dp-recipe-result">Output item ID</label>
                <input class="input" id="dp-recipe-result" data-dp-recipe-result value="minecraft:enchanted_golden_apple" maxlength="64">
              </div>
              <div class="field">
                <label for="dp-recipe-count">Count</label>
                <input class="input" id="dp-recipe-count" data-dp-recipe-count type="number" min="1" max="64" value="1">
              </div>
            </div>
            <p class="small muted">Click or edit any of the 9 crafting slots (leave empty for air). Use valid Minecraft item IDs like <code>minecraft:gold_block</code> or <code>minecraft:apple</code>.</p>
            <div class="dp-craft-grid" data-dp-craft-grid>
              <input class="input dp-slot" data-dp-slot="0" aria-label="Row 1 Column 1" placeholder="empty">
              <input class="input dp-slot" data-dp-slot="1" aria-label="Row 1 Column 2" placeholder="empty">
              <input class="input dp-slot" data-dp-slot="2" aria-label="Row 1 Column 3" placeholder="empty">
              <input class="input dp-slot" data-dp-slot="3" aria-label="Row 2 Column 1" placeholder="empty">
              <input class="input dp-slot" data-dp-slot="4" aria-label="Row 2 Column 2" placeholder="empty">
              <input class="input dp-slot" data-dp-slot="5" aria-label="Row 2 Column 3" placeholder="empty">
              <input class="input dp-slot" data-dp-slot="6" aria-label="Row 3 Column 1" placeholder="empty">
              <input class="input dp-slot" data-dp-slot="7" aria-label="Row 3 Column 2" placeholder="empty">
              <input class="input dp-slot" data-dp-slot="8" aria-label="Row 3 Column 3" placeholder="empty">
            </div>
          </div>
        </div>

        <div class="dp-card">
          <div class="dp-card-head">
            <h3>4. Optional welcome advancement</h3>
            <label class="dp-toggle"><input type="checkbox" data-dp-adv-enabled checked> Include advancement</label>
          </div>
          <div class="dp-form-row" data-dp-adv-panel>
            <div class="field">
              <label for="dp-adv-title">Advancement title</label>
              <input class="input" id="dp-adv-title" data-dp-adv-title value="Datapack Installed!" maxlength="60">
            </div>
            <div class="field">
              <label for="dp-adv-icon">Icon item ID</label>
              <input class="input" id="dp-adv-icon" data-dp-adv-icon value="minecraft:red_bed" maxlength="60">
            </div>
          </div>
          <div class="field" data-dp-adv-desc-wrap>
            <label for="dp-adv-desc">Advancement description</label>
            <input class="input" id="dp-adv-desc" data-dp-adv-desc value="One-player sleep is now active in this world." maxlength="120">
          </div>
        </div>
      </div>

      <aside class="dp-right">
        <div class="dp-card dp-sticky">
          <div class="dp-card-head">
            <h3>Generated pack preview</h3>
            <span class="badge" data-dp-file-count>0 files</span>
          </div>
          <p class="small muted">Inspect every file before exporting. Drop the downloaded ZIP straight into <code>saves/&lt;world&gt;/datapacks/</code> and run <code>/reload</code>.</p>
          <div class="dp-actions">
            <button type="button" class="btn btn-primary" data-dp-download>Download Datapack (.zip)</button>
            <button type="button" class="btn" data-dp-copy-file>Copy active file</button>
          </div>
          <div class="dp-tree" data-dp-tree role="tablist" aria-label="Generated datapack files"></div>
          <div class="dp-preview-head">
            <code data-dp-active-path>pack.mcmeta</code>
          </div>
          <pre class="dp-preview-code" data-dp-preview-code></pre>
        </div>
      </aside>
    </div>
  </div>
</div></section>

<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "Version compatibility cheat sheet",
    title: "Minecraft 1.21+ datapack folder changes handled automatically",
    description:
      "Mojang's 1.21 update broke thousands of legacy datapack generators by renaming plural folders to singular names and replacing recipe result.item with result.id. This maker handles both automatically.",
  })}
  <div class="dp-table-wrap">
    <table class="dp-table">
      <thead>
        <tr>
          <th>Minecraft Version</th>
          <th>pack_format</th>
          <th>Functions folder</th>
          <th>Recipes folder</th>
          <th>Recipe output field</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>1.21.4</td><td><code>61</code></td><td><code>function/</code></td><td><code>recipe/</code></td><td><code>result.id</code></td></tr>
        <tr><td>1.21 / 1.21.1</td><td><code>48</code></td><td><code>function/</code></td><td><code>recipe/</code></td><td><code>result.id</code></td></tr>
        <tr><td>1.20.4</td><td><code>26</code></td><td><code>functions/</code></td><td><code>recipes/</code></td><td><code>result.item</code></td></tr>
        <tr><td>1.20.1</td><td><code>15</code></td><td><code>functions/</code></td><td><code>recipes/</code></td><td><code>result.item</code></td></tr>
        <tr><td>1.19.4</td><td><code>12</code></td><td><code>functions/</code></td><td><code>recipes/</code></td><td><code>result.item</code></td></tr>
      </tbody>
    </table>
  </div>
</div></section>

<section class="section-tight" id="faq"><div class="wrap">
  ${sectionHead({
    eyebrow: "Questions",
    title: "Minecraft datapack maker FAQ",
  })}
  ${faqList(FAQS)}
</div></section>

<section class="section-tight"><div class="wrap">
  ${ctaBand({
    eyebrow: "More gaming tools",
    title: "Rank your favorite Minecraft mobs, biomes, or mods next",
    copy: "Create a shareable S–F tier list or 3×3 alignment chart right in your browser with free PNG export.",
    primary: { label: "Open Tier List Maker", href: "/tier-list-maker" },
    secondary: { label: "Browse Gaming Tier Lists", href: "/tier-lists/gaming" },
  })}
</div></section>
`;

  return {
    meta,
    schema,
    body,
    includeDatapack: true,
    publicCacheable: true,
  };
}
