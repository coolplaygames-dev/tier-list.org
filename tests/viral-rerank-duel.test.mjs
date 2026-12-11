import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { siteCss } from "../src/ui/styles.js";

test("tier-list.org ships Controversial Re-Rank Duel, 9:16 Hot-Take Story Card & 50/50 tl_rerank_duel experiment", () => {
  const makerJs = readFileSync(new URL("../public/maker.js", import.meta.url), "utf8");
  assert.doesNotThrow(() => new Function(makerJs), "public/maker.js must parse cleanly");
  assert.doesNotMatch(makerJs, /\.innerHTML\s*=/, "public/maker.js must remain zero-innerHTML");
  assert.match(makerJs, /tl_rerank_duel/);
  assert.match(makerJs, /data-tl-duel-banner/);
  assert.match(makerJs, /data-tl-duel-bar/);
  assert.match(makerJs, /exportHotTakeStory/);
  assert.match(makerJs, /HOT-TAKE TIER LIST DUEL/);
  assert.match(makerJs, /\[data-maker-rows\] \.maker-row/);
  assert.match(makerJs, /data-tl-story-modal/);

  const analyticsJs = readFileSync(new URL("../public/analytics.js", import.meta.url), "utf8");
  assert.doesNotThrow(() => new Function(analyticsJs), "public/analytics.js must parse cleanly");
  assert.match(analyticsJs, /"duel_share"/);
  assert.match(analyticsJs, /"duel_story_export"/);
  assert.match(analyticsJs, /window\.pvuv/);

  const css = siteCss();
  assert.match(css, /\.tl-duel-banner/);
  assert.match(css, /\.tl-duel-bar/);
  assert.match(css, /\.tl-story-modal/);
});
