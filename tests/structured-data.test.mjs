// What /pricing tells a search engine, checked the way Google reads it.
//
// These assertions exist because Search Console reported this page twice in
// one hour on 2026-10-30: a critical "Missing field image" in Merchant
// listings and two suggestions in Product snippets. Each test below pins one
// of the answers, so a later edit cannot quietly undo it — or "fix" the
// remaining suggestion by inventing a rating.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { createSiteConfig } from "../src/config/site.js";
import { PLANS, defaultInstantPlan } from "../src/data/plans.js";
import { renderPricing } from "../src/pages/pricing.js";
import { renderDocument } from "../src/ui/layout.js";

const SITE = createSiteConfig({ SITE_ORIGIN: "https://tier-list.org" });
const INSTANT = defaultInstantPlan();
const nodes = renderPricing({ site: SITE }).schema.filter(Boolean);
const products = nodes.filter((node) => node["@type"] === "Product");

function pngSize(path) {
  const buffer = readFileSync(path);
  const signature = buffer.subarray(0, 8).toString("hex");
  assert.equal(signature, "89504e470d0a1a0a", `${path} is not a PNG`);
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

test("the pricing page marks up exactly one purchasable product", () => {
  assert.equal(products.length, 1, "one Product node, not a product per plan");
  assert.ok(INSTANT, "PLANS still has an instant tier to mark up");
});

test("the product's offer is a single fixed price read from PLANS", () => {
  const [product] = products;
  assert.ok(!Array.isArray(product.offers), "one Offer object, never an array of prices");
  assert.equal(product.offers["@type"], "Offer");
  assert.equal(product.offers.price, (INSTANT.priceCents / 100).toFixed(2));
  assert.equal(product.offers.priceCurrency, "USD");
  assert.equal(product.sku, INSTANT.sku);
  assert.ok(Number(product.offers.price) > 0, "merchant listings require a price above zero");
});

test("the shelf has no quoted package to mark up as a second offer", () => {
  assert.equal(PLANS.filter((plan) => plan.mode === "quote").length, 0);
  const serialised = JSON.stringify(products);
  assert.equal(serialised.includes("Request"), false);
  assert.ok(!serialised.includes(PLANS.find((plan) => plan.mode === "free").name));
});

test("the product image is absolute, crawlable and large enough for a rich result", () => {
  const [product] = products;
  const images = [].concat(product.image || []);
  assert.ok(images.length >= 1, "Merchant listings drop a product with no image");
  for (const url of images) {
    assert.match(url, /^https:\/\/tier-list\.org\//, "image URL is absolute and same-origin");
  }
  // The claim "there is an image at that URL" is only true if the file ships
  // in public/ at the path the markup names.
  const path = new URL(images[0]).pathname;
  const { width, height } = pngSize(fileURLToPath(new URL(`../public${path}`, import.meta.url)));
  assert.ok(width >= 500 && height >= 300, `${path} is ${width}x${height}, too small to show`);
});

test("the offer states a return policy instead of leaving it unanswered", () => {
  const policy = products[0].offers.hasMerchantReturnPolicy;
  assert.equal(policy["@type"], "MerchantReturnPolicy");
  assert.ok(policy.applicableCountry, "applicableCountry is required by Google");
  assert.match(policy.returnPolicyCategory, /^https:\/\/schema\.org\/MerchantReturn/);
});

test("no rating or review is invented to silence the Product snippet warning", () => {
  for (const product of products) {
    assert.ok(!("aggregateRating" in product), "there are no real ratings to report");
    assert.ok(!("review" in product), "there are no real reviews to report");
  }
  const faq = nodes.find((node) => node["@type"] === "FAQPage");
  assert.ok(!JSON.stringify(faq).includes("aggregateRating"));
});

test("no shipping promise is invented for a download", () => {
  for (const product of products) {
    assert.ok(!("shippingDetails" in product.offers), "nothing ships; the unlock is applied in the browser");
    assert.ok(!("shippingDetails" in product), "shipping belongs on the offer, and there is none");
  }
});

test("the rendered document carries the same product, parsed not grepped", () => {
  const view = renderPricing({ site: SITE });
  const html = renderDocument({ site: SITE, ...view, nonce: "test-nonce", path: "/pricing" });
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  assert.ok(blocks.length >= 2, "product and FAQ blocks are both present");
  const parsed = blocks.map((block) => JSON.parse(block[1]));
  const product = parsed.find((node) => node["@type"] === "Product");
  assert.ok(product, "the Product block survives rendering and escaping");
  assert.ok(product.image.length, "and still carries the image Google needs");
});
