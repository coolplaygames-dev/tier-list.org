#!/usr/bin/env node
// Submit every URL in the live sitemap to IndexNow. The key is read from
// INDEXNOW_KEY, or from the single <32-hex>.txt file in public/. No secrets are
// printed; only the host, the count and the HTTP status.

import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const base = (process.env.BASE_URL || "https://tier-list.org").replace(/\/+$/, "");

const key = process.env.INDEXNOW_KEY || (await keyFromPublic());
if (!key) fail("no IndexNow key: set INDEXNOW_KEY or add public/<32-hex>.txt");

const sitemap = await fetchText(`${base}/sitemap.xml`);
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
if (!urls.length) fail(`${base}/sitemap.xml contained no <loc> entries`);

const payload = {
  host: new URL(base).hostname,
  key,
  keyLocation: `${base}/${key}.txt`,
  urlList: urls,
};
const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload),
});
const body = await response.text();
console.log(
  JSON.stringify(
    { host: payload.host, urls: urls.length, status: response.status, body: body.slice(0, 200) },
    null,
    1,
  ),
);
if (response.status !== 200 && response.status !== 202) process.exit(1);

async function keyFromPublic() {
  const directory = join(root, "public");
  const entries = await readdir(directory);
  const candidates = entries.filter((name) => /^[a-f0-9]{32}\.txt$/i.test(name));
  if (candidates.length !== 1) return "";
  const value = (await readFile(join(directory, candidates[0]), "utf8")).trim();
  return candidates[0].replace(/\.txt$/, "") === value ? value : "";
}

async function fetchText(url) {
  const response = await fetch(url, { headers: { "user-agent": "tier-list.org indexnow" } });
  if (!response.ok) fail(`${url} returned ${response.status}`);
  return response.text();
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
