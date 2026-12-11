import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import worker from "../src/worker.js";
import { KEYWORDS } from "../src/data/keywords.js";
import { MAKER_LANDINGS, makerLandingHref } from "../src/data/maker-landings.js";
import { TEMPLATE_COLLECTIONS } from "../src/data/template-collections.js";
import { BLOG_POSTS } from "../src/content/blog.js";

const env = {
  SITE_ORIGIN: "https://tier-list.org", FALLBACK_KEYWORDS: "true",
  DB: { prepare() { throw new Error("Offline database fixture"); } },
};

test("public pages, help and feedback remain English even for a Chinese browser", async () => {
  const paths = ["/", "/tier-list-maker", "/blind-rank", "/blind-rank?topic=aba", "/templates", "/4k-tier-list-export", "/pricing", "/blog", "/contact",
    ...TEMPLATE_COLLECTIONS.map((collection) => `/templates/${collection.slug}`),
    ...MAKER_LANDINGS.map((landing) => makerLandingHref(landing)),
    ...BLOG_POSTS.map((post) => `/blog/${post.slug}`),
    ...KEYWORDS.map((keyword) => `/tier-list/${keyword.slug}`)];
  for (const path of paths) {
    const response = await worker.fetch(new Request(`https://tier-list.org${path}`, {
      headers: { "accept-language": "zh-CN,zh;q=0.9,en;q=0.8" },
    }), env, { waitUntil() {} });
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, /<html lang="en">/, path);
    assert.equal(/\p{Script=Han}/u.test(html), false, `${path} contains Chinese product text`);
    assert.doesNotMatch(html, /data-(?:help|maker)-language/, `${path} offers an unsupported language`);
    assert.match(html, /Quick help/, path);
    assert.match(html, /Send feedback/, path);
  }
});
test("older cached clients cannot restore Chinese product controls", () => {
  const source = readFileSync(new URL("../public/maker-locale.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /\p{Script=Han}/u);
  const context = { window: {} };
  runInNewContext(source, context);
  assert.equal(context.window.TierMakerLocale.text("Saved {count}", { count: 2 }, "zh"), "Saved 2");
  const root = {};
  context.window.TierMakerLocale.apply(root, "zh");
  assert.equal(root.lang, "en");
});
