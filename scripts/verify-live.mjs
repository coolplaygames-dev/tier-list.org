#!/usr/bin/env node
// Post-deploy checks that a browser would notice: the health tag, SSR output,
// the sitemap and the security headers. Exit 0 only if every check passes.

const BASE = (process.env.BASE_URL || "https://tier-list.org").replace(/\/$/, "");
const EXPECT_SHA = process.env.EXPECT_SHA || "";
const failures = [];
const checks = [];

async function get(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, { redirect: "manual", signal: AbortSignal.timeout(20_000), ...options });
  const body = await response.text();
  return { response, body };
}

const health = await get("/api/health");
check("health status", health.response.status === 200, String(health.response.status));
try {
  const json = JSON.parse(health.body);
  check("health ready", json.status === "ready", json.status);
  check("database", json.db === true, String(json.db));
  if (EXPECT_SHA) check("commit tag", json.commit === EXPECT_SHA, `${json.commit} != ${EXPECT_SHA}`);
  console.log(`health: commit=${json.commit} version=${json.version} db=${json.db} email=${json.email} digest=${json.digest}`);
} catch (error) {
  failures.push(`health JSON: ${error.message}`);
}

for (const [name, path, marker] of [
  ["home", "/", "Rank anything"],
  ["keyword", "/tier-list/genshin-impact", "Genshin Impact Tier List"],
  ["directory", "/tier-lists", "Every tier list"],
  ["maker", "/tier-list-maker", "Tier list maker"],
  ["trending", "/trending", "Trending tier lists"],
  ["about", "/about", "Rankings with the seams showing"],
  ["pricing", "/pricing", "Pro export"],
]) {
  const { response, body } = await get(path);
  check(`${name} 200`, response.status === 200, String(response.status));
  check(`${name} marker`, body.includes(marker), `missing “${marker}”`);
  check(`${name} h1`, (body.match(/<h1[\s>]/g) || []).length === 1, "expected exactly one h1");
  check(`${name} no inline style`, !body.includes('style="'), "inline style attribute present");
  const csp = response.headers.get("content-security-policy") || "";
  check(`${name} CSP`, csp.includes("default-src 'self'"), "missing CSP");
  // The existing checkout sheet injects shadow-root styles on /pricing.
  // Its style exception is deliberate; scripts remain nonce-gated everywhere.
  const strictDirectives = name === "pricing" ? ["script-src"] : ["style-src", "script-src"];
  const blocked = strictDirectives.filter((directive) => {
    const match = csp.match(new RegExp(`(?:^|;)\\s*${directive}\\s+([^;]*)`));
    return ((match && match[1]) || "").includes("unsafe-inline");
  });
  check(`${name} no unsafe-inline`, blocked.length === 0, `unsafe-inline in ${blocked.join(", ")}`);
  const cacheControl = response.headers.get("cache-control") || "";
  if (name === "pricing") {
    check(`${name} cache-control no-store`, cacheControl === "no-store", cacheControl || "missing");
  } else {
    check(
      `${name} cache-control public revalidate`,
      cacheControl === "public, max-age=0, must-revalidate",
      cacheControl || "missing",
    );
  }
}

const sitemap = await get("/sitemap.xml");
check("sitemap 200", sitemap.response.status === 200, String(sitemap.response.status));
check("sitemap has keyword", sitemap.body.includes("/tier-list/genshin-impact"), "missing keyword URL");
check("sitemap has maker", sitemap.body.includes("/tier-list-maker"), "missing maker URL");
check("sitemap has pricing", sitemap.body.includes("/pricing"), "missing pricing URL");
check("sitemap excludes legal", !/<loc>[^<]+\/(privacy|terms)<\/loc>/.test(sitemap.body), "legal pages still indexed by sitemap");
for (const path of ["/privacy", "/terms"]) {
  const legal = await get(path);
  check(`${path} readable noindex`, legal.response.status === 200 && legal.body.includes('name="robots" content="noindex,follow"'), "legal policy missing or still indexable");
}
const robots = await get("/robots.txt");
check("robots sitemap", robots.body.includes("Sitemap:"), "missing sitemap declaration");
check("robots admin", robots.body.includes("Disallow: /admin"), "admin is crawlable");

const advertised = await get("/");
check(
  "home pvuv beacon",
  advertised.body.includes('src="https://pvuv.liangchenmei.com/f.js"') &&
    advertised.body.includes('data-site="qfajhREC"'),
  "missing pvuv beacon",
);

const legacy = await get("/t/not-a-list");
check("missing list 404", legacy.response.status === 404, String(legacy.response.status));

// The order page is the only surface checkout can land on, so it must exist and
// must not claim a purchase from an id that is not in the ledger.
const order = await get("/order/success?session_id=cs_not_a_real_session");
check("order page 200", order.response.status === 200, String(order.response.status));
check("order page noindex", order.body.includes('name="robots" content="noindex'), "missing noindex");
check("order page honest", order.body.includes("could not find that order"), "claims an order it cannot find");

// A query pasted into the address bar is a path, not a board slug. Both the
// typed form and a bare role word must land on a published board with a 301.
for (const [path, target] of [
  ["/tier-list/valorant-tier-list", "/tier-list/valorant"],
  ["/tier-list/afk-arena-tier-list", "/tier-list/afk-arena"],
  ["/tier-list/jungle", "/tier-list/lol-jungle"],
]) {
  const { response } = await get(path);
  const location = response.headers.get("location") || "";
  check(`${path} 301`, response.status === 301, String(response.status));
  check(`${path} target`, location.endsWith(target), location || "no location");
}

if (failures.length) {
  console.error(`FAIL — ${BASE}\n${failures.join("\n")}`);
  process.exit(1);
}
console.log(`PASS — ${checks.length} checks against ${BASE}`);

function check(name, condition, detail = "") {
  checks.push(name);
  if (!condition) failures.push(`${name}: ${detail}`);
}
