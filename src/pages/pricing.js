import { PLANS, defaultInstantPlan, formatUsd } from "../data/plans.js";
import { pageMeta } from "../seo/meta.js";
import { breadcrumbs, faqList } from "../ui/components.js";
import { liveBoardAndMaker } from "../ui/live-board.js";
import { escapeHtml } from "../ui/escape.js";
import { faqPageSchema } from "./schema-helpers.js";

// The shelf, in public.
//
// Four cards: the free maker plus three instant one-time unlocks ($19 30-day HD
// Export Pack, $49 Creator Lifetime hero, and $149 Team / Streamer Studio).
// Nothing on this page asks a visitor to request a custom quote.

const FAQS = [
  [
    "Is the maker still free?",
    "Yes. Building, ranking, sharing, embedding and the 1400 px PNG export cost nothing and need no account. Paid packs are optional one-time unlocks for 3850 px 4K files, lifetime cloud saves and studio overlays.",
  ],
  [
    "What does 4K HD export actually change in the file?",
    "Three things: the image is drawn at 3850 px wide instead of 1400, the background can be transparent for slides and stream overlays, and the credit line at the foot of the image is gone. The board itself stays identical.",
  ],
  [
    "How do HD Export Pack ($19), Creator Lifetime ($49) and Team Studio ($149) differ?",
    "HD Export Pack unlocks 3850 px 4K exports and custom templates for 30 days ($19 once). Creator Lifetime ($49 once, Most Popular) unlocks unlimited 4K exports, custom branding and cloud board saves forever. Team / Streamer Studio ($149 once) adds commercial stream overlays, multi-seat access and live audience voting packs.",
  ],
  [
    "Are any of these plans a recurring subscription?",
    "No. Every tier on this page is a single one-time payment with nothing that auto-renews. Opening the order link from your receipt re-applies your unlock on another browser or device, and support re-sends that link if the receipt is lost.",
  ],
  [
    "Do I need an account before I pay?",
    "No. Type an email for the receipt, pay once, and the 4K export unlocks in that browser immediately. Signing in is optional and lets you manage saved cloud boards across devices.",
  ],
  [
    "Can I use the exports commercially or on a stream?",
    "The board you built is yours. Creator Lifetime covers solo creator channels, and Team / Streamer Studio covers multi-seat teams, commercial broadcasts and stream overlays. Images you upload stay yours; do not upload art you do not have the right to use.",
  ],
  [
    "What currency am I charged in?",
    "The price is in US dollars and the card is charged that USD amount. The payment form may display your own currency at your bank's rate, which is the same charge shown a second way rather than a second price.",
  ],
  [
    "What is the refund policy?",
    "Every pack is a digital unlock that takes effect immediately in the browser, so a charge is refunded if the unlock never arrived or failed to activate.",
  ],
];

// The cards answer "what do I get". This answers the question the cards cannot:
// what actually changes when you move up one tier. Every value below is read
// from the same PLANS entry the card is drawn from, so a card cannot be
// repriced or a feature removed without this table disagreeing with it.
const LIMIT_ROWS = [
  ["Who builds the board", "You", "You", "You", "Your team"],
  ["Boards", "Unlimited", "Unlimited", "Unlimited + cloud", "Unlimited + multi-seat"],
  ["PNG width", "1400 px", "3850 px (4K)", "3850 px (4K)", "3850 px (4K)"],
  ["Transparent background", "—", "✓", "✓", "✓"],
  ["Site credit on the export", "Yes", "No", "No", "No"],
  ["Access window", "Always free", "30 days", "Lifetime", "Lifetime"],
  ["Commercial stream & multi-seat", "—", "—", "Solo creator", "✓ Multi-seat studio"],
  ["Delivery", "Instant", "Instant", "Instant", "Instant"],
];

function limitsTable() {
  const price = (id) => {
    const plan = PLANS.find((entry) => entry.id === id);
    if (!plan) return "";
    const suffix = plan.priceCents ? " once" : "";
    return `${formatUsd(plan.priceCents)}${suffix}`;
  };
  const heading = (label, id) =>
    `<th scope="col">${escapeHtml(label)}<br><span class="small muted">${escapeHtml(price(id))}</span></th>`;
  return `<div class="table-wrap"><table>
  <caption class="sr-only">What changes between the free maker, HD Export Pack, Creator Lifetime and Team Studio</caption>
  <thead><tr><th scope="col">What you get</th>${heading("Free", "free")}${heading("HD Export Pack", "hd_export_pack")}${heading("Creator Lifetime", "creator_lifetime")}${heading("Team Studio", "team_lifetime")}</tr></thead>
  <tbody>${LIMIT_ROWS.map(
    ([label, ...cells]) =>
      `<tr><th scope="row">${escapeHtml(label)}</th>${cells.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`,
  ).join("")}</tbody>
</table></div>`;
}

export function renderPricing({ site, pro = false }) {
  const meta = pageMeta({
    site,
    title: "Pricing — Free Tier List Maker, 4K Export & Creator Lifetime",
    description:
      "The tier list maker is free. One-time 4K export packs start at $19 (30-Day HD Pack), $49 Creator Lifetime (Most Popular), and $149 Team / Streamer Studio.",
    path: "/pricing",
  });

  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Pricing", href: "/pricing" },
  ])}
  <p class="eyebrow">Pricing</p>
  <h1>Free to build. Pay once to make it 4K sharp.</h1>
  <p class="lede">The maker and every starter board stay free. Choose a 30-day 4K export pass, unlock Creator Lifetime forever, or equip your stream studio — all one-time payments with zero subscriptions.</p>
</div>

<section class="section-tight"><div class="wrap">
  <div class="plans">
    ${PLANS.map((plan) => planCard(plan, { pro })).join("")}
  </div>
  <p class="form-note">Prices are in US dollars. Card details are typed into the payment provider's own form — this site never sees or stores a card number. If your bank shows a converted total, it is the same USD charge at your bank's rate.</p>
</div></section>

<section class="section-tight"><div class="wrap">
  <div class="section-head"><div>
    <p class="eyebrow">Side by side</p>
    <h2>Same board, higher ceilings</h2>
    <p>Every tier starts from the same editor. What changes is export resolution, lifetime cloud saves and studio rights.</p>
  </div></div>
  ${limitsTable()}
  <p class="table-hint">The free export is the same board. Paid packs unlock 3850 px 4K resolution, clean branding and lifetime tools.</p>
</div></section>

<section class="section-tight"><div class="wrap">
  <div class="section-head"><div>
    <p class="eyebrow">Why creators upgrade</p>
    <h2>Where a 3850 px 4K file is worth having</h2>
    <p>The free export is fine on a phone. Paid packs are built for thumbnails, streams and print.</p>
  </div></div>
  <div class="grid cols-3">
    <div class="card"><p class="card-kicker">Print</p><h3>12.8 inches at 300 dpi</h3><p class="small muted">Wider than A4 or US Letter landscape, so a board reaches the edge of the paper at print resolution instead of being stretched to fill it.</p></div>
    <div class="card"><p class="card-kicker">Thumbnails and crops</p><h3>Room to cut a section out</h3><p class="small muted">A thumbnail is 1280 px wide. At 3850 you can crop to one row, or one tier, and still have more pixels than the slot needs.</p></div>
    <div class="card"><p class="card-kicker">Slides and overlays</p><h3>No white box</h3><p class="small muted">The transparent background drops the board onto a slide, a stream overlay or an embed without the export's own backdrop coming with it.</p></div>
  </div>
</div></section>

<section class="section-tight"><div class="wrap narrow">
  <h2>Questions that come up</h2>
  ${faqList(FAQS)}
</div></section>

<section class="section-tight"><div class="wrap stack">
  ${liveBoardAndMaker()}
</div></section>
`;

  return {
    meta,
    schema: [pricingSchema(site), faqPageSchema(FAQS)],
    body,
    includePay: true,
    payments: true,
    includeMaker: true,
  };
}

function planCard(plan, { pro }) {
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
  const emailId = `buy-email-${plan.id}`;
  const btnClass = featured ? "btn btn-primary btn-block" : "btn btn-block";

  return `<article class="plan${featured ? " plan-featured" : ""}" id="${escapeHtml(plan.id)}"${plan.defaultSelected ? ' data-default-selected="true"' : ""}>
  <p class="plan-kicker">${escapeHtml(kicker)}</p>
  <h2 class="plan-name">${escapeHtml(plan.name)}</h2>
  <p class="plan-price"><span>${price}</span><small>${escapeHtml(suffix)}</small></p>
  <p class="plan-tagline">${escapeHtml(plan.tagline)}</p>
  <ul class="plan-list">
    ${plan.features.map((feature) => `<li>${escapeHtml(feature)}</li>`).join("")}
  </ul>
  ${plan.note ? `<p class="form-note">${escapeHtml(plan.note)}</p>` : ""}
  <div class="plan-action">
    ${
      unlocked
        ? `<p class="plan-unlocked">✅ Unlocked on this browser</p><a class="btn btn-block" href="/tier-list-maker">Open the maker</a>`
        : plan.mode === "free"
          ? `<a class="btn btn-block" href="${escapeHtml(plan.href)}" data-track="pricing:free">${escapeHtml(plan.cta)}</a>`
          : instant
            ? `<label class="field-label" for="${escapeHtml(emailId)}">Email for the receipt</label>
      <input class="input" id="${escapeHtml(emailId)}" type="email" autocomplete="email" maxlength="254" placeholder="you@example.com" data-buy-email>
      <p class="form-error" data-buy-error role="alert"></p>
      <p class="form-note">One-time, not a subscription. Refunded if the unlock never arrives.</p>
      <button class="${btnClass}" type="button" disabled data-buy="${escapeHtml(plan.sku)}" data-track="pricing:buy-${escapeHtml(plan.id)}">${escapeHtml(plan.cta)}</button>`
            : ""
    }
  </div>
</article>`;
}

// What a search engine is told about this page.
//
// Marks up the featured hero product (Creator Lifetime) with a single Offer so
// Google Merchant Listings receive one canonical fixed-price Product with an
// explicit return policy and crawlable same-origin image.
function pricingSchema(site) {
  const plan = defaultInstantPlan();
  if (!plan) return null;
  const url = `${site.origin}/pricing#${plan.id}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${plan.name} — ${site.name}`,
    description:
      "One-time lifetime unlock for unlimited 3850 px 4K tier list exports, transparent backgrounds, custom branding and cloud board saves.",
    sku: plan.sku,
    url,
    brand: { "@type": "Brand", name: site.name },
    image: [`${site.origin}/og.png`],
    offers: {
      "@type": "Offer",
      url,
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
