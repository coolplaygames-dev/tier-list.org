// Durable Object actor for a single Tier List With Friends room.
// One room = one isolated SQLite-backed Durable Object instance, avoiding
// single-D1 write bottlenecks at 2M PV/day scale and enforcing server-side
// time-locks for Dec 25 / Jan 1 seasonal reveals.

const TIERS = new Set(["S", "A", "B", "C", "D", "F"]);
const PRESETS = new Set(["holiday_2026", "wrapped_2026", "new_year_2027", "friend_group"]);
const MAX_ITEMS = 12;
const MAX_PICKS_PER_VISITOR = 3;
const LINK_RE = /https?:\/\/|www\.|\.[a-z]{2,}\//i;

function cleanText(raw, maxLen) {
  return String(raw || "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function itemKeyOf(label) {
  return cleanText(label, 36).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function resolveUnlockAt(mode, nowMs) {
  if (mode === "dec25") {
    return Date.UTC(2026, 11, 25, 0, 0, 0);
  }
  if (mode === "jan1") {
    return Date.UTC(2027, 0, 1, 0, 0, 0);
  }
  if (typeof mode === "number" && Number.isFinite(mode) && mode > nowMs) {
    return Math.min(mode, Date.UTC(2027, 11, 31, 23, 59, 59));
  }
  return 0;
}

async function sha256Hex(input) {
  const data = new TextEncoder().encode(String(input || ""));
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

function timingSafeEqual(a, b) {
  const sa = String(a || "");
  const sb = String(b || "");
  if (sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i += 1) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function jsonResp(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export class TierRoomDO {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.ready = false;
  }

  ensureSchema() {
    if (this.ready) return;
    if (this.state?.storage?.sql) {
      this.state.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS room_meta (
          id TEXT PRIMARY KEY,
          preset TEXT NOT NULL,
          host_name TEXT NOT NULL,
          owner_key_hash TEXT NOT NULL,
          unlock_mode TEXT NOT NULL DEFAULT 'now',
          unlock_at INTEGER NOT NULL DEFAULT 0,
          parent_room_id TEXT NOT NULL DEFAULT '',
          gen INTEGER NOT NULL DEFAULT 0,
          created_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS room_picks (
          id TEXT PRIMARY KEY,
          item_key TEXT NOT NULL UNIQUE,
          item_label TEXT NOT NULL,
          tier TEXT NOT NULL,
          author_name TEXT NOT NULL,
          author_back_room_id TEXT NOT NULL DEFAULT '',
          visitor_hash TEXT NOT NULL,
          note TEXT NOT NULL DEFAULT '',
          created_at INTEGER NOT NULL
        );
      `);
    }
    this.ready = true;
  }

  async loadRoom() {
    if (this.state?.storage?.sql) {
      const metaRows = this.state.storage.sql.exec("SELECT * FROM room_meta LIMIT 1").toArray();
      if (!metaRows.length) return null;
      const picks = this.state.storage.sql
        .exec("SELECT * FROM room_picks ORDER BY created_at ASC")
        .toArray();
      return { meta: metaRows[0], picks };
    }
    const meta = await this.state.storage.get("meta");
    if (!meta) return null;
    const picks = (await this.state.storage.get("picks")) || [];
    return { meta, picks };
  }

  async saveRoomMeta(meta) {
    if (this.state?.storage?.sql) {
      this.state.storage.sql.exec(
        `INSERT INTO room_meta (id, preset, host_name, owner_key_hash, unlock_mode, unlock_at, parent_room_id, gen, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        meta.id,
        meta.preset,
        meta.host_name,
        meta.owner_key_hash,
        meta.unlock_mode,
        meta.unlock_at,
        meta.parent_room_id,
        meta.gen,
        meta.created_at,
      );
      return;
    }
    await this.state.storage.put("meta", meta);
    await this.state.storage.put("picks", []);
  }

  async appendPick(pick) {
    if (this.state?.storage?.sql) {
      this.state.storage.sql.exec(
        `INSERT INTO room_picks (id, item_key, item_label, tier, author_name, author_back_room_id, visitor_hash, note, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        pick.id,
        pick.item_key,
        pick.item_label,
        pick.tier,
        pick.author_name,
        pick.author_back_room_id,
        pick.visitor_hash,
        pick.note,
        pick.created_at,
      );
      return;
    }
    const picks = (await this.state.storage.get("picks")) || [];
    picks.push(pick);
    await this.state.storage.put("picks", picks);
  }

  async clearRoom() {
    if (this.state?.storage?.sql) {
      this.state.storage.sql.exec("DELETE FROM room_picks");
      this.state.storage.sql.exec("DELETE FROM room_meta");
      return;
    }
    await this.state.storage.delete("meta");
    await this.state.storage.delete("picks");
  }

  serializeRoom(room, nowMs) {
    const { meta, picks } = room;
    const locked = Number(meta.unlock_at) > 0 && nowMs < Number(meta.unlock_at);
    const circleSeen = new Set();
    const circle = [];
    const entries = picks.map((p) => {
      if (p.author_back_room_id && !circleSeen.has(p.author_back_room_id)) {
        circleSeen.add(p.author_back_room_id);
        circle.push({ roomId: p.author_back_room_id, host: p.author_name, preset: meta.preset });
      }
      return {
        id: p.id,
        tier: p.tier,
        item: p.item_label,
        by: p.author_name,
        // Server-side time-lock enforcement: redact hidden hot takes before unlock_at
        note: locked ? "" : p.note,
        noteLocked: Boolean(locked && p.note),
        createdAt: p.created_at,
      };
    });

    return {
      roomId: meta.id,
      preset: meta.preset,
      host: meta.host_name,
      unlockMode: meta.unlock_mode,
      unlockAt: Number(meta.unlock_at) || 0,
      locked,
      gen: Number(meta.gen) || 0,
      parentRoomId: meta.parent_room_id || "",
      entries,
      circle: circle.slice(0, 6),
      maxItems: MAX_ITEMS,
    };
  }

  async fetch(requestOrUrl, init) {
    this.ensureSchema();
    const request = requestOrUrl instanceof Request ? requestOrUrl : new Request(requestOrUrl, init);
    const url = new URL(request.url);
    const method = request.method.toUpperCase();
    const nowOverride = Number(request.headers.get("x-wf-now") || 0);
    const nowMs = nowOverride > 0 ? nowOverride : Date.now();

    if (url.pathname === "/init" && method === "POST") {
      const existing = await this.loadRoom();
      if (existing) return jsonResp({ error: "room already exists" }, 409);
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== "object") return jsonResp({ error: "invalid body" }, 400);

      const roomId = cleanText(body.roomId, 16);
      const hostName = cleanText(body.hostName || "Host", 20) || "Host";
      const preset = PRESETS.has(body.preset) ? body.preset : "holiday_2026";
      const unlockMode = ["now", "dec25", "jan1"].includes(body.unlockMode) ? body.unlockMode : "now";
      const unlockAt = resolveUnlockAt(body.unlockAt || unlockMode, nowMs);
      const parentRoomId = cleanText(body.parentRoomId || "", 16);
      const gen = Math.max(0, Math.min(50, Number(body.gen) || 0));
      const ownerKey = String(body.ownerKey || "");

      if (!roomId || !ownerKey) return jsonResp({ error: "missing roomId or ownerKey" }, 400);
      if (LINK_RE.test(hostName)) return jsonResp({ error: "links are not allowed in names" }, 400);

      const ownerKeyHash = await sha256Hex(ownerKey);
      const meta = {
        id: roomId,
        preset,
        host_name: hostName,
        owner_key_hash: ownerKeyHash,
        unlock_mode: unlockMode,
        unlock_at: unlockAt,
        parent_room_id: parentRoomId,
        gen,
        created_at: nowMs,
      };
      await this.saveRoomMeta(meta);

      // Optional starter pick on creation
      if (body.starterPick && typeof body.starterPick === "object") {
        const label = cleanText(body.starterPick.item, 36);
        const tier = String(body.starterPick.tier || "").toUpperCase();
        const note = cleanText(body.starterPick.note || "", 120);
        if (label && TIERS.has(tier) && !LINK_RE.test(label) && !LINK_RE.test(note)) {
          await this.appendPick({
            id: `p_${crypto.randomUUID().slice(0, 8)}`,
            item_key: itemKeyOf(label) || `item_${nowMs}`,
            item_label: label,
            tier,
            author_name: hostName,
            author_back_room_id: "",
            visitor_hash: await sha256Hex(body.visitorId || ownerKey),
            note,
            created_at: nowMs,
          });
        }
      }

      const fresh = await this.loadRoom();
      return jsonResp({ room: this.serializeRoom(fresh, nowMs) }, 201);
    }

    if (url.pathname === "/state" && method === "GET") {
      const room = await this.loadRoom();
      if (!room) return jsonResp({ error: "room not found" }, 404);
      return jsonResp({ room: this.serializeRoom(room, nowMs) });
    }

    if (url.pathname === "/picks" && method === "POST") {
      const room = await this.loadRoom();
      if (!room) return jsonResp({ error: "room not found" }, 404);
      if (room.picks.length >= MAX_ITEMS) {
        return jsonResp({ error: "This board already has 12 picks." }, 409);
      }

      const body = await request.json().catch(() => null);
      if (!body || typeof body !== "object") return jsonResp({ error: "invalid body" }, 400);

      const authorName = cleanText(body.authorName, 20);
      const itemLabel = cleanText(body.item, 36);
      const tier = String(body.tier || "").toUpperCase();
      const note = cleanText(body.note || "", 120);
      const authorBackRoomId = cleanText(body.authorBackRoomId || "", 16);
      const visitorId = cleanText(body.visitorId || authorName, 64) || authorName;

      if (!authorName) return jsonResp({ error: "Your name is required." }, 400);
      if (!itemLabel) return jsonResp({ error: "Pick or enter an item." }, 400);
      if (!TIERS.has(tier)) return jsonResp({ error: "Invalid tier." }, 400);
      if (LINK_RE.test(authorName) || LINK_RE.test(itemLabel) || LINK_RE.test(note)) {
        return jsonResp({ error: "Links are not allowed in names, items, or notes." }, 400);
      }

      const itemKey = itemKeyOf(itemLabel);
      if (!itemKey) return jsonResp({ error: "Invalid item name." }, 400);
      if (room.picks.some((p) => p.item_key === itemKey)) {
        return jsonResp({ error: `"${itemLabel}" is already ranked on this board. Pick another item.` }, 409);
      }

      const visitorHash = await sha256Hex(visitorId);
      const visitorPicks = room.picks.filter((p) => p.visitor_hash === visitorHash).length;
      if (visitorPicks >= MAX_PICKS_PER_VISITOR) {
        return jsonResp({ error: `Max ${MAX_PICKS_PER_VISITOR} picks per friend on one board.` }, 429);
      }

      await this.appendPick({
        id: `p_${crypto.randomUUID().slice(0, 8)}`,
        item_key: itemKey,
        item_label: itemLabel,
        tier,
        author_name: authorName,
        author_back_room_id: authorBackRoomId,
        visitor_hash: visitorHash,
        note,
        created_at: nowMs,
      });

      const updated = await this.loadRoom();
      return jsonResp({ room: this.serializeRoom(updated, nowMs) }, 201);
    }

    if (url.pathname === "/delete" && method === "DELETE") {
      const room = await this.loadRoom();
      if (!room) return jsonResp({ error: "room not found" }, 404);
      const ownerKey = request.headers.get("x-owner-key") || "";
      if (!ownerKey) return jsonResp({ error: "owner key required" }, 401);
      const hash = await sha256Hex(ownerKey);
      if (!timingSafeEqual(hash, room.meta.owner_key_hash)) {
        return jsonResp({ error: "invalid owner key" }, 403);
      }
      await this.clearRoom();
      return jsonResp({ deleted: true });
    }

    return jsonResp({ error: "not found" }, 404);
  }
}
