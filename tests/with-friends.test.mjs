import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import worker, { TierRoomDO } from "../src/worker.js";

function makeMemoryStorage() {
  const store = new Map();
  return {
    async get(k) {
      return store.has(k) ? structuredClone(store.get(k)) : undefined;
    },
    async put(k, v) {
      store.set(k, structuredClone(v));
    },
    async delete(k) {
      store.delete(k);
    },
  };
}

function makeRoomNamespace() {
  const instances = new Map();
  return {
    idFromName(name) {
      return name;
    },
    get(id) {
      if (!instances.has(id)) {
        instances.set(id, new TierRoomDO({ storage: makeMemoryStorage() }, {}));
      }
      return instances.get(id);
    },
  };
}

const env = {
  SITE_ORIGIN: "https://tier-list.org",
  FALLBACK_KEYWORDS: "true",
  DB: {
    prepare() {
      throw new Error("Offline database fixture");
    },
  },
};

test("/with-friends renders HTTP 200 English HTML with zero inline styles, reveal timing, and FAQPage schema", async () => {
  const res = await worker.fetch(new Request("https://tier-list.org/with-friends"), env, { waitUntil() {} });
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<h1>Tier List With Friends<\/h1>/);
  assert.match(html, /\/with-friends\.js\?v=20261201-2/);
  assert.match(html, /data-wf-make-mine checked/);
  assert.match(html, /data-wf-send-back/);
  assert.match(html, /data-wf-unlock-select/);
  assert.match(html, /Seal notes until Dec 25/);
  assert.match(html, /Seal notes until Jan 1, 2027/);
  assert.match(html, /FAQPage/);
  assert.equal(/\p{Script=Han}/u.test(html), false, "/with-friends must remain English-only");
  assert.doesNotMatch(html, /\sstyle="/, "CSP forbids inline style attributes");
});

test("/sitemap.xml includes /with-friends", async () => {
  const res = await worker.fetch(new Request("https://tier-list.org/sitemap.xml"), env, { waitUntil() {} });
  assert.equal(res.status, 200);
  const xml = await res.text();
  assert.match(xml, /<loc>https:\/\/tier-list\.org\/with-friends<\/loc>/);
});

test("public/with-friends.js encodes/decodes Room Codes & offline WF1 codes and never uses innerHTML", () => {
  const src = readFileSync(new URL("../public/with-friends.js", import.meta.url), "utf8");
  assert.doesNotMatch(src, /\.innerHTML\s*=/, "Must use textContent/createTextNode only for user text");
  assert.doesNotMatch(src, /\p{Script=Han}/u);

  const ctx = {
    window: {},
    TextEncoder,
    TextDecoder,
    btoa,
    atob,
  };
  ctx.window = ctx;
  runInNewContext(src, ctx, { filename: "with-friends.js" });
  const api = ctx.TierListWithFriends;

  assert.equal(api.parseRoomCode("R-A8K3M2P9"), "a8k3m2p9");
  assert.equal(api.parseRoomCode("not-a-code"), "");

  const liveBoard = { roomId: "a8k3m2p9", preset: "holiday_2026", host: "Maya", entries: [] };
  assert.equal(api.encodeBoard(liveBoard), "R-A8K3M2P9");
  assert.match(api.buildShareUrl(liveBoard, "https://tier-list.org"), /\?r=a8k3m2p9/);

  const hostile = "</script><img src=x onerror=alert(1)>";
  const offlineBoard = {
    preset: "wrapped_2026",
    host: "Maya",
    gen: 3,
    entries: [{ tier: "S", item: hostile, by: "Leo", note: hostile }],
  };
  const code = api.encodeBoard(offlineBoard);
  assert.ok(code.startsWith("WF1-"));
  const decoded = api.decodeBoard(code);
  assert.equal(decoded.entries[0].item, hostile.slice(0, 36));
});

test("TierRoomDO enforces server-side Dec 25 time-lock redaction, atomic slot uniqueness, max 3 picks, and owner delete", async () => {
  const actor = new TierRoomDO({ storage: makeMemoryStorage() }, {});
  const dec01 = Date.UTC(2026, 11, 1, 15, 0, 0);
  const dec26 = Date.UTC(2026, 11, 26, 1, 0, 0);

  // Create Dec 25 sealed room
  const initRes = await actor.fetch(
    new Request("https://tier-room.internal/init", {
      method: "POST",
      headers: { "content-type": "application/json", "x-wf-now": String(dec01) },
      body: JSON.stringify({
        roomId: "xmas2026",
        ownerKey: "secret-owner-key-123",
        preset: "holiday_2026",
        hostName: "Maya",
        unlockMode: "dec25",
        starterPick: { tier: "S", item: "Hot Cocoa", note: "Top secret cocoa note" },
        visitorId: "host-maya",
      }),
    }),
  );
  assert.equal(initRes.status, 201);
  const initData = await initRes.json();
  assert.equal(initData.room.locked, true);
  assert.equal(initData.room.entries[0].note, "", "Must redact note server-side before Dec 25");
  assert.equal(initData.room.entries[0].noteLocked, true);

  // Reject URL spam
  const spamRes = await actor.fetch(
    new Request("https://tier-room.internal/picks", {
      method: "POST",
      headers: { "content-type": "application/json", "x-wf-now": String(dec01) },
      body: JSON.stringify({ authorName: "Bot", item: "Elf", tier: "A", note: "visit https://spam.example", visitorId: "bot1" }),
    }),
  );
  assert.equal(spamRes.status, 400);

  // Reject duplicate slot race
  const dupRes = await actor.fetch(
    new Request("https://tier-room.internal/picks", {
      method: "POST",
      headers: { "content-type": "application/json", "x-wf-now": String(dec01) },
      body: JSON.stringify({ authorName: "Leo", item: "Hot Cocoa", tier: "A", note: "Mine", visitorId: "friend-leo" }),
    }),
  );
  assert.equal(dupRes.status, 409);

  // Friend Leo adds 3 picks -> 4th pick rejected with 429
  for (const [idx, item] of ["Home Alone", "Secret Santa", "Eggnog"].entries()) {
    const pRes = await actor.fetch(
      new Request("https://tier-room.internal/picks", {
        method: "POST",
        headers: { "content-type": "application/json", "x-wf-now": String(dec01 + idx + 1) },
        body: JSON.stringify({
          authorName: "Leo",
          item,
          tier: "A",
          note: `Secret note ${idx}`,
          authorBackRoomId: "leo12345",
          visitorId: "friend-leo",
        }),
      }),
    );
    assert.equal(pRes.status, 201);
  }
  const fourthRes = await actor.fetch(
    new Request("https://tier-room.internal/picks", {
      method: "POST",
      headers: { "content-type": "application/json", "x-wf-now": String(dec01 + 10) },
      body: JSON.stringify({ authorName: "Leo", item: "Fruitcake", tier: "F", note: "Nope", visitorId: "friend-leo" }),
    }),
  );
  assert.equal(fourthRes.status, 429);

  // After Dec 25 -> notes automatically unlock server-side!
  const afterRes = await actor.fetch(
    new Request("https://tier-room.internal/state", { method: "GET", headers: { "x-wf-now": String(dec26) } }),
  );
  const afterData = await afterRes.json();
  assert.equal(afterData.room.locked, false);
  assert.equal(afterData.room.entries[0].note, "Top secret cocoa note");
  assert.equal(afterData.room.circle[0].roomId, "leo12345");

  // Delete rejects wrong owner key, accepts exact owner key
  const badDel = await actor.fetch(
    new Request("https://tier-room.internal/delete", { method: "DELETE", headers: { "x-owner-key": "wrong" } }),
  );
  assert.equal(badDel.status, 403);
  const okDel = await actor.fetch(
    new Request("https://tier-room.internal/delete", { method: "DELETE", headers: { "x-owner-key": "secret-owner-key-123" } }),
  );
  assert.equal(okDel.status, 200);
});

test("/api/wf/rooms end-to-end creates DO room, supports friend pick + makeMine auto-room, and enforces sameOrigin", async () => {
  const liveEnv = { ...env, TIER_ROOMS: makeRoomNamespace() };

  // Cross-origin write rejected
  const crossRes = await worker.fetch(
    new Request("https://tier-list.org/api/wf/rooms", {
      method: "POST",
      headers: { origin: "https://evil.example", "content-type": "application/json" },
      body: JSON.stringify({ preset: "holiday_2026", hostName: "Evil" }),
    }),
    liveEnv,
    { waitUntil() {} },
  );
  assert.equal(crossRes.status, 403);

  // Create host room
  const createRes = await worker.fetch(
    new Request("https://tier-list.org/api/wf/rooms", {
      method: "POST",
      headers: { origin: "https://tier-list.org", "content-type": "application/json" },
      body: JSON.stringify({
        preset: "wrapped_2026",
        hostName: "Maya",
        unlockMode: "now",
        starterPick: { tier: "S", item: "Late-Night Drive", note: "Iconic 2026 memory" },
      }),
    }),
    liveEnv,
    { waitUntil() {} },
  );
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.ok(created.room.roomId);
  assert.match(created.roomCode, /^R-[A-Z0-9]{8}$/);

  // Friend Leo ranks 1 item with makeMine=true -> auto-creates Leo's own DO room + wires circle!
  const pickRes = await worker.fetch(
    new Request(`https://tier-list.org/api/wf/rooms/${created.room.roomId}/picks`, {
      method: "POST",
      headers: { origin: "https://tier-list.org", "content-type": "application/json" },
      body: JSON.stringify({
        authorName: "Leo",
        item: "Best Concert 2026",
        tier: "S",
        note: "Front row energy",
        preset: "wrapped_2026",
        makeMine: true,
        parentGen: 0,
        visitorId: "leo-v1",
      }),
    }),
    liveEnv,
    { waitUntil() {} },
  );
  assert.equal(pickRes.status, 201);
  const picked = await pickRes.json();
  assert.equal(picked.room.entries.length, 2);
  assert.ok(picked.ownRoom?.room?.roomId, "makeMine=true must auto-create friend's own DO room");
  assert.equal(picked.ownRoom.room.gen, 1);
  assert.equal(picked.room.circle[0].roomId, picked.ownRoom.room.roomId);
});
