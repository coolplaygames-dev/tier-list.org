import { PLANS, defaultInstantPlan, formatUsd } from "../data/plans.js";
import { resolveCollections } from "../data/template-collections.js";
import { pageMeta } from "../seo/meta.js";
import { breadcrumbSchema, webPageSchema } from "../seo/schema.js";
import { breadcrumbs, ctaBand, faqList, sectionHead } from "../ui/components.js";
import { liveBoardAndMaker } from "../ui/live-board.js";
import { escapeHtml } from "../ui/escape.js";
import { faqPageSchema } from "./schema-helpers.js";

const EXPORT_FAQS = [
  [
    "What is the exact pixel difference between the free PNG and 4K export?",
    "The free maker exports every board at 1400 px wide with a small site credit line at the foot of the image. All three paid packs render the exact same board layout at 3850 px wide (2.75× linear scale, over 7.5× total pixel area) with zero watermark and no footer credit line.",
  ],
  [
    "How does the transparent-background PNG work for OBS, Streamlabs and slides?",
    "Once unlocked in your browser, a Transparent checkbox appears right in the maker toolbar next to the PNG button. Checking it omits the solid page backdrop while keeping tier labels and item cards crisp, so you can drop the PNG directly over gameplay footage, webcam scenes, Keynote, PowerPoint or Notion.",
  ],
  [
    "Which pack should I pick: $19 HD Export Pack, $49 Creator Lifetime or $149 Team Studio?",
    "Choose the $19 30-Day HD Export Pack if you need watermark-free 3850 px exports and transparent backgrounds for a single video series, tournament or event month. Choose $49 Creator Lifetime (Most Popular) if you publish regularly and want unlimited 4K exports, custom brand headers and cloud saves forever. Choose $149 Team / Streamer Studio for multi-seat producer access, commercial broadcast overlays and live audience co-ranking.",
  ],
  [
    "Are any of these 4K export packs a recurring subscription?",
    "No. Every tier is a single one-time USD payment that never auto-renews. Free stays $0 forever, HD Export Pack is $19 once for 30 days, Creator Lifetime is $49 once forever, and Team / Streamer Studio is $149 once forever.",
  ],
  [
    "Do I need to create an account before buying or exporting?",
    "No account is needed to build boards, download free 1400 px PNGs or purchase a 4K pack. Enter your email at checkout so your receipt link arrives; opening that receipt link re-activates your unlock on any browser or workstation.",
  ],
  [
    "Can I use 4K tier list exports in monetized YouTube videos and Twitch streams?",
    "Yes. Creator Lifetime ($49) covers solo creator channels, monetized videos and thumbnails, while Team / Streamer Studio ($149) covers multi-seat editing teams and commercial studio broadcasts. Make sure any custom images you upload are ones you have the right to publish.",
  ],
  [
    "What if my unlock does not activate immediately?",
    "Browser activation happens within seconds of payment confirmation and also whenever you open your order receipt page. If an unlock ever fails to arrive or activate, email support from the Contact page for a prompt re-link or full refund.",
  ],
];

const COMPARISON_ROWS = [
  ["Price", "$0", null, null, null],
  ["Billing model", "Always free", "One-time (30 days)", "One-time (Lifetime)", "One-time (Lifetime)"],
  ["Boards & items", "Unlimited", "Unlimited", "Unlimited + cloud save", "Unlimited + multi-seat"],
  ["PNG export width", "1400 px", "3850 px (4K UHD)", "3850 px (4K UHD)", "3850 px (4K UHD)"],
  ["Footer credit / watermark", "Small footer credit", "None (clean)", "None (clean)", "None (clean)"],
  ["Transparent PNG alpha", "—", "✓ Included", "✓ Included", "✓ Included"],
  ["Custom tier palettes & branding", "Standard S–F + custom", "✓ Palette presets", "✓ Custom brand header", "✓ Studio overlay pack"],
  ["Creator & stream usage", "Personal & social", "30-day creator pass", "Solo YouTube / Twitch", "Multi-seat & commercial"],
  ["Account required", "No", "No (receipt link)", "No (optional cloud)", "No (shared receipt link)"],
];

function comparisonTable() {
  const planPrice = (id) => {
    const plan = PLANS.find((entry) => entry.id === id);
    if (!plan) return "";
    return plan.priceCents ? `${formatUsd(plan.priceCents)} once` : formatUsd(0);
  };
  const colHead = (label, id) =>
    `<th scope="col">${escapeHtml(label)}<br><span class="small muted">${escapeHtml(planPrice(id))}</span></th>`;

  return `<div class="table-wrap"><table>
  <caption class="sr-only">Side-by-side comparison of Free 1400 px export, $19 30-Day HD Export Pack, $49 Creator Lifetime and $149 Team / Streamer Studio</caption>
  <thead>
    <tr>
      <th scope="col">Feature</th>
      ${colHead("Free", "free")}
      ${colHead("HD Export Pack", "hd_export_pack")}
      ${colHead("Creator Lifetime", "creator_lifetime")}
      ${colHead("Team / Streamer Studio", "team_lifetime")}
    </tr>
  </thead>
  <tbody>
    ${COMPARISON_ROWS.map(([label, freeVal, hdVal, creatorVal, teamVal]) => {
      const cells =
        label === "Price"
          ? [
              freeVal,
              planPrice("hd_export_pack"),
              planPrice("creator_lifetime"),
              planPrice("team_lifetime"),
            ]
          : [freeVal, hdVal, creatorVal, teamVal];
      return `<tr><th scope="row">${escapeHtml(label)}</th>${cells.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`;
    }).join("")}
  </tbody>
</table></div>`;
}

function exportPlanCard(plan, { pro }) {
  const instant = plan.mode === "instant";
  const featured = Boolean(plan.popular);
  const unlocked = instant && pro;
  const kicker =
    plan.mode === "free"
      ? "Always free"
      : featured
        ? "★ Most Popular · Lifetime"
        : plan.durationDays
          ? `${plan.durationDays}-day pass · One-time`
          : "Studio · One-time";
  const price = formatUsd(plan.priceCents);
  const suffix = plan.mode === "free" ? "" : " once";
  const emailId = `export-buy-email-${plan.id}`;
  const btnClass = featured ? "btn btn-primary btn-block" : "btn btn-block";

  return `<article class="plan${featured ? " plan-featured" : ""}" id="pack-${escapeHtml(plan.id)}"${plan.defaultSelected ? ' data-default-selected="true"' : ""}>
  <p class="plan-kicker">${escapeHtml(kicker)}</p>
  <h3 class="plan-name">${escapeHtml(plan.name)}</h3>
  <p class="plan-price"><span>${price}</span><small>${escapeHtml(suffix)}</small></p>
  <p class="plan-tagline">${escapeHtml(plan.tagline)}</p>
  <ul class="plan-list">
    ${plan.features.map((feature) => `<li>${escapeHtml(feature)}</li>`).join("")}
  </ul>
  ${plan.note ? `<p class="form-note">${escapeHtml(plan.note)}</p>` : ""}
  <div class="plan-action">
    ${
      unlocked
        ? `<p class="plan-unlocked">✅ Unlocked on this browser</p><a class="btn btn-block" href="/tier-list-maker">Open the 4K maker</a>`
        : plan.mode === "free"
          ? `<a class="btn btn-block" href="${escapeHtml(plan.href)}" data-track="export4k:free">${escapeHtml(plan.cta)}</a>`
          : instant
            ? `<label class="field-label" for="${escapeHtml(emailId)}">Email for the receipt</label>
      <input class="input" id="${escapeHtml(emailId)}" type="email" autocomplete="email" maxlength="254" placeholder="you@example.com" data-buy-email>
      <p class="form-error" data-buy-error role="alert"></p>
      <p class="form-note">One-time USD payment — never auto-renews. Or <a href="/pricing#${escapeHtml(plan.id)}">view on Pricing</a>.</p>
      <button class="${btnClass}" type="button" disabled data-buy="${escapeHtml(plan.sku)}" data-track="export4k:buy-${escapeHtml(plan.id)}">${escapeHtml(plan.cta)}</button>`
            : ""
    }
  </div>
</article>`;
}

function exportProductSchema(site) {
  const plan = defaultInstantPlan();
  if (!plan) return null;
  const url = `${site.origin}/4k-tier-list-export`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${plan.name} 4K Tier List Export — ${site.name}`,
    description:
      "Watermark-free 3850 px 4K PNG tier list exports, transparent stream overlay backgrounds, custom brand headers and lifetime cloud board saves.",
    sku: plan.sku,
    url,
    brand: { "@type": "Brand", name: site.name },
    image: [`${site.origin}/og.png`],
    offers: {
      "@type": "Offer",
      url: `${site.origin}/pricing#${plan.id}`,
      price: (plan.priceCents / 100).toFixed(2),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "US",
        returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
      },
    },
  };
}

export function renderExport4k({ site, pages = [], pro = false }) {
  const path = "/4k-tier-list-export";
  const meta = pageMeta({
    site,
    title: "4K Tier List Export — 3850px PNG & Stream Overlays",
    description:
      "Export watermark-free 3850 px 4K tier list PNGs and transparent stream overlays. Free 1400 px maker, or one-time 4K packs from $19 ($49 Creator Lifetime).",
    path,
  });

  const trail = [
    { label: "Home", href: "/" },
    { label: "4K Tier List Export", href: path },
  ];

  const collections = resolveCollections(pages);
  const samplePage =
    pages.find((entry) => entry.slug === "marvel-rivals") ||
    pages.find((entry) => entry.roster?.some((item) => item.starter)) ||
    pages[0];

  const schema = [
    breadcrumbSchema(site, trail),
    webPageSchema(site, {
      name: meta.title,
      path,
      description: meta.description,
    }),
    exportProductSchema(site),
    faqPageSchema(EXPORT_FAQS),
  ].filter(Boolean);

  const body = `
<div class="wrap page-head">
  ${breadcrumbs(trail)}
  <p class="eyebrow">3850 px · Transparent PNG · No Subscription</p>
  <h1>Watermark-free 4K tier list exports for creators &amp; streams</h1>
  <p class="lede">Build any tier list free at 1400 px, or unlock crisp 3850 px 4K PNGs and transparent alpha backgrounds for YouTube thumbnails, Twitch/OBS overlays, Discord servers and presentation decks — paid once, never monthly.</p>
  <div class="hero-actions">
    <a class="btn btn-primary" href="/pricing#creator_lifetime">Unlock Creator Lifetime — $49</a>
    <a class="btn" href="/pricing#hd_export_pack">30-Day HD Pack — $19</a>
    <a class="btn" href="#checkout-packs">Compare &amp; unlock below</a>
    <a class="btn btn-ghost" href="/tier-list-maker">Open free 1400 px maker</a>
  </div>
  <div class="row">
    <span class="badge badge-live"><span class="dot"></span>Instant browser unlock</span>
    <span class="badge">3850 px width</span>
    <span class="badge">Transparent alpha PNG</span>
    <span class="badge">Zero watermark</span>
  </div>
</div>

<section class="section-tight"><div class="wrap">
  <div class="answer-block" data-answer-block>
    <p class="eyebrow">In short</p>
    <p>Every board on tier-list.org exports free as a 1400 px PNG with a small footer credit and requires no account. When you need crisp zoom-ins for 4K video timelines, tight single-row thumbnail crops, or a transparent background over OBS scenes and slide decks, one-time 4K packs render the exact same board at 3850 px wide with zero credit line: <strong>$19</strong> for the 30-Day HD Export Pack, <strong>$49</strong> for Creator Lifetime (Most Popular), or <strong>$149</strong> for Team / Streamer Studio.</p>
  </div>
</div></section>

<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "Built for production workflows",
    title: "Where 3850 px and transparent alpha pay off",
    description:
      "A 1400 px image looks fine in a phone chat. Video timelines, stream scenes and projection screens expose soft text the moment you crop or scale up.",
  })}
  <div class="grid cols-2">
    <div class="card">
      <p class="card-kicker">YouTube videos &amp; thumbnails</p>
      <h3>Zoom into one tier row without pixelation</h3>
      <p class="small muted">At 3850 px wide, cropping down to just your S and A rows still leaves more horizontal resolution than a 1920×1080 video frame or 1280×720 thumbnail needs — keeping small character names and portrait badges razor-sharp.</p>
    </div>
    <div class="card">
      <p class="card-kicker">Twitch, YouTube Live &amp; OBS</p>
      <h3>True transparent-background overlays</h3>
      <p class="small muted">Toggle Transparent in the maker toolbar to export an alpha-channel PNG with no dark or white rectangle behind the rows. Drop the file straight over gameplay capture, co-stream layouts or Streamlabs scenes.</p>
    </div>
    <div class="card">
      <p class="card-kicker">Discord communities &amp; tournaments</p>
      <h3>Clean, credit-free brackets people pinch-zoom</h3>
      <p class="small muted">Large 50-to-150 item rosters wrap into compact rows. Exporting at 3850 px with no footer credit lets server members zoom right into individual chips on mobile Discord without blurry labels.</p>
    </div>
    <div class="card">
      <p class="card-kicker">Slide decks, podcasts &amp; print</p>
      <h3>12.8 inches wide at full 300 dpi</h3>
      <p class="small muted">Place transparent tier ladders onto branded Keynote, PowerPoint, Google Slides or Notion pages without clashing backgrounds, or print full-bleed US Letter and A4 landscape handouts.</p>
    </div>
  </div>
</div></section>

<section class="section-tight" id="compare"><div class="wrap stack-sm">
  ${sectionHead({
    eyebrow: "Honest side-by-side",
    title: "Free 1400 px vs one-time 4K export packs",
    description:
      "Every tier uses the exact same drag-and-drop maker and starter templates. You only pay if you want 3850 px resolution, transparent backgrounds, lifetime cloud saves or multi-seat studio rights.",
    action: `<a class="btn btn-sm" href="/pricing#creator_lifetime">Full pricing shelf</a>`,
  })}
  ${comparisonTable()}
  <p class="table-hint">Swipe horizontally to see all four columns.</p>
</div></section>

<section class="section-tight" id="checkout-packs"><div class="wrap">
  ${sectionHead({
    eyebrow: "Instant browser unlock",
    title: "Choose your one-time 4K pack",
    description:
      "Pay once in USD — no recurring subscription. Unlocks immediately in this browser and includes a receipt link to re-apply on another device.",
  })}
  <div class="plans">
    ${PLANS.map((plan) => exportPlanCard(plan, { pro })).join("")}
  </div>
  <p class="form-note">Prices are in US dollars. Card details stay inside the payment processor's secure sheet — tier-list.org never sees or stores your card number. Prefer the dedicated shelf? <a href="/pricing#creator_lifetime">Open /pricing#creator_lifetime</a>.</p>
</div></section>

<section class="section-tight" id="sample-preview"><div class="wrap stack">
  ${liveBoardAndMaker({ page: samplePage })}
</div></section>

${
  collections.length
    ? `<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "Starter rosters for your next video or stream",
    title: "Popular template collections",
    description: "Load any curated sub-vertical roster into the maker, click Auto-draft or rank manually, and export at 1400 px free or 3850 px 4K.",
    action: `<a class="btn btn-sm" href="/templates">All templates</a>`,
  })}
  <div class="chips">
    ${collections
      .map(
        (collection) =>
          `<a class="chip" href="${escapeHtml(collection.path)}">${escapeHtml(collection.emoji)} ${escapeHtml(collection.name)} <span class="n">${collection.count}</span></a>`,
      )
      .join("")}
  </div>
</div></section>`
    : ""
}

<section class="section-tight"><div class="wrap narrow">
  ${sectionHead({ eyebrow: "FAQ", title: "4K tier list export questions" })}
  ${faqList(EXPORT_FAQS, { id: "export-faq" })}
</div></section>

${ctaBand({
  site,
  title: "Test the maker free before you upgrade",
  text: "Rank any starter roster, try 1-click Auto-draft, download a 1400 px PNG free, and upgrade to 3850 px 4K whenever you need it.",
})}
`;

  return {
    meta,
    schema,
    body,
    includePay: true,
    payments: true,
    includeMaker: true,
  };
}
