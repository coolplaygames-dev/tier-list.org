import { escapeHtml } from "./escape.js";
import { siteCss } from "./styles.js";
import { renderHelp } from "./help.js";

export function renderDocument({
  site,
  meta,
  schema,
  body,
  nonce,
  viewer = null,
  path = "/",
  status = 200,
  includeMaker = false,
  includeAlignment = false,
  includeDatapack = false,
  includeWithFriends = false,
  includeSlgTracker = false,
  includePzB42Map = false,
  includeFgoSim = false,
  includeBlindRank = false,
  includePay = false,
  includeApp = true,
  bodyClass = "",
}) {
  const schemas = Array.isArray(schema) ? schema : schema ? [schema] : [];
  const jsonLd = schemas
    .filter(Boolean)
    .map(
      (entry) =>
        `<script type="application/ld+json" nonce="${escapeHtml(nonce)}">${JSON.stringify(entry).replace(/</g, "\\u003c")}</script>`,
    )
    .join("");
  const description = escapeHtml(meta.description || "");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escapeHtml(meta.title)}</title>
<meta name="description" content="${description}">
<meta name="robots" content="${escapeHtml(meta.robots || "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1")}">
<link rel="canonical" href="${escapeHtml(meta.canonical)}">
<meta property="og:site_name" content="${escapeHtml(site.name)}">
<meta property="og:type" content="${escapeHtml(meta.type || "website")}">
<meta property="og:title" content="${escapeHtml(meta.title)}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${escapeHtml(meta.canonical)}">
<meta property="og:image" content="${escapeHtml(site.origin)}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(meta.title)}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${escapeHtml(site.origin)}/og.png">
<meta name="theme-color" content="#0a0b0f" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#f5f4ef" media="(prefers-color-scheme: light)">
${renderMarketingTags({ site, nonce, path, status })}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<style nonce="${escapeHtml(nonce)}">${siteCss()}</style>
${jsonLd}
</head>
<body class="${escapeHtml(bodyClass)}">
<a class="skip-link" href="#main">Skip to content</a>
${renderHeader({ site, viewer, path })}
<main id="main">${body}</main>
${renderFooter(site)}
${includeApp ? renderHelp({ nonce }) : ""}
<div class="feedback-modal" data-feedback-modal hidden>
  <div class="feedback-backdrop" data-feedback-close></div>
  <section class="feedback-panel" role="dialog" aria-modal="true" aria-labelledby="feedback-title">
    <button class="feedback-close" type="button" data-feedback-close aria-label="Close feedback">×</button>
    <p class="eyebrow">Feedback</p>
    <h2 id="feedback-title">Tell the owner</h2>
    <p class="small muted">Goes directly to the owner’s inbox. No account needed.</p>
    <form data-feedback-form>
      <div class="field">
        <label for="feedback-message">What should change?</label>
        <textarea class="input" id="feedback-message" name="message" required minlength="10" maxlength="2000" rows="5" placeholder="What broke, what confused you, or what should exist?"></textarea>
      </div>
      <div class="field">
        <label for="feedback-email">Email (optional, for a reply)</label>
        <input class="input" id="feedback-email" name="email" type="email" autocomplete="email" placeholder="you@example.com">
      </div>
      <div class="hp" aria-hidden="true">
        <label for="feedback-website">Website</label>
        <input id="feedback-website" name="website" type="text" tabindex="-1" autocomplete="off">
      </div>
      <button class="btn btn-primary" type="submit">Send feedback</button>
      <p class="form-error" data-feedback-error role="alert"></p>
    </form>
  </section>
</div>
<div class="toast-region" data-toast-region aria-live="polite" aria-atomic="false"></div>
${includeApp ? `<script src="/analytics.js?v=20261124-2" defer></script><script src="/app.js?v=20261124" defer></script><script src="/help.js?v=20261127" defer></script><script src="/reading.js?v=20261028" defer></script>` : ""}
${includeMaker ? `<script src="/maker.js?v=20261124-2" defer></script>` : ""}
${includeAlignment ? `<script src="/alignment.js?v=20261027-2" defer></script>` : ""}
${includeDatapack ? `<script src="/minecraft-datapack.js?v=20261127" defer></script>` : ""}
${includeWithFriends ? `<script src="/with-friends.js?v=20261201-2" defer></script>` : ""}
${includeSlgTracker ? `<script src="/slg-alliance-tracker.js?v=20261203" defer></script>` : ""}
${includePzB42Map ? `<script src="/b42-map-project-zomboid.js?v=20261204" defer></script>` : ""}
${includeFgoSim ? `<script src="/fgo-material-simulator.js?v=20261204-2" defer></script>` : ""}
${includeBlindRank ? `<script src="/blind-rank.js?v=20261124" defer></script>` : ""}
${includePay ? `<script src="/pay.js?v=20261028-1" defer></script>` : ""}
</body>
</html>`;
}

export function renderHeader({ site, viewer, path }) {
  const links = [
    ["/tier-lists", "Tier Lists"],
    ["/templates", "Templates"],
    ["/tier-list-maker", "Maker"],
    ["/blind-rank", "Blind Rank"],
    ["/alignment-chart-maker", "Alignment"],
    ["/pricing", "Pricing"],
  ];
  const nav = links
    .map(
      ([href, label]) =>
        `<a href="${href}"${isCurrent(path, href) ? ' aria-current="page"' : ""}>${label}</a>`,
    )
    .join("");
  const auth = viewer
    ? `<a class="btn btn-sm" href="/account">${escapeHtml(shortEmail(viewer.email))}</a>`
    : `<a class="btn btn-sm" href="/login?next=${encodeURIComponent(path)}" rel="nofollow">Log in</a>`;
  return `<header class="site-head">
  <div class="wrap head-inner">
    <a class="brand" href="/">
      <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
      <span><span>${escapeHtml(site.name)}</span><small>rank anything</small></span>
    </a>
    <input type="checkbox" id="site-nav-toggle" class="nav-toggle" hidden>
    <label for="site-nav-toggle" class="menu-toggle" aria-label="Toggle navigation menu">Menu</label>
    <nav class="nav" aria-label="Primary">${nav}</nav>
    <div class="head-actions">
      ${auth}
      <a class="btn btn-sm btn-primary" href="/tier-list-maker">Make a list</a>
    </div>
  </div>
</header>`;
}

export function renderFooter(site) {
  const year = new Date().getFullYear();
  return `<footer class="site-foot">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a class="brand" href="/">
          <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
          <span><span>${escapeHtml(site.name)}</span><small>rank anything</small></span>
        </a>
        <p class="small muted foot-copy">A free tier list maker and a public board for the things people argue about. English only, no account required to rank.</p>
      </div>
      <div>
        <h3>Browse</h3>
        <a href="/tier-lists">All tier lists</a>
        <a href="/templates">Templates</a>
        <a href="/tier-lists/gaming">Gaming</a>
        <a href="/tier-lists/anime-manga">Anime &amp; Manga</a>
        <a href="/tier-lists/movies-tv">Movies &amp; TV</a>
        <a href="/trending">Trending now</a>
        <a href="/blog">Guides</a>
      </div>
      <div>
        <h3>Make</h3>
        <a href="/tier-list-maker">Tier list maker</a>
        <a href="/with-friends">Tier list with friends</a>
        <a href="/blind-rank">Blind Rank 1–10</a>
        <a href="/tier-list-template">Tier list template</a>
        <a href="/ranking-maker">Ranking maker</a>
        <a href="/alignment-chart-maker">Alignment chart maker</a>
        <a href="/minecraft-datapack-maker">Minecraft datapack maker</a>
        <a href="/slg-alliance-contribution-tracker">SLG alliance tracker</a>
        <a href="/b42-map-project-zomboid">Project Zomboid B42 map</a>
        <a href="/fgo-material-simulator">FGO material simulator</a>
        <a href="/4k-tier-list-export">4K PNG export</a>
        <a href="/tier-list-maker#how-it-works">How it works</a>
        <a href="/tier-list-maker#faq">Maker FAQ</a>
        <a href="/tier-lists">Starter rosters</a>
        <a href="/pricing">Pricing</a>
      </div>
      <div>
        <h3>Site</h3>
        <a href="/about">About</a>
        <a href="/contact">Contact</a>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
        <a href="/llms.txt">llms.txt</a>
      </div>
    </div>
    <div class="foot-note">
      <span>© ${year} ${escapeHtml(site.name)}. Rankings are editorial opinions plus community votes, not publisher data.</span>
      <span>Not affiliated with any game, studio or franchise named on this site.</span>
    </div>
  </div>
</footer>`;
}

function renderMarketingTags({ site, nonce, path, status = 200 }) {
  const privatePath = path.startsWith("/admin") || path.startsWith("/account") || path.startsWith("/login") || path.startsWith("/t/") || path.startsWith("/a/") || path.startsWith("/d/") || path.startsWith("/api");
  if (privatePath) return "";
  // No ad script on pages where money changes hands or on error pages (404+).
  // Static adsbygoogle.js is never emitted unconditionally: PVUV Strict
  // Real-Human Mode injects it on ad-allowed pages only after human
  // verification, preserving ownership verification via <meta>.
  const moneyPath = path === "/pricing" || path === "/4k-tier-list-export" || path.startsWith("/order");
  const isError = Number(status) >= 400;
  const allowAds = Boolean(site.adsenseClient) && !moneyPath && !isError;
  const adsenseMeta = allowAds
    ? `<meta name="adsense-slot-removed" content="${escapeHtml(site.adsenseClient)}">`
    : "";
  const adGuardAttrs = allowAds
    ? ` data-adguard="strict" data-adclient="${escapeHtml(site.adsenseClient)}"`
    : "";
  const pvuv = `<script defer nonce="${escapeHtml(nonce)}" src="https://pvuv.liangchenmei.com/f.js" data-site="qfajhREC" data-api="https://in-pvuv.liangchenmei.com"${adGuardAttrs}></script>`;
  const ga = site.gaMeasurementId
    ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(site.gaMeasurementId)}"></script>
<script nonce="${escapeHtml(nonce)}">window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${escapeHtml(site.gaMeasurementId)}',{anonymize_ip:true});</script>`
    : "";
  const plausible = site.plausibleOrigin
    ? `<script defer data-domain="${escapeHtml(site.host)}" src="${escapeHtml(site.plausibleOrigin)}/js/script.js"></script>
<script nonce="${escapeHtml(nonce)}">window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)};</script>`
    : "";
  return `${adsenseMeta}${pvuv}${ga}${plausible}`;
}

function isCurrent(path, href) {
  if (href === "/") return path === "/";
  return path === href || path.startsWith(`${href}/`);
}

function shortEmail(email) {
  const value = String(email || "");
  if (value.length <= 22) return value;
  const [local, domain] = value.split("@");
  return `${local.slice(0, 10)}…@${domain || ""}`;
}
