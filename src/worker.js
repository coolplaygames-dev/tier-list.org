// Cloudflare Worker entry: canonical host, routing, the HTML shell, the daily
// digest and housekeeping. Page markup lives in src/pages/*, the API in
// src/api/*, and this file only decides which of them answers.

import { createSiteConfig, isAdmin } from "./config/site.js";
import { readSession } from "./auth/session.js";
import { routeApi } from "./api/index.js";
import { aggregates } from "./db/votes.js";
import { getList } from "./db/lists.js";
import { listsForUser } from "./db/lists.js";
import { getAlignment } from "./db/alignments.js";
import { getOrder } from "./db/orders.js";
import { alignmentFromRow } from "./lib/alignment.js";
import { loadAdminSummary } from "./db/admin.js";
import { digestPayload, dailyReportPayload } from "./db/admin.js";
import { approveAllPending, consumeDecisionToken, digestDecisionLinks } from "./db/decisions.js";
import { approve, findBySlug } from "./db/keywords.js";
import { sendReceipt } from "./notify/feishu.js";
import { sendDailyReport } from "./notify/daily-report.js";
import { send as sendEmail } from "./notify/email.js";
import { lastSuccessfulRun, latestWindowRun } from "./db/trend-runs.js";
import { logEvent } from "./db/events.js";
import { prune as pruneRateLimits } from "./db/rate-limits.js";
import { pruneCodes } from "./db/email-codes.js";
import { pruneSessions } from "./db/sessions.js";
import { pruneEvents } from "./db/events.js";
import {
  categoriesWithCounts,
  categoryBySlug,
  loadPublished,
  pageById,
  pageForSlug,
  relatedFor,
  updatesFor,
} from "./content/pages.js";
import { trending } from "./db/keywords.js";
import { BLOG_BY_SLUG } from "./content/blog.js";
import { QUERY_ALIASES } from "./data/query-aliases.js";
import { KEYWORD_BY_SLUG } from "./data/keywords.js";
import { PAGE_REDIRECTS } from "./data/curation.js";
import { slugFromQuery, slugFromTerm } from "./lib/terms.js";
import { WINDOWS } from "./trends/google-trends.js";
import { sendDigest } from "./notify/feishu.js";
import { adsTxt, llmsFullTxt, llmsTxt, robotsTxt, sitemapXml } from "./seo/files.js";
import { isCuratedIndexBoard } from "./seo/index-curation.js";
import { pageMeta } from "./seo/meta.js";
import { renderDocument } from "./ui/layout.js";
import { json, randomNonce, readCookie, redirect, sameOrigin, securityHeaders } from "./lib/http.js";
import { requireDb, safeNext } from "./lib/validate.js";
import { renderHome } from "./pages/home.js";
import { renderCategory, renderDirectory } from "./pages/directory.js";
import { renderTemplates } from "./pages/templates.js";
import { renderExport4k } from "./pages/export-4k.js";
import { renderWorkflowLanding, workflowPageByPath } from "./pages/workflow-landing.js";
import { collectionBySlug, resolveCollection } from "./data/template-collections.js";
import {
  makerLandingByPath,
  makerLandingByRootPath,
  makerLandingBySlug,
  makerLandingHref,
} from "./data/maker-landings.js";
import { renderEmbed } from "./pages/embed.js";
import { renderKeyword } from "./pages/keyword.js";
import { renderFacet } from "./pages/facet.js";
import { facetEntry, facetsForSlug } from "./content/facets.js";
import { renderMakerPage, blankBoard } from "./pages/maker.js";
import { renderMakerLanding } from "./pages/maker-landing.js";
import { renderAlignmentChart, renderAlignmentMaker } from "./pages/alignment.js";
import { renderMinecraftDatapackMaker } from "./pages/minecraft-datapack.js";
import { renderWithFriends } from "./pages/with-friends.js";
import { renderSlgAllianceTracker } from "./pages/slg-alliance-tracker.js";
import { renderB42Map } from "./pages/b42-map-project-zomboid.js";
import { renderFgoMaterialSimulator } from "./pages/fgo-material-simulator.js";
export { TierRoomDO } from "./do/tier-room.js";
import { renderBlindRank, resolveBlindTopic } from "./pages/blind-rank.js";
import { renderTrending } from "./pages/trending.js";
import { renderBlogIndex, renderBlogPost } from "./pages/blog.js";
import { renderLogin } from "./pages/login.js";
import { renderAccount } from "./pages/account.js";
import { renderShared } from "./pages/shared.js";
import { renderAdminKeyword, renderAdminOverview } from "./pages/admin.js";
import { renderAbout, renderContact, renderPrivacy, renderTerms } from "./pages/legal.js";
import { renderConfigurationError, renderError, renderGone, renderNotFound } from "./pages/status.js";
import { renderOrderSuccess } from "./pages/order.js";
import { renderPricing } from "./pages/pricing.js";
import { readPaymentConfig } from "./config/payments.js";
import { proUnlocked } from "./api/entitlement.js";
import { secureCookies } from "./api/checkout-status.js";
import { PRO_COOKIE, issueProToken, proCookie, readProToken } from "./payments/entitlement.js";
import { renderDecisionResult } from "./pages/decision.js";

// A guide is more useful with a live board than with a link to a separate page.
// These are existing published rosters, loaded from D1; the blog still renders
// with a blank maker if the row is unavailable.
const BLOG_MAKER = {
  "what-is-a-tier-list": "genshin-impact",
  "s-tier-meaning": "genshin-impact",
  "how-to-make-a-tier-list": "fruit",
  "tier-list-template-guide": "haikyuu-characters",
  "tier-list-ideas-for-gaming": "tekken-8",
  "anime-tier-list-guide": "haikyuu-characters",
  "tier-list-vs-ranking": "fruit",
  "how-to-share-a-tier-list": "genshin-impact",
  "tier-list-maker-on-mobile": "fruit",
  "tier-list-examples": "fruit",
};

const QUERY_ALIAS_BY_SLUG = new Map(
  Object.entries(QUERY_ALIASES).map(([term, slug]) => [slugFromTerm(term), slug]),
);

// The same query also arrives as a URL: "/tier-list/valorant-tier-list". The
// map above is keyed by the board slug, so it cannot answer that shape. Keep
// the first target when two spellings collapse onto one path, so the table
// does not depend on object order.
const QUERY_ALIAS_BY_TYPED_PATH = (() => {
  const map = new Map();
  for (const [term, slug] of Object.entries(QUERY_ALIASES)) {
    const key = slugFromQuery(term);
    if (!key || key === slug || map.has(key)) continue;
    map.set(key, slug);
  }
  return map;
})();

// People paste a query, and a query puts "tier list" at the end ("lol tier
// list"), while the board slug strips the words from the front. Neither map
// above answers "/tier-list/lol", so it 404s even though the board exists. A
// short key is registered only when every alias that reduces to it agrees on
// one target, so "honkai" cannot silently pick between two games.
const QUERY_ALIAS_BY_SHORT_SLUG = (() => {
  const map = new Map();
  const disputed = new Set();
  for (const [term, slug] of Object.entries(QUERY_ALIASES)) {
    const key = slugFromTerm(term.replace(/\s+tier\s*lists?$/i, ""));
    if (key.length < 2 || key === slug) continue;
    const claimed = map.get(key);
    if (claimed && claimed !== slug) disputed.add(key);
    else map.set(key, slug);
  }
  for (const key of disputed) map.delete(key);
  return map;
})();

const STATIC_FILE = /\.(?:css|js|mjs|png|jpg|jpeg|webp|svg|ico|webmanifest|txt|xml|woff2?)$/i;

// "/tier-list/tekken-8-maker" and "/tier-list/tekken-8-tier-list-maker" are
// how a typed "<board> tier list maker" reaches us. Strip the maker words and
// hand the remainder to the alias maps, which already know the short forms
// ("hsr", "lol") that a two-word board does not. No curated slug ends in
// "-maker", so the suffix itself is unambiguous.
function makerSuffixBoard(slug) {
  if (!slug.endsWith("-maker")) return null;
  const base = slug.slice(0, -"-maker".length).replace(/-tier-list$/, "");
  if (base.length < 2) return null;
  if (KEYWORD_BY_SLUG.has(base)) return base;
  return (
    QUERY_ALIAS_BY_SLUG.get(base) ||
    QUERY_ALIAS_BY_TYPED_PATH.get(base) ||
    QUERY_ALIAS_BY_SHORT_SLUG.get(base) ||
    null
  );
}

export default {
  async fetch(request, env, ctx) {
    let site;
    try {
      site = createSiteConfig(env);
    } catch (error) {
      console.error(`site_config_error: ${error.message}`);
      return respondWithView(request, {
        env,
        site: createSiteConfigFallback(env),
        view: renderConfigurationError({ site: createSiteConfigFallback(env), message: error.message }),
        status: 503,
      });
    }
    const url = new URL(request.url);
    const canonical = canonicalRedirect(request, url, site);
    if (canonical) return canonical;

    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      const response = await routeApi({ request, env, site, url });
      if (response) return response;
      return json({ error: "not found" }, 404);
    }

    try {
      return await handleRequest({ request, env, site, url, ctx });
    } catch (error) {
      const status = Number(error?.status) || 500;
      console.error(`request_error ${url.pathname}: ${error?.stack || error?.message || error}`);
      if (status === 503) {
        return respondWithView(request, {
          env,
          site,
          view: renderConfigurationError({ site, message: error.message }),
          status,
        });
      }
      return respondWithView(request, {
        env,
        site,
        view: renderError({ site }),
        status,
      });
    }
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil(runDaily(env));
  },
};

async function handleRequest({ request, env, site, url, ctx }) {
  const path = normalisePath(url.pathname);
  const session = await readSession(request, env).catch(() => null);

  const decisionMatch = path.match(/^\/d\/([A-Za-z0-9_-]+)$/);
  if (decisionMatch) {
    return handleDecision({ request, env, site, token: decisionMatch[1] });
  }

  if (path === "/login") {
    if (session) {
      const next = safeNext(url.searchParams.get("next"), site.origin);
      return redirect(next === "/" ? "/account" : next);
    }
    return respondWithView(request, {
      env,
      site,
      view: renderLogin({ site, next: safeNext(url.searchParams.get("next"), site.origin), viewer: null }),
    });
  }

  if (path === "/account") {
    if (!session) return redirect(`/login?next=${encodeURIComponent("/account")}`);
    const lists = await listsForUser(requireDb(env), session.userId);
    return respondWithView(request, {
      env,
      site,
      view: renderAccount({ site, viewer: session, lists }),
      headers: { "x-robots-tag": "noindex, nofollow" },
    });
  }

  if (path === "/admin" || path.startsWith("/admin/")) {
    if (!session) return redirect(`/login?next=${encodeURIComponent(path)}`);
    if (!isAdmin(site, session.email)) return respondNotFound({ request, env, site });
    return handleAdmin({ request, env, site, path });
  }

  if (path === "/robots.txt") return textFile(robotsTxt(site), "text/plain; charset=utf-8");
  if (path === "/ads.txt") return textFile(adsTxt(site), "text/plain; charset=utf-8");
  if (path === "/sitemap.xml") {
    const pages = await loadPublished(env);
    const curatedPages = pages.filter(isCuratedIndexBoard);
    const categories = categoriesWithCounts(pages);
    return new Response(sitemapXml(site, curatedPages, categories, { allPages: pages }), {
      headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=300" },
    });
  }
  if (path === "/llms.txt" || path === "/llms-full.txt") {
    const pages = await loadPublished(env);
    const body = path === "/llms.txt" ? llmsTxt(site, pages) : llmsFullTxt(site, pages);
    return textFile(body, "text/plain; charset=utf-8");
  }

  if (path === "/random") {
    const pages = await loadPublished(env);
    if (!pages.length) return redirect("/tier-lists", 302);
    return redirect(pages[Math.floor(Math.random() * pages.length)].path, 302);
  }

  if (path === "/") {
    const pages = await loadPublished(env);
    const categories = categoriesWithCounts(pages);
    const updated = [...pages].sort((a, b) => timestamp(b.reviewedAt) - timestamp(a.reviewedAt) || b.score - a.score);
    return respondWithView(request, {
      env,
      site,
      view: renderHome({ site, pages, categories, updated }),
    });
  }

  if (path === "/tier-list-maker") {
    const view = await makerView({ env, url, pages: await loadPublished(env), session });
    return respondWithView(request, { env, site, view });
  }

  if (path === "/alignment-chart-maker") {
    return respondWithView(request, { env, site, view: renderAlignmentMaker({ site }) });
  }

  if (path === "/minecraft-datapack-maker") {
    return respondWithView(request, { env, site, view: renderMinecraftDatapackMaker({ site }) });
  }

  if (path === "/with-friends") {
    return respondWithView(request, { env, site, view: renderWithFriends({ site }) });
  }

  if (path === "/slg-alliance-contribution-tracker") {
    return respondWithView(request, { env, site, view: renderSlgAllianceTracker({ site }) });
  }

  if (path === "/b42-map-project-zomboid") {
    return respondWithView(request, { env, site, view: renderB42Map({ site }) });
  }

  if (path === "/fgo-material-simulator") {
    return respondWithView(request, { env, site, view: renderFgoMaterialSimulator({ site }) });
  }

  if (path === "/blind-rank") {
    const pages = await loadPublished(env);
    const requested = url.searchParams.get("topic") || "";
    const topic = resolveBlindTopic(pages, requested);
    const counts = topic?.id ? await aggregates(requireDb(env), topic.id).catch(() => new Map()) : new Map();
    return respondWithView(request, {
      env,
      site,
      view: renderBlindRank({ site, page: topic, counts, pages }),
    });
  }

  const workflowLanding = workflowPageByPath(path);
  if (workflowLanding) {
    const pages = await loadPublished(env);
    const categories = categoriesWithCounts(pages);
    return respondWithView(request, {
      env,
      site,
      view: renderWorkflowLanding({ site, workflow: workflowLanding, pages, categories }),
    });
  }

  const rootMakerLanding = makerLandingByRootPath(path);
  if (rootMakerLanding) {
    const page = rootMakerLanding.board
      ? await pageForSlug(env, rootMakerLanding.board).catch(() => null)
      : null;
    if (!page && !Array.isArray(rootMakerLanding.presetItems)) {
      return respondNotFound({ request, env, site });
    }
    return respondWithView(request, {
      env,
      site,
      view: renderMakerLanding({ site, landing: rootMakerLanding, page }),
    });
  }

  if (path === "/templates") {
    const requested = url.searchParams.get("category") || url.searchParams.get("collection") || "";
    if (categoryBySlug(requested) || collectionBySlug(requested)) return redirect(`/templates/${requested}`, 301);
    const pages = await loadPublished(env);
    const categories = categoriesWithCounts(pages);
    return respondWithView(request, {
      env,
      site,
      view: renderTemplates({ site, pages, categories, activeCategory: "" }),
    });
  }

  const templateCategoryMatch = path.match(/^\/templates\/([a-z0-9-]+)$/);
  if (templateCategoryMatch) {
    const slug = templateCategoryMatch[1];
    const landing = makerLandingBySlug(slug);
    if (landing) {
      if (landing.path) return redirect(makerLandingHref(landing), 301);
      const page = landing.board ? await pageForSlug(env, landing.board) : null;
      if (!page && !Array.isArray(landing.presetItems)) return respondNotFound({ request, env, site });
      return respondWithView(request, {
        env,
        site,
        view: renderMakerLanding({ site, landing, page }),
      });
    }
    const category = categoryBySlug(slug);
    const collection = category ? null : collectionBySlug(slug);
    if (!category && !collection) return respondNotFound({ request, env, site });
    const pages = await loadPublished(env);
    const categories = categoriesWithCounts(pages);
    if (collection) {
      const resolved = resolveCollection(collection, pages);
      if (!resolved || !resolved.count) return respondNotFound({ request, env, site });
      return respondWithView(request, {
        env,
        site,
        view: renderTemplates({ site, pages, categories, activeCollection: collection.slug }),
      });
    }
    return respondWithView(request, {
      env,
      site,
      view: renderTemplates({ site, pages, categories, activeCategory: category.slug }),
    });
  }

  if (path === "/4k-tier-list-export") {
    const hasCookie = Boolean(request.headers.get("cookie"));
    const [pages, unlock] = await Promise.all([
      loadPublished(env),
      hasCookie ? proUnlocked(request, env).catch(() => null) : Promise.resolve(null),
    ]);
    const pro = Boolean(unlock);
    return respondWithView(request, {
      env,
      site,
      view: {
        ...renderExport4k({ site, pages, pro }),
        publicCacheable: !pro,
      },
    });
  }

  if (path === "/tier-lists") {
    const pages = await loadPublished(env);
    const categories = categoriesWithCounts(pages);
    return respondWithView(request, {
      env,
      site,
      view: renderDirectory({ site, pages, categories, query: url.searchParams.get("q") || "", activeCategory: categoryBySlug(url.searchParams.get("category"))?.slug || "" }),
    });
  }

  const categoryMatch = path.match(/^\/tier-lists\/([a-z0-9-]+)$/);
  if (categoryMatch) {
    const category = categoryBySlug(categoryMatch[1]);
    if (!category) return respondNotFound({ request, env, site });
    const all = await loadPublished(env);
    const categories = categoriesWithCounts(all);
    const own = categories.find((entry) => entry.slug === category.slug);
    return respondWithView(request, {
      env,
      site,
      view: renderCategory({ site, category, pages: own?.pages || [], categories }),
    });
  }

  // A facet is a second view of one board, so it is only served while the
  // board itself is published. `/codes` on a slug with no harvested codes is a
  // 404 rather than an empty page, which is what keeps the facets honest.
  const facetMatch = path.match(/^\/tier-list\/([a-z0-9-]+)\/(codes|class|dps)$/);
  if (facetMatch) {
    const [, facetSlug, kind] = facetMatch;
    const entry = facetEntry(facetSlug, kind);
    const board = entry ? await pageForSlug(env, facetSlug) : null;
    if (!entry || !board) return respondNotFound({ request, env, site });
    const siblings = facetsForSlug(facetSlug)
      .filter((sibling) => sibling.kind !== kind && sibling.indexable)
      .map((sibling) => ({ label: sibling.label, path: sibling.path(facetSlug) }));
    return respondWithView(request, {
      env,
      site,
      view: renderFacet({ site, page: board, slug: facetSlug, spec: entry.spec, facet: entry.facet, siblings }),
    });
  }

  const keywordMatch = path.match(/^\/tier-list\/([a-z0-9-]+)$/);
  if (keywordMatch) {
    // "<game> tier list maker" has its own page, with the same roster loaded
    // into the editor. Send the typed URL there before the alias maps fold it
    // back onto the ranking board.
    const landingPath = makerLandingByPath(keywordMatch[1]);
    if (landingPath) return redirect(makerLandingHref(landingPath), 301);
    // A retired duplicate only redirects when the canonical page is actually
    // indexable. Otherwise the 410 below is more honest than a 301 into a 404.
    const redirectSlug = PAGE_REDIRECTS[keywordMatch[1]];
    if (redirectSlug) {
      const redirectPage = await pageForSlug(env, redirectSlug);
      if (redirectPage) return redirect(redirectPage.path, 301);
    }
    const preview = url.searchParams.get("preview") === "1" && isAdmin(site, session?.email);
    const page = await pageForSlug(env, keywordMatch[1], { includePending: preview });
    if (!page) {
      const aliasTarget =
        QUERY_ALIAS_BY_SLUG.get(keywordMatch[1]) ||
        QUERY_ALIAS_BY_TYPED_PATH.get(keywordMatch[1]) ||
        QUERY_ALIAS_BY_SHORT_SLUG.get(keywordMatch[1]) ||
        // "<board>-maker" is the typed form of "<board> tier list maker". The
        // board page already carries that roster and the editor, so the
        // suffix resolves to the board instead of a 404.
        makerSuffixBoard(keywordMatch[1]);
      if (aliasTarget && aliasTarget !== keywordMatch[1]) {
        const target = await pageForSlug(env, aliasTarget);
        if (target) return redirect(target.path, 301);
      }
      const retired = await findBySlug(requireDb(env), keywordMatch[1]).catch(() => null);
      if (retired?.status === "rejected") {
        return respondWithView(request, { env, site, view: renderGone({ site }), status: 410 });
      }
      return respondNotFound({ request, env, site });
    }
    const counts = page.id ? await aggregates(requireDb(env), page.id).catch(() => new Map()) : new Map();
    const updates = await updatesFor(env, page);
    const pages = await loadPublished(env);
    const related = relatedFor(page, pages, 8);
    const view = renderKeyword({
      site,
      page,
      counts,
      updates,
      related,
      allPages: pages,
      categoryPages: pages.filter((entry) => entry.category === page.category && entry.slug !== page.slug),
    });
    if (page.status !== "approved") {
      view.meta = { ...view.meta, robots: "noindex, nofollow" };
    }
    return respondWithView(request, { env, site, view });
  }

  if (path === "/trending") {
    const window = WINDOWS.includes(url.searchParams.get("window")) ? url.searchParams.get("window") : "now 7-d";
    const db = requireDb(env);
    const rows = await trending(db, { window, limit: 40 }).catch(() => []);
    const lastRun = await lastSuccessfulRun(db, window);
    const latestRun = await latestWindowRun(db, window);
    return respondWithView(request, {
      env,
      site,
      view: renderTrending({ site, rows, window, lastRun, latestRun }),
    });
  }

  if (path === "/blog") {
    return respondWithView(request, { env, site, view: renderBlogIndex({ site }) });
  }

  const blogMatch = path.match(/^\/blog\/([a-z0-9-]+)$/);
  if (blogMatch) {
    const post = BLOG_BY_SLUG.get(blogMatch[1]);
    if (!post) return respondNotFound({ request, env, site });
    const makerSlug = BLOG_MAKER[post.slug] || post.boards?.[0] || null;
    const makerPage = makerSlug ? await pageForSlug(env, makerSlug).catch(() => null) : null;
    return respondWithView(request, { env, site, view: renderBlogPost({ site, post, makerPage }) });
  }

  const embedMatch = path.match(/^\/embed\/t\/(tl_[A-Za-z0-9_-]+)$/);
  if (embedMatch) {
    const list = await getList(requireDb(env), embedMatch[1]);
    if (!list) return respondNotFound({ request, env, site });
    return new Response(renderEmbed({ site, list }), {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; frame-ancestors *; base-uri 'none'; form-action 'none'",
        "x-robots-tag": "noindex, nofollow",
        "x-content-type-options": "nosniff",
      },
    });
  }

  const alignmentMatch = path.match(/^\/a\/(ac_[A-Za-z0-9_-]{8,32})$/);
  if (alignmentMatch) {
    const row = await getAlignment(requireDb(env), alignmentMatch[1]);
    if (!row) return respondNotFound({ request, env, site });
    const chart = alignmentFromRow(row);
    return respondWithView(request, { env, site, view: renderAlignmentChart({ site, chart }) });
  }

  const sharedMatch = path.match(/^\/t\/(tl_[A-Za-z0-9_-]+)$/);
  if (sharedMatch) {
    const list = await getList(requireDb(env), sharedMatch[1]);
    if (!list) return respondNotFound({ request, env, site });
    return respondWithView(request, {
      env,
      site,
      view: renderShared({ site, list }),
      headers: { "x-robots-tag": "noindex, follow" },
    });
  }

  if (path === "/order/success") {
    // The order id is a lookup key, never proof: the ledger decides what the
    // page says, so a guessed id shows nothing that is not true.
    const orderId = url.searchParams.get("order_id") || "";
    const order =
      /^ord_[A-Za-z0-9_-]{8,64}$/.test(orderId) && env?.DB
        ? await getOrder(env.DB, orderId).catch(() => null)
        : null;
    // Landing here is the moment the unlock becomes usable in this browser, so
    // the cookie is issued here as well as by the status poll — a buyer who
    // closes the sheet and opens the receipt link still gets what they paid for.
    const headers = {};
    const payments = readPaymentConfig(env);
    if (order?.status === "paid" && payments.callbackSecret) {
      const token = await issueProToken(payments.callbackSecret, order.id);
      if (token) headers["set-cookie"] = proCookie(token, { secure: secureCookies(request, site) });
    }
    return respondWithView(request, { env, site, view: renderOrderSuccess({ site, order }), headers });
  }
  if (path === "/pricing") {
    const unlock = await proUnlocked(request, env).catch(() => null);
    return respondWithView(request, { env, site, view: renderPricing({ site, pro: Boolean(unlock) }) });
  }
  if (path === "/about") return respondWithView(request, { env, site, view: renderAbout({ site }) });
  if (path === "/contact") return respondWithView(request, { env, site, view: renderContact({ site }) });
  if (path === "/privacy") return respondWithView(request, { env, site, view: renderPrivacy({ site }) });
  if (path === "/terms") return respondWithView(request, { env, site, view: renderTerms({ site }) });

  if (STATIC_FILE.test(path) && env.ASSETS) {
    const asset = await env.ASSETS.fetch(new Request(new URL(path, url), request));
    if (asset.status !== 404) return asset;
  }

  return respondNotFound({ request, env, site });
}

async function makerView({ env, url, pages, session }) {
  const editId = url.searchParams.get("edit");
  if (editId && /^tl_[A-Za-z0-9_-]+$/.test(editId)) {
    const list = await getList(requireDb(env), editId);
    // Board contents are already public at /t/:id. Rendering them grants no
    // authority: updates still require the owner session or hashed edit token.
    if (list) {
      let data = { rows: [], pool: [] };
      try {
        data = JSON.parse(list.data);
      } catch {
        data = { rows: [], pool: [] };
      }
      return renderMakerPage({
        site: createSiteConfig(env),
        board: null,
        rows: Array.isArray(data.rows) ? data.rows : null,
        pool: Array.isArray(data.pool) ? data.pool : [],
        title: list.title,
        slug: "",
        listId: list.id,
        mode: "edit",
        signedIn: Boolean(session && list.user_id === session.userId),
        pages,
      });
    }
  }

  const remixId = url.searchParams.get("remix");
  if (remixId && /^tl_[A-Za-z0-9_-]+$/.test(remixId)) {
    const list = await getList(requireDb(env), remixId);
    if (list) {
      let data = { rows: [], pool: [] };
      try {
        data = JSON.parse(list.data);
      } catch {
        data = { rows: [], pool: [] };
      }
      return renderMakerPage({
        site: createSiteConfig(env),
        board: null,
        rows: Array.isArray(data.rows) ? data.rows : null,
        pool: Array.isArray(data.pool) ? data.pool : [],
        title: `${list.title} (remix)`,
        slug: "",
        listId: "",
        mode: "remix",
        signedIn: Boolean(session),
        pages,
      });
    }
  }
  const slug = url.searchParams.get("list");
  if (slug) {
    const page = await pageForSlug(env, slug);
    if (page) {
      return renderMakerPage({
        site: createSiteConfig(env),
        board: page.board,
        pool: page.board.unranked,
        title: `${page.name} Tier List`,
        slug: page.slug,
        listId: "",
        mode: "new",
        signedIn: Boolean(session),
        pages,
      });
    }
  }
  const board = blankBoard();
  return renderMakerPage({
    site: createSiteConfig(env),
    board,
    pool: board.unranked,
    title: "My tier list",
    slug: "",
    listId: "",
    mode: "new",
    signedIn: Boolean(session),
    pages,
  });
}

async function handleAdmin({ request, env, site, path }) {
  const detail = path.match(/^\/admin\/keyword\/(\d+)$/);
  if (detail) {
    const page = await pageById(env, Number(detail[1]));
    if (!page) return respondNotFound({ request, env, site });
    return respondWithView(request, {
      env,
      site,
      view: renderAdminKeyword({
        site,
        page,
        row: {
          id: page.id,
          term: page.term,
          slug: page.slug,
          window: page.window,
          first_seen_at: page.firstSeenAt,
          last_seen_at: page.lastSeenAt,
          note: page.note,
        },
      }),
      headers: { "x-robots-tag": "noindex, nofollow" },
    });
  }
  if (path !== "/admin") return respondNotFound({ request, env, site });
  const summary = await loadAdminSummary(requireDb(env));
  return respondWithView(request, {
    env,
    site,
    view: renderAdminOverview({ site, summary }),
    headers: { "x-robots-tag": "noindex, nofollow" },
  });
}

const PRIVATE_HTML_PREFIXES = ["/login", "/account", "/admin", "/order", "/checkout", "/d"];

function isPrivateHtmlPath(pathname) {
  return PRIVATE_HTML_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

async function respondWithView(request, { env, site, view, status = 200, headers = {} }) {
  const url = new URL(request.url);
  const path = normalisePath(url.pathname);
  const nonce = randomNonce();
  const viewer = view.viewer || (await readSession(request, env).catch(() => null));
  const finalStatus = Number(view.status) || status;
  const body = renderDocument({
    site,
    meta: view.meta,
    schema: view.schema,
    body: view.body,
    nonce,
    viewer,
    path: url.pathname,
    status: finalStatus,
    includeMaker: Boolean(view.includeMaker),
    includeAlignment: Boolean(view.includeAlignment),
    includeDatapack: Boolean(view.includeDatapack),
    includeWithFriends: Boolean(view.includeWithFriends),
    includeSlgTracker: Boolean(view.includeSlgTracker),
    includePzB42Map: Boolean(view.includePzB42Map),
    includeFgoSim: Boolean(view.includeFgoSim),
    includeBlindRank: Boolean(view.includeBlindRank),
    includePay: Boolean(view.includePay),
    includeApp: view.includeApp !== false,
  });
  const hasSetCookie = Object.keys(headers).some((key) => key.toLowerCase() === "set-cookie");
  const isPrivateOrPayment =
    Boolean(viewer) ||
    (Boolean(view.payments) && !view.publicCacheable) ||
    hasSetCookie ||
    Boolean(request.headers.get("authorization")) ||
    isPrivateHtmlPath(path);
  const cacheHeaders = isPrivateOrPayment
    ? { "cache-control": "no-store", vary: "Cookie" }
    : { "cache-control": "public, max-age=0, must-revalidate" };
  const responseHeaders = {
    ...securityHeaders(nonce, { payments: Boolean(view.payments), analyticsOrigin: site.plausibleOrigin }),
    ...cacheHeaders,
    ...headers,
  };
  const host = url.hostname;
  const siteHost = new URL(site.origin).hostname;
  if (host !== siteHost || String(view.meta?.robots || "").startsWith("noindex")) {
    responseHeaders["x-robots-tag"] = "noindex" + (String(view.meta?.robots || "").includes("nofollow") ? ", nofollow" : "");
  }
  if (url.protocol === "https:") {
    responseHeaders["strict-transport-security"] = "max-age=31536000; includeSubDomains";
  }
  return new Response(request.method === "HEAD" ? null : body, {
    status: finalStatus,
    headers: {
      "content-type": "text/html; charset=utf-8",
      ...responseHeaders,
    },
  });
}

async function respondNotFound({ request, env, site }) {
  return respondWithView(request, {
    env,
    site,
    view: renderNotFound({ site }),
    status: 404,
  });
}

function canonicalRedirect(request, url, site) {
  const host = url.hostname.toLowerCase();
  const preview =
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host.endsWith(".workers.dev");

  if (!preview) {
    if (host === `www.${site.host}`) {
      return redirect(`${site.origin}${url.pathname}${url.search}`, 301);
    }
    if (url.protocol === "http:" && host === site.host) {
      return redirect(`https://${site.host}${url.pathname}${url.search}`, 301);
    }
  }
  if (url.pathname === "/create") {
    return redirect(`/tier-list-maker${url.search}`, 301);
  }
  if (url.pathname.startsWith("/create/")) {
    const slug = url.pathname.slice("/create/".length).replace(/\/+$/, "");
    return redirect(KEYWORD_BY_SLUG.has(slug) ? `/tier-list-maker?list=${encodeURIComponent(slug)}` : "/tier-list-maker", 301);
  }
  if (url.pathname === "/categories" || url.pathname === "/explore") {
    return redirect(url.pathname === "/explore" ? "/tier-lists" : "/templates", 301);
  }
  if (url.pathname.startsWith("/categories/")) {
    const slug = url.pathname.slice("/categories/".length).replace(/\/+$/, "");
    const broad = {
      "anime-and-manga": "anime-manga",
      "video-games": "gaming",
      "roblox-games": "gaming",
      "tv-and-movies": "movies-tv",
      "food-and-drink": "food-drink",
      "card-games": "tabletop-tcg",
      music: "music",
      sports: "sports",
    };
    if (broad[slug]) return redirect(`/templates/${broad[slug]}`, 301);
    if (KEYWORD_BY_SLUG.has(slug)) return redirect(`/tier-list/${slug}`, 301);
    return redirect("/templates", 301);
  }
  if (url.pathname === "/alignment-chart" || url.pathname === "/create-alignment-chart" || url.pathname === "/create-alignment-chart/3x3") {
    return redirect("/alignment-chart-maker", 301);
  }
  if (url.pathname === "/street-fighter-6-tier-list" || url.pathname === "/street-fighter-6-tier-list/") {
    return redirect("/tier-list/sf6", 301);
  }
  if (url.pathname === "/tier-lists/classic") {
    return redirect("/tier-lists", 301);
  }
  if (url.pathname === "/app") {
    return redirect("/tier-list-maker", 301);
  }
  if (url.pathname === "/community-rankings") {
    return redirect("/trending", 301);
  }
  if (url.pathname === "/my-templates") {
    return redirect("/account", 301);
  }
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    return redirect(`${url.pathname.replace(/\/+$/, "")}${url.search}`, 301);
  }
  return null;
}

function normalisePath(pathname) {
  return String(pathname || "/");
}

function textFile(body, type) {
  return new Response(body, {
    headers: {
      "content-type": type,
      "cache-control": "public, max-age=0, s-maxage=300",
    },
  });
}

function timestamp(value) {
  if (!value) return 0;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

function createSiteConfigFallback(env) {
  try {
    return createSiteConfig({ ...env, SITE_ORIGIN: env.SITE_ORIGIN || "https://tier-list.org" });
  } catch {
    return {
      name: "Tier List",
      origin: "https://tier-list.org",
      host: "tier-list.org",
      supportEmail: "contact@tier-list.org",
      mailFrom: "noreply@tier-list.org",
      adminEmails: [],
    };
  }
}

async function handleDecision({ request, env, site, token }) {
  const db = requireDb(env);
  const row = await consumeDecisionToken(db, { token });
  if (!row) {
    return respondWithView(request, {
      env,
      site,
      view: renderDecisionResult({
        site,
        ok: false,
        title: "This decision link is no longer valid",
        message: "It was already used, expired, or was copied incorrectly. Open the admin queue to review the current state.",
      }),
      status: 410,
    });
  }
  let count = 0;
  let keyword = null;
  if (row.action === "approve_all") {
    count = await approveAllPending(db);
  } else if (row.action === "approve" && row.keyword_id) {
    const page = await pageById(env, Number(row.keyword_id));
    if (page) {
      await approve(db, Number(row.keyword_id));
      count = 1;
      keyword = page.slug;
    }
  }
  const receipt = await sendReceipt(env, site, { action: row.action, count, keyword });
  const receiptNote = receipt.ok
    ? "A confirmation card was sent to the Feishu group."
    : "The action was saved, but the Feishu receipt failed; check the Worker logs.";
  return respondWithView(request, {
    env,
    site,
    view: renderDecisionResult({
      site,
      ok: true,
      title: row.action === "approve_all" ? `Approved ${count} keywords` : "Keyword approved",
      message:
        (row.action === "approve_all"
          ? `The pending queue is now clear. ${count} page${count === 1 ? "" : "s"} moved to approved; pages without ten items stay noindex until a roster is added.`
          : "The page is approved.") + ` ${receiptNote}`,
      link: "/admin",
      linkLabel: "Open admin",
    }),
  });
}

async function runDaily(env) {
  let site;
  try {
    site = createSiteConfig(env);
  } catch (error) {
    console.error(`daily_config_error: ${error.message}`);
    return;
  }
  let db = null;
  try {
    db = requireDb(env);
  } catch {
    db = null;
  }

  const ingestPaused = String(env.GROWTH_INGEST_PAUSED || "").toLowerCase() === "true";
  let payload = {
    pendingCount: 0,
    approvedCount: 0,
    totalPages: 0,
    topPending: [],
    newToday: 0,
    lastRun: null,
    latestRun: null,
    stale: !ingestPaused,
    ingestPaused,
    ageHours: null,
  };
  if (db) {
    try {
      payload = await digestPayload(db, { ingestPaused });
    } catch (error) {
      console.error(`daily_digest_payload_failed: ${error?.message || error}`);
    }
  }
  let decisions = null;
  if (db && payload.pendingCount && (!ingestPaused || payload.newPages?.length)) {
    try {
      decisions = await digestDecisionLinks(db, site.origin, payload.topPending);
    } catch (error) {
      console.error(`daily_decision_links_failed: ${error?.message || error}`);
    }
  }
  const result = (ingestPaused && !payload.stale && !(payload.newPages?.length))
    ? { ok: true, skipped: "ingest_paused_no_new_pages" }
    : await sendDigest(env, site, payload, decisions);

  // Daily report email disabled per owner request (2026-11-27).
  // Set DAILY_REPORT_EMAIL_ENABLED="true" to re-enable; manual /api/admin/report still works.
  let report = { status: "disabled", reason: "daily report email disabled" };
  if (db && String(env.DAILY_REPORT_EMAIL_ENABLED || "").toLowerCase() === "true") {
    try {
      const reportPayload = await dailyReportPayload(db);
      report = await sendDailyReport(env, site, reportPayload, sendEmail);
    } catch (error) {
      console.error(`daily_report_failed: ${error?.message || error}`);
      report = { status: "failed", error: error?.message || String(error) };
    }
  }

  if (db) {
    try {
      await logEvent(db, {
        name: result.ok ? "digest_sent" : "digest_failed",
        path: "/api/cron",
        props: {
          newPages: payload.newPages?.length || 0,
          stale: Boolean(payload.stale),
          emailReport: report.status,
          emailReportError: report.error || null,
        },
        now: new Date().toISOString(),
      });
    } catch {
      /* logging must not fail the cron */
    }
    const now = new Date().toISOString();
    await Promise.allSettled([
      pruneSessions(db, now),
      pruneCodes(db, now),
      pruneRateLimits(db),
      pruneEvents(db, new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()),
    ]);
  }
}
