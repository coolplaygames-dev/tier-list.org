import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { adsensePublisher, createSiteConfig } from "../src/config/site.js";
import { adsTxt } from "../src/seo/files.js";
import { renderDocument } from "../src/ui/layout.js";
import { renderEmbed } from "../src/pages/embed.js";

const CLIENT = "ca-pub-6518671486815701";
const EXTRA_CLIENTS = "ca-pub-8750242910986967";
const LINE = "google.com, pub-6518671486815701, DIRECT, f08c47fec0942fa0\ngoogle.com, pub-8750242910986967, DIRECT, f08c47fec0942fa0\n";

function siteWith(client, extraClients = "") {
  return createSiteConfig({
    SITE_ORIGIN: "https://tier-list.org",
    ADSENSE_CLIENT: client,
    ADSENSE_EXTRA_CLIENTS: extraClients,
  });
}

function page(path, client = CLIENT, status = 200) {
  return renderDocument({
    site: siteWith(client),
    meta: { title: "Tier List", description: "Rank anything", canonical: `https://tier-list.org${path}` },
    body: "<h1>Rank anything</h1>",
    nonce: "n1",
    path,
    status,
  });
}

test("a public page carries the AdSense account meta and strict PVUV AdGuard without static adsbygoogle.js", () => {
  for (const path of ["/", "/tier-lists", "/tier-list-maker", "/blog", "/about", "/privacy", "/contact", "/trending"]) {
    const html = page(path);
    assert.match(html, new RegExp(`name="adsense-slot-removed" content="${CLIENT}"`), path);
    assert.equal(html.includes("adsbygoogle.js"), false, `${path} must not emit static adsbygoogle.js`);
    assert.equal((html.match(/https:\/\/pvuv\.liangchenmei\.com\/f\.js/g) || []).length, 1, `${path} must emit PVUV once`);
    assert.match(
      html,
      new RegExp(
        `<script defer nonce="n1" src="https://pvuv\\.liangchenmei\\.com/f\\.js" data-site="qfajhREC" data-api="https://in-pvuv\\.liangchenmei\\.com" data-adguard="strict" data-adclient="${CLIENT}"></script>`,
      ),
      path,
    );
  }
});

test("the loader follows the configured publisher instead of a second hardcoded id", () => {
  const other = "ca-pub-1234567890123456";
  const html = page("/tier-lists", other);
  assert.match(html, new RegExp(`data-adclient="${other}"`));
  assert.equal(html.includes(CLIENT), false);
  assert.equal(adsTxt(siteWith(other)), "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n");
});

test("ads.txt authorises the same publisher the pages call, with the ca- prefix removed", () => {
  assert.equal(adsensePublisher(CLIENT), "pub-6518671486815701");
  assert.equal(adsTxt(siteWith(CLIENT, EXTRA_CLIENTS)), LINE);
});

test("a missing publisher serves no ad tag and an empty ads.txt", () => {
  const site = createSiteConfig({ SITE_ORIGIN: "https://tier-list.org" });
  assert.equal(site.adsenseClient, "");
  assert.equal(adsTxt(site), "");
  const html = renderDocument({
    site,
    meta: { title: "Tier List", description: "Rank anything", canonical: "https://tier-list.org/" },
    body: "<h1>Rank anything</h1>",
    nonce: "n1",
    path: "/",
  });
  assert.equal(html.includes("adsbygoogle.js"), false);
  assert.equal(html.includes("adsense-slot-removed"), false);
  assert.equal(html.includes("data-adguard"), false);
  assert.equal(html.includes("data-adclient"), false);
});

test("a malformed publisher fails while the config is built", () => {
  for (const client of ["pub-6518671486815701", "ca-pub-268", "<script>", "ca-pub-not-a-number"]) {
    assert.throws(
      () => createSiteConfig({ SITE_ORIGIN: "https://tier-list.org", ADSENSE_CLIENT: client }),
      /invalid ADSENSE_CLIENT/,
      client,
    );
  }
  assert.equal(siteWith(`  ${CLIENT}\n`).adsenseClient, CLIENT);
});

test("ads stay off the pages that take money, private pages, 404 pages, and the embed frame", () => {
  for (const path of ["/pricing", "/order/success", "/login", "/account", "/admin", "/t/tl_example", "/a/ac_example", "/api/health"]) {
    const html = page(path);
    assert.equal(html.includes("adsbygoogle.js"), false, path);
    assert.equal(html.includes("data-adguard"), false, `${path} must not emit data-adguard`);
    assert.equal(html.includes("data-adclient"), false, `${path} must not emit data-adclient`);
  }
  const notFound = page("/missing-page", CLIENT, 404);
  assert.equal(notFound.includes("adsbygoogle.js"), false, "404 must not emit adsbygoogle.js");
  assert.equal(notFound.includes("data-adguard"), false, "404 must not emit data-adguard");
  assert.equal(notFound.includes("data-adclient"), false, "404 must not emit data-adclient");
  const embed = renderEmbed({
    site: siteWith(CLIENT),
    list: { id: "tl_example", title: "Example", data: JSON.stringify({ rows: [], pool: [] }) },
  });
  assert.equal(embed.includes("adsbygoogle.js"), false);
  assert.equal(embed.includes("adsense-slot-removed"), false);
  assert.equal(embed.includes("data-adguard"), false);
});

test("production config names the publishers the pages and ads.txt must serve", () => {
  const source = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
  const client = source.match(/"ADSENSE_CLIENT"\s*:\s*"(ca-pub-\d{16})"/)?.[1];
  assert.ok(client, "wrangler.jsonc is missing ADSENSE_CLIENT");
  assert.equal(client, CLIENT);
  const extra = source.match(/"ADSENSE_EXTRA_CLIENTS"\s*:\s*"([^"]*)"/)?.[1] || "";
  assert.equal(extra, EXTRA_CLIENTS);
  assert.equal(adsTxt(siteWith(client, extra)), LINE);
});
