import { pageMeta } from "../seo/meta.js";
import { webPageSchema } from "../seo/schema.js";
import { breadcrumbs, ctaBand, sectionHead } from "../ui/components.js";
import { liveBoardAndMaker } from "../ui/live-board.js";
import { escapeHtml } from "../ui/escape.js";

export function renderAbout({ site }) {
  const meta = pageMeta({
    site,
    title: "About Tier List — how the boards are made",
    description:
      "How Tier List builds its starter boards, how community votes work, where trend data comes from and how corrections are handled. No publisher affiliation.",
    path: "/about",
  });
  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
  ])}
  <p class="eyebrow">About</p>
  <h1>Rankings with the seams showing</h1>
  <p class="lede">Tier List is a free maker and a public board. Every page separates a dated editorial ranking from a live community vote, because pretending one number is objective is how tier list sites become useless.</p>
</div>

<section class="section-tight"><div class="wrap narrow prose">
  <h2 id="method">How a page is made</h2>
  <p>Each published page starts with a <strong>starter board</strong>: a short editorial pass that names the items and places the strongest picks. It is dated. It is not a claim about the current patch, a publisher's data feed or a professional player's ranking.</p>
  <p>The <strong>community vote</strong> is separate. A visitor can put any roster item into S through F. An item only gets a community tier after at least three votes, so a single visitor cannot flip the board. The page shows both the starter tier and the community tier, and the vote table is the full roster.</p>
  <p><strong>Three scheduled trend checks a day</strong> look at Google Trends related searches for “tier list” and record the last successful run. They feed the queue and the public trend page. A trend check does not re-review a roster or invent a patch note; the visible timestamp shows when usable data actually arrived.</p>

  <h2 id="approval">What gets published</h2>
  <p>A keyword is only published after a human review. The gate is deliberately concrete: a page needs at least ten named items and a category. A query with no roster stays in the queue as “needs data” instead of becoming a thin page with a thousand words of filler.</p>
  <p>Aliases are folded into one canonical subject. “Anime adventures tier list”, “tier list anime adventures” and the same query with a year attached all point at one page. “Codes” queries are rejected before review because a tier list page does not answer them.</p>

  <h2 id="data">Data and independence</h2>
  <p>Trend signals come from Google Trends, which normalises each window to its own peak. A score is comparable inside one window, not across windows. The site is not affiliated with Google, any game publisher, studio or franchise named on a page.</p>
  <p>Public pages carry Google AdSense, which is how the free side of the site is paid for; private pages such as admin, account and login do not. Advertising has no influence on a board: there is no sponsored ranking and no paid placement, and nobody can buy a tier. The <a href="/privacy">privacy policy</a> lists what an ad request sends.</p>

  <h2 id="corrections">Corrections</h2>
  <p>If an item is missing, misnamed or placed in a way that is plainly wrong, email <a href="mailto:${escapeHtml(site.supportEmail)}">${escapeHtml(site.supportEmail)}</a> with the page URL, the item and a source if you have one. Corrections are reviewed by hand; they are not applied automatically from an email.</p>

  <h2 id="technology">What runs the site</h2>
  <p>The site is a Cloudflare Worker with a D1 database. Sign-in is a six-digit email code, not a password. The maker runs in your browser; a board is only uploaded when you press Save. The PNG export is drawn locally and never passes through the server.</p>
</div></section>

<section class="section-tight"><div class="wrap stack">
  ${liveBoardAndMaker()}
</div></section>

${ctaBand({ site, title: "Build a board, not an argument", text: "Start from a roster or a blank page and publish your own order in under a minute." })}
`;
  return {
    meta,
    schema: [webPageSchema(site, { name: "About Tier List", path: "/about", description: meta.description })],
    body,
    includeMaker: true,
  };
}

export function renderContact({ site }) {
  const meta = pageMeta({
    site,
    title: "Contact Us — Tier List Corrections and Support",
    description:
      "Contact Tier List for corrections, missing rosters, privacy requests or a broken page. One support address, no ticket maze.",
    path: "/contact",
  });
  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Contact", href: "/contact" },
  ])}
  <p class="eyebrow">Contact</p>
  <h1>Say what broke</h1>
  <p class="lede">One address, read by a person. Corrections and missing rosters are the most useful messages; “this ranking is wrong” is fine too, but a source helps.</p>
</div>

<section class="section-tight"><div class="wrap detail-grid">
  <div class="stack">
    <div class="card">
      <p class="card-kicker">Email</p>
      <h2 class="contact-heading"><a href="mailto:${escapeHtml(site.supportEmail)}">${escapeHtml(site.supportEmail)}</a></h2>
      <p class="small muted">Include the page URL and the item name. For a missing roster, list the items you expected. For a broken page, include the browser and what you saw.</p>
    </div>
    <div class="card">
      <p class="card-kicker">Privacy</p>
      <h2 class="contact-heading">Account deletion</h2>
      <p class="small muted">Sign in, open the account page and use “Delete account”. The email and sessions are removed; saved lists become unowned and votes stay anonymous. If you cannot sign in, email from the address you used and say so.</p>
      <a class="btn btn-sm" href="/account">Account page</a>
    </div>
  </div>
  <aside class="detail-aside">
    <div class="card">
      <p class="card-kicker">Response</p>
      <p class="small muted">Corrections are usually reviewed within a few days. There is no paid support tier and no guaranteed response time.</p>
    </div>
    <div class="card">
      <p class="card-kicker">Not the right address?</p>
      <p class="small muted">For a game's official bug, contact the developer. This site ranks community opinion; it cannot fix a matchmaking server.</p>
    </div>
  </aside>
</div></section>

<section class="section-tight"><div class="wrap stack">
  ${liveBoardAndMaker()}
</div></section>
`;
  return {
    meta,
    schema: [webPageSchema(site, { name: "Contact", path: "/contact", description: meta.description })],
    body,
    includeMaker: true,
  };
}

export function renderPrivacy({ site }) {
  const meta = pageMeta({
    site,
    title: "Privacy Policy",
    description:
      "What Tier List stores, why it stores it, how long it keeps it and how to delete it, including what Google advertising and analytics see on public pages.",
    path: "/privacy",
    robots: "noindex,follow",
  });
  const sections = [
    ["What this policy covers", "This policy covers tier-list.org and the maker, vote panel, accounts and admin queue that run on it. It does not cover a third-party site you reach from a link."],
    ["What is stored", "If you sign in: your email address, the time you created the account and the time you last signed in. If you save a list: the title, the board data and an edit token hash. If you vote: the item, the tier you chose and a hashed network identifier. If you buy the optional export upgrade: the email you typed, the amount, the currency, the order status and the provider's order reference. If you send a package brief: your name, email, brand notes and the brief itself. If you use the site: coarse event counts such as “list saved” and “PNG exported”. Server logs may contain the request path, time and IP address for security and debugging."],
    ["What is not stored", "No password (there is none), no social profile, no card number and no raw IP address next to a vote. The card fields are hosted by the payment provider and are never posted to this site. The vote identifier is an HMAC of the network address under a server secret; it cannot be reversed without the secret."],
    ["Advertising and analytics", "Public pages load Google AdSense, Google Analytics 4 and a Plausible tracker hosted at plausible.liangchenmei.com. These services receive page and device information; Google services may use cookies. Product events measure actions such as opening the editor, ranking a first item, saving and exporting. We do not include email addresses, board titles, uploaded files or help-search text in those event properties. Private account, login, admin and shared-board pages do not load these trackers. Pricing and receipt pages load analytics but no advertising. Help search matches a fixed answer list in your browser and does not send your question to an AI service."],
    ["Cookies", "One session cookie is set after a successful sign-in, and one unlock cookie is set after a completed purchase. Both are HttpOnly, SameSite=Lax and Secure. Google's advertising and analytics cookies are set by Google on public pages only; they are not needed to build, save or export a board."],
    ["Why it is stored", "The email identifies an account and its saved lists. The hashed network identifier prevents one visitor from stuffing a vote. Event counts show which parts of the site are used. Logs are used to detect abuse and fix errors."],
    ["How long it is kept", "Sign-in codes expire after five minutes and are deleted. Sessions expire after 30 days. Rate-limit counters are pruned after seven days. Event rows older than 90 days are removed on the daily maintenance run. A deleted account loses its email and sessions immediately; saved lists become unowned."],
    ["Third parties", "Cloudflare hosts the Worker, D1 database and email delivery. Google serves the advertising and the analytics described above, and Google Trends is queried for public trend data; no account data is sent with that query. The optional export upgrade is charged by the site's payment provider, which receives the amount, the currency and the email typed at checkout, and returns an order reference; the card details stay with the provider. The site does not sell data and does not work with a data broker."],
    ["Your choices", "You can use the maker, vote and export a PNG without an account. You can delete an account from the account page. You can block Google's advertising and analytics cookies with a browser setting or extension without losing any feature of the site, and Google's ad settings let you turn off personalised advertising. You can email the support address to ask what is stored or to request deletion if you cannot sign in."],
    ["Children", "The site is not directed at children under 13 and does not knowingly collect their personal data. If you believe a child created an account, email the support address."],
    ["Changes", "If this policy changes in a way that affects what is stored, the change will be dated on this page. A material change will also be noted on the about page."],
  ];
  const body = legalBody({
    site,
    path: "/privacy",
    eyebrow: "Legal",
    title: "Privacy Policy",
    lede: "Short version: an email if you sign in, a hashed network identifier for votes, Google advertising and analytics on public pages, and a delete button that works.",
    sections,
    updated: "2026-10-26",
  });
  return {
    meta,
    schema: [webPageSchema(site, { name: "Privacy Policy", path: "/privacy", description: meta.description })],
    body,
    includeMaker: false,
  };
}

export function renderTerms({ site }) {
  const meta = pageMeta({
    site,
    title: "Terms of Use — Board Rules and Sharing",
    description:
      "The terms for using Tier List: free service, user-owned boards, acceptable use, ranking disclaimer and availability.",
    path: "/terms",
    robots: "noindex,follow",
  });
  const sections = [
    ["Acceptance", "By using tier-list.org you agree to these terms. If you do not agree, do not use the site. The terms apply to browsing, voting, saving a board and signing in."],
    ["The service", "The site provides a browser-based tier list maker, public starter boards, community voting and an admin-reviewed keyword queue. Building, saving, sharing and the 1400 px PNG export are free and stay free. An optional one-time upgrade raises the export to 3850 px. The site does not sell custom packages or take quote requests."],
    ["Payments", "The optional upgrade is charged once, in US dollars, by the site's payment provider; the site stores the order and the email you typed, never your card number. The unlock applies to the browser it was bought in and can be re-applied from the receipt link. Because it is delivered the moment it is bought, it is refunded only if it never unlocked."],
    ["Your content", "You keep ownership of the board you create. By saving and sharing it, you grant the site permission to display that board at its public link and to store it for as long as the link exists. You are responsible for the text and images you add; do not upload material you have no right to use."],
    ["Acceptable use", "Do not use the site to harass, to publish illegal content, to attempt to break authentication or rate limits, to scrape at a volume that degrades service, or to misrepresent a board as an official publisher ranking. Automated access to the admin or ingest endpoints without a credential is prohibited."],
    ["Rankings are opinions", "A starter board is a dated editorial opinion. A community tier is an aggregate of votes. Neither is a statement of fact about a game's balance, a person's ability or a product's quality. The site is not affiliated with any publisher, studio or franchise named on a page."],
    ["Accounts", "Sign-in uses a six-digit email code. You are responsible for the inbox you use. You can delete the account from the account page. The site may suspend an account that is used to abuse the service."],
    ["Availability", "The site is provided as-is, without a service-level guarantee. Pages may change, be unpublished or be removed. The maker runs in your browser, but saving and sharing require the server."],
    ["Limitation", "To the extent permitted by law, the site is not liable for indirect or consequential loss arising from use of a ranking or the maker. Nothing in these terms limits liability that cannot be limited by law."],
    ["Changes", "These terms may be updated. The date at the top of the page shows the current version. Continued use after a change means you accept the updated terms."],
  ];
  const body = legalBody({
    site,
    path: "/terms",
    eyebrow: "Legal",
    title: "Terms of Use",
    lede: "Free to use, your board stays yours, and a ranking is an opinion rather than a publisher fact.",
    sections,
    updated: "2026-10-26",
  });
  return {
    meta,
    schema: [webPageSchema(site, { name: "Terms of Use", path: "/terms", description: meta.description })],
    body,
    includeMaker: false,
  };
}

function legalBody({ site, path, eyebrow, title, lede, sections, updated }) {
  return `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: title, href: path },
  ])}
  <p class="eyebrow">${escapeHtml(eyebrow)}</p>
  <h1>${escapeHtml(title)}</h1>
  <p class="lede">${escapeHtml(lede)}</p>
  <div class="meta-row"><span>Last updated ${escapeHtml(updated)}</span><span class="meta-sep" aria-hidden="true">·</span><span>${escapeHtml(site.host)}</span></div>
</div>

<section class="section-tight"><div class="wrap narrow prose">
  ${sections
    .map(
      ([heading, body], index) =>
        `<h2 id="s${index + 1}">${escapeHtml(heading)}</h2><p>${escapeHtml(body)}</p>`,
    )
    .join("")}
  <p class="small muted">Questions about this page: <a href="mailto:${escapeHtml(site.supportEmail)}">${escapeHtml(site.supportEmail)}</a>.</p>
</div></section>
`;
}
