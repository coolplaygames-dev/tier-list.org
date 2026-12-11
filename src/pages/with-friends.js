import { pageMeta } from "../seo/meta.js";
import { breadcrumbSchema, webAppSchema } from "../seo/schema.js";
import { breadcrumbs, ctaBand, faqList, sectionHead } from "../ui/components.js";
import { faqPageSchema } from "./schema-helpers.js";

const PATH = "/with-friends";

const FAQS = [
  [
    "How does Tier List With Friends work?",
    "Create a board in 10 seconds with your name and a theme (2026 Holiday Picks, 2026 Year Wrapped, 2027 New Year Predictions, or a custom friend group topic). Share one link or Board Code in your group chat. Each friend ranks 1 to 3 items into S through F tiers with a short hot-take note.",
  ],
  [
    "Do my friends need an account or an app to rank?",
    "No. Everything runs right in your phone or desktop browser with zero sign-up and zero download. Your board state travels inside your share link and short Board Code.",
  ],
  [
    "What if Snapchat, TikTok, or Instagram blocks my link?",
    "Tap Save 9:16 Story Card to export a vertical poster stamped with your Board Code. Friends who see it on Snapchat Story, TikTok, or Instagram can open tier-list.org/with-friends and paste the Board Code to jump straight into your board.",
  ],
  [
    "How many items can each friend rank on one board?",
    "Each friend picks 1 to 3 items per pass (S, A, B, C, D, or F) with an optional 120-character note, so filling an entire 12-item board naturally pulls in your whole group chat instead of one person doing everything.",
  ],
  [
    "Can I export my group tier list in crisp 4K without watermarks?",
    "Free 9:16 Story PNG exports work right on this page. If you want ultra-sharp 4K landscape posters for YouTube thumbnails, printouts, or group keepsakes, open our 4K Tier List Export tool.",
  ],
];

export function renderWithFriends({ site }) {
  const meta = pageMeta({
    site,
    title: "Tier List With Friends — Free 2026 Holiday & Group Ranking Maker",
    description:
      "Make a shared S-to-F tier list your friends fill in 10 seconds. Pick 2026 Holiday, Year Wrapped, New Year, or custom themes, share one link or code, and export a 9:16 Story card.",
    path: PATH,
  });

  const schema = [
    breadcrumbSchema(site, [
      { label: "Home", href: "/" },
      { label: "Tier List With Friends", href: PATH },
    ]),
    webAppSchema(site, { name: "Tier List With Friends", path: PATH }),
    faqPageSchema(FAQS),
  ];

  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Tier List With Friends", href: PATH },
  ])}
  <p class="eyebrow">Free browser multiplayer tier list · No app · No sign-up</p>
  <h1>Tier List With Friends</h1>
  <p class="lede">Start an S-to-F tier list in 10 seconds and drop one link in your group chat. Each friend ranks 1 to 3 items with a hot-take note, automatically starts their own board for a rematch, and exports a 9:16 Story card for Snapchat, Instagram, or TikTok.</p>
  <div class="row">
    <span class="badge">2026 Holiday &amp; Wrapped</span>
    <span class="badge">1–3 picks per friend</span>
    <span class="badge">9:16 Story card + Board Code</span>
    <span class="badge">Zero sign-up</span>
  </div>
</div>

<section class="section-tight" id="wf-studio"><div class="wrap">
  <div class="wf-app" data-wf-app>
    <div class="wf-banner" data-wf-host-banner hidden></div>

    <div class="wf-presets" role="group" aria-label="Theme presets">
      <span class="wf-preset-label">Pick a 2026–2027 theme:</span>
      <button type="button" class="btn btn-sm is-active" data-wf-preset="holiday_2026" aria-pressed="true">Holiday &amp; Christmas 2026</button>
      <button type="button" class="btn btn-sm" data-wf-preset="wrapped_2026" aria-pressed="false">2026 Year Wrapped</button>
      <button type="button" class="btn btn-sm" data-wf-preset="new_year_2027" aria-pressed="false">2027 New Year Picks</button>
      <button type="button" class="btn btn-sm" data-wf-preset="friend_group" aria-pressed="false">Custom Friend Group</button>
    </div>

    <div class="wf-grid">
      <div class="wf-col">
        <div class="wf-card">
          <div class="wf-card-head">
            <h2 data-wf-board-heading>Holiday &amp; Christmas 2026</h2>
            <span class="badge" data-wf-progress>0 / 12 ranked</span>
          </div>
          <p class="small muted" data-wf-board-sub>Every friend ranks 1–3 picks so your whole group chat shapes the final S-to-F board.</p>

          <div class="wf-tiers" data-wf-tiers aria-live="polite">
            <div class="wf-tier-row"><span class="wf-tier-label t-s">S</span><div class="wf-tier-items" data-wf-tier-list="S"></div></div>
            <div class="wf-tier-row"><span class="wf-tier-label t-a">A</span><div class="wf-tier-items" data-wf-tier-list="A"></div></div>
            <div class="wf-tier-row"><span class="wf-tier-label t-b">B</span><div class="wf-tier-items" data-wf-tier-list="B"></div></div>
            <div class="wf-tier-row"><span class="wf-tier-label t-c">C</span><div class="wf-tier-items" data-wf-tier-list="C"></div></div>
            <div class="wf-tier-row"><span class="wf-tier-label t-d">D</span><div class="wf-tier-items" data-wf-tier-list="D"></div></div>
            <div class="wf-tier-row"><span class="wf-tier-label t-f">F</span><div class="wf-tier-items" data-wf-tier-list="F"></div></div>
          </div>

          <div class="wf-notes-wrap" data-wf-notes-wrap hidden>
            <h3>Friend hot takes</h3>
            <ul class="wf-notes-list" data-wf-notes-list></ul>
          </div>
        </div>

        <div class="wf-card" data-wf-rank-card>
          <h3 data-wf-rank-title>Add your picks (1–3 items)</h3>
          <div class="wf-form-row">
            <div class="field">
              <label for="wf-player-name">Your name (friends see this)</label>
              <input class="input" id="wf-player-name" data-wf-player-name maxlength="20" placeholder="e.g. Maya" autocomplete="nickname">
            </div>
            <div class="field">
              <label for="wf-tier-select">Tier</label>
              <select class="input" id="wf-tier-select" data-wf-tier-select>
                <option value="S">S — Iconic</option>
                <option value="A">A — Great</option>
                <option value="B">B — Solid</option>
                <option value="C">C — Mid</option>
                <option value="D">D — Rough</option>
                <option value="F">F — Instant Skip</option>
              </select>
            </div>
            <div class="field" data-wf-unlock-wrap>
              <label for="wf-unlock-select">Hot-take reveal timing</label>
              <select class="input" id="wf-unlock-select" data-wf-unlock-select>
                <option value="now">Instant live notes</option>
                <option value="dec25">Seal notes until Dec 25</option>
                <option value="jan1">Seal notes until Jan 1, 2027</option>
              </select>
            </div>
          </div>

          <div class="field">
            <label for="wf-item-select">Pick an unranked item (or type your own below)</label>
            <select class="input" id="wf-item-select" data-wf-item-select></select>
          </div>

          <div class="field">
            <label for="wf-custom-item">Or add a custom item (optional)</label>
            <input class="input" id="wf-custom-item" data-wf-custom-item maxlength="36" placeholder="e.g. Midnight Waffle Run">
          </div>

          <div class="field">
            <label for="wf-note">Short hot-take note (optional, max 120 chars)</label>
            <input class="input" id="wf-note" data-wf-note maxlength="120" placeholder="Defend your ranking in one line...">
          </div>

          <label class="wf-check" for="wf-make-mine">
            <input type="checkbox" id="wf-make-mine" data-wf-make-mine checked>
            <span data-wf-make-mine-label>Also start my own Friends Tier List link so friends can rank mine back</span>
          </label>

          <div class="wf-actions">
            <button type="button" class="btn btn-primary" data-wf-add-pick>Lock my pick onto the board</button>
            <button type="button" class="btn" data-wf-new-board>Start fresh board</button>
          </div>
          <p class="small muted wf-status" data-wf-status role="status"></p>
        </div>
      </div>

      <aside class="wf-col">
        <div class="wf-card wf-sticky">
          <h3>Share &amp; invite friends</h3>
          <p class="small muted" data-wf-share-hint>Send your board link to 2–3 group chats so friends fill the remaining tiers.</p>

          <button type="button" class="btn btn-primary wf-wide" data-wf-send-back hidden>Send your board back</button>

          <div class="wf-code-pill">
            <span class="small muted">Board Code (if Snap/TikTok blocks links):</span>
            <code class="wf-code-value" data-wf-board-code></code>
          </div>

          <div class="wf-actions">
            <button type="button" class="btn btn-primary" data-wf-share-native>Share link</button>
            <button type="button" class="btn" data-wf-copy-link>Copy link + code</button>
            <button type="button" class="btn" data-wf-download-story>Save 9:16 Story PNG</button>
          </div>

          <p class="small muted wf-inapp" data-wf-inapp-hint hidden>In Instagram, TikTok, or Snapchat? If a button does nothing, tap ••• and choose Open in browser.</p>

          <div class="wf-code-redeem">
            <label for="wf-code-input">Open a friend’s board with a code</label>
            <div class="wf-code-row">
              <input class="input" id="wf-code-input" data-wf-code-input maxlength="240" placeholder="Paste Board Code here">
              <button type="button" class="btn" data-wf-load-code>Open</button>
            </div>
            <p class="small muted wf-code-msg" data-wf-code-msg role="status"></p>
          </div>

          <div class="wf-circle" data-wf-circle hidden>
            <h3>Rank their friends’ boards too</h3>
            <p class="small muted">Your name is saved, so adding a pick takes 10 seconds.</p>
            <div class="wf-circle-list" data-wf-circle-list></div>
          </div>

          <p class="small muted wf-bookmark">Lost your board? Search <strong>tier-list.org</strong> and open Tier List With Friends.</p>
        </div>
      </aside>
    </div>
  </div>
</div></section>

<section class="section-tight" id="how-it-works"><div class="wrap">
  ${sectionHead({
    eyebrow: "Built for group chats & Stories",
    title: "Four steps from one link to a full squad ranking",
    description:
      "Traditional tier lists are solo. Tier List With Friends flips the script so everyone in your group chat contributes 1–3 picks and defends their takes.",
  })}
  <div class="wf-steps">
    <article class="wf-card">
      <h3>1. Pick a 2026–2027 theme</h3>
      <p class="small muted">Choose Holiday &amp; Christmas 2026, 2026 Year Wrapped, 2027 New Year Picks, or type your own group-chat topic.</p>
    </article>
    <article class="wf-card">
      <h3>2. Share one link or Story card</h3>
      <p class="small muted">Send directly in Messages, WhatsApp, or Discord — or export a 9:16 PNG stamped with your Board Code for Snap &amp; TikTok.</p>
    </article>
    <article class="wf-card">
      <h3>3. Friends rank 1–3 picks</h3>
      <p class="small muted">Friends place items into S–F with a short hot take, and can automatically spin up their own board so you rank theirs back.</p>
    </article>
    <article class="wf-card">
      <h3>4. Save or upgrade to 4K</h3>
      <p class="small muted">Download your free 9:16 Story card instantly, or switch to our 4K Tier List Export for print-ready widescreen posters.</p>
    </article>
  </div>
</div></section>

<section class="section-tight" id="faq"><div class="wrap">
  ${sectionHead({
    eyebrow: "Questions",
    title: "Tier List With Friends FAQ",
  })}
  ${faqList(FAQS)}
</div></section>

<section class="section-tight" id="more-with-friends" data-tl-friends-crosspromo="1"><div class="wrap">
  ${sectionHead({
    eyebrow: "Zero login · Share with your squad",
    title: "More Interactive Boards to Make With Friends",
    description: "Finished ranking with your group chat? Try our sister seasonal countdowns, keepsake boards, and viral friend quizzes — free to start in 10 seconds.",
  })}
  <div class="wf-steps">
    <article class="wf-card">
      <h3><a href="https://treewithfriends.com/?utm_source=tierlist&amp;utm_medium=crosspromo&amp;utm_campaign=winter2026" target="_blank" rel="noopener">🎄 Tree With Friends</a></h3>
      <p class="small muted">Plant an online Christmas tree your friends decorate with 18 secret ornaments unlocked on Dec 25.</p>
    </article>
    <article class="wf-card">
      <h3><a href="https://newyearwithfriends.com/?utm_source=tierlist&amp;utm_medium=crosspromo&amp;utm_campaign=winter2026" target="_blank" rel="noopener">🥂 New Year 2027 Capsule</a></h3>
      <p class="small muted">Seal 12 memories of 2026 and bold 2027 predictions from your crew until midnight Jan 1.</p>
    </article>
    <article class="wf-card">
      <h3><a href="https://birthdaywithfriends.com/?utm_source=tierlist&amp;utm_medium=crosspromo&amp;utm_campaign=winter2026" target="_blank" rel="noopener">🎂 Birthday With Friends</a></h3>
      <p class="small muted">Collect 12 glowing birthday candles and secret wishes from friends near and far all year round.</p>
    </article>
    <article class="wf-card">
      <h3><a href="https://fandomquizzes.com/2027-bingo-with-friends?utm_source=tierlist&amp;utm_medium=crosspromo&amp;utm_campaign=winter2026" target="_blank" rel="noopener">🎲 2027 Friend Group Bingo</a></h3>
      <p class="small muted">Build a custom 5×5 prediction card for your group chat and export a 9:16 Story graphic.</p>
    </article>
  </div>
</div></section>

<section class="section-tight"><div class="wrap">
  ${ctaBand({
    eyebrow: "Upgrade your finished board",
    title: "Need a crisp 4K poster or custom drag-and-drop image tier list?",
    copy: "Open the full Tier List Maker with custom image uploads or export watermark-free 4K posters for videos and printouts.",
    primary: { label: "Explore 4K Export & Pricing", href: "/pricing" },
    secondary: { label: "Open Full Tier List Maker", href: "/tier-list-maker" },
  })}
</div></section>
`;

  return {
    meta,
    schema,
    body,
    includeWithFriends: true,
    publicCacheable: true,
  };
}
