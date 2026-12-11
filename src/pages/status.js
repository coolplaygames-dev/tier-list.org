import { pageMeta } from "../seo/meta.js";
import { escapeHtml } from "../ui/escape.js";

export function renderNotFound({ site }) {
  const meta = pageMeta({
    site,
    title: "Page not found",
    description: "That address does not match a published tier list. Browse the directory or open the maker.",
    path: "/404",
    robots: "noindex,nofollow",
  });
  return {
    meta,
    schema: [],
    body: statusBody({
      site,
      code: "404",
      title: "That board is not here",
      text: "The address may be wrong, or the page may have been unpublished. The directory and the maker still work.",
    }),
    status: 404,
    includeMaker: false,
  };
}

export function renderGone({ site }) {
  const meta = pageMeta({
    site,
    title: "Page retired",
    description: "This address was retired so it does not compete with the canonical page for the same subject.",
    path: "/410",
    robots: "noindex,nofollow",
  });
  return {
    meta,
    schema: [],
    body: statusBody({
      site,
      code: "410",
      title: "This page was retired",
      text: "It duplicated another board, or it was never a real roster. The canonical page and the directory still work.",
    }),
    status: 410,
    includeMaker: false,
  };
}

export function renderError({ site }) {
  const meta = pageMeta({
    site,
    title: "Something went wrong",
    description: "The site hit an error. Try again, or use the maker directly.",
    path: "/error",
    robots: "noindex,nofollow",
  });
  return {
    meta,
    schema: [],
    body: statusBody({
      site,
      code: "500",
      title: "A real error, not a fake one",
      text: "The request failed before the page could be built. Try again in a moment. If it keeps happening, email the support address with the time and the URL.",
    }),
    status: 500,
    includeMaker: false,
  };
}

export function renderConfigurationError({ site, message }) {
  const meta = pageMeta({
    site,
    title: "Configuration error",
    description: "The site is deployed without a required setting.",
    path: "/error",
    robots: "noindex,nofollow",
  });
  return {
    meta,
    schema: [],
    body: statusBody({
      site,
      code: "503",
      title: "The site is not configured",
      text: message,
    }),
    status: 503,
    includeMaker: false,
  };
}

function statusBody({ site, code, title, text }) {
  return `<div class="wrap page-head">
  <p class="eyebrow">${escapeHtml(code)}</p>
  <h1>${escapeHtml(title)}</h1>
  <p class="lede">${escapeHtml(text)}</p>
  <div class="hero-actions">
    <a class="btn btn-primary" href="/tier-list-maker">Open the maker</a>
    <a class="btn" href="/tier-lists">Browse tier lists</a>
    <a class="btn" href="/">Home</a>
  </div>
</div>
<section class="section-tight"><div class="wrap">
  <div class="grid cols-3">
    <a class="card card-hover" href="/tier-lists/gaming"><p class="card-kicker">🎮 Gaming</p><h3>Game tier lists</h3><p class="small muted">Characters, champions, classes and builds.</p></a>
    <a class="card card-hover" href="/tier-lists/anime-manga"><p class="card-kicker">🍥 Anime</p><h3>Anime tier lists</h3><p class="small muted">Series and characters, ranked.</p></a>
    <a class="card card-hover" href="/trending"><p class="card-kicker">📈 Trends</p><h3>What is moving</h3><p class="small muted">The live queue from Google Trends related searches.</p></a>
  </div>
</div></section>`;
}
