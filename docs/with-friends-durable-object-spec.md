# `tier-list.org/with-friends` — Cloudflare Worker + Durable Object Room-Sharding Spec

> **Purpose**: Scale `/with-friends` from today's zero-DB pure-browser URL-encoded MVP (`WF1-...` Board Codes) to **2,000,000+ PV/day on <$20/day Cloudflare infrastructure** when viral rooms require persistent multi-friend server-side state and timed seasonal unlocks (Christmas Dec 25, New Year Jan 1 00:00, Valentine's Feb 14).

## 1. Why Durable Objects Instead of Single D1

Production postmortems of 2M PV/day holiday viral sites (e.g., `adventwithfriends.com`, Dec 2026) show that funneling high-frequency friend writes into a single shared D1 database stalls around **16k–72k UV/day**.

Sharding by `roomId` into **Cloudflare Durable Objects (`TierRoomDO`)** isolates every friend group's writes into its own single-threaded SQLite/storage actor:
- **Zero cross-room lock contention** (10,000 active group chats write in parallel).
- **Exact server-side time-lock enforcement**: hidden notes/ranks remain stripped in the DO response until `Date.now() >= room.unlockAt`, preventing DevTools peeking.
- **Static HTML edge caching**: `GET /with-friends` stays `public, max-age=14400, s-maxage=86400` with 100% client-side SVG/Canvas rendering (zero R2 bandwidth for 9:16 Story PNGs).

## 2. Wrangler Binding Blueprint (`wrangler.jsonc`)

```jsonc
{
  "durable_objects": {
    "bindings": [
      { "name": "TIER_ROOMS", "class_name": "TierRoomDO" }
    ]
  },
  "migrations": [
    { "tag": "v1_tier_room_do", "new_sqlite_classes": ["TierRoomDO"] }
  ]
}
```

## 3. Per-Room Schema (SQLite inside `TierRoomDO`)

```sql
CREATE TABLE IF NOT EXISTS room_meta (
  id TEXT PRIMARY KEY,
  preset TEXT NOT NULL,
  host_name TEXT NOT NULL,
  owner_key_hash TEXT NOT NULL,
  unlock_at INTEGER DEFAULT 0, -- 0 = live immediately; epoch ms for Dec 25 / Jan 1 / Feb 14 reveal
  parent_room_id TEXT DEFAULT '',
  root_room_id TEXT DEFAULT '',
  generation INTEGER DEFAULT 0, -- capped at 50 for viral K-factor lineage
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS room_picks (
  id TEXT PRIMARY KEY,
  item_key TEXT NOT NULL UNIQUE, -- prevents two friends racing the same slot
  item_label TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('S','A','B','C','D','F')),
  author_name TEXT NOT NULL,
  author_back_room_id TEXT DEFAULT '', -- powers 2nd-degree circleCard
  note TEXT DEFAULT '',
  created_at INTEGER NOT NULL
);
```

## 4. API Surface (`src/api/with-friends.js`)

| Method & Path | Behavior | Guardrails |
| :--- | :--- | :--- |
| `POST /api/wf/rooms` | Creates room in `TIER_ROOMS.get(idFromName(roomId))`, returns `{ roomId, code, ownerKey }` | `sameOrigin` + rate limit (`10 rooms / IP / hour`) + optional Turnstile on spikes |
| `GET /api/wf/rooms/:roomId` | Returns room metadata + picks (`note` redacted server-side if `unlock_at > now` and caller lacks `ownerKey`) + `circle` (up to 6 `author_back_room_id`s) | Short edge/client cache (`30s`) + `localStorage` fallback |
| `POST /api/wf/rooms/:roomId/picks` | Atomic slot claim (`item_key UNIQUE`), enforces max **3 picks per visitor token** and **12 items/room**, optionally creates caller's own board (`makeMine=true`) in parallel | Link regex rejection (`https?://`), length caps (`item <= 36`, `note <= 120`), offline client retry queue |
| `DELETE /api/wf/rooms/:roomId` | Owner-only deletion validated via `SHA-256(ownerKey)` | Constant-time digest comparison |

## 5. Rollout Gate (Zero-Risk Activation)

1. **Phase 1 (LIVE today)**: Pure-browser `WF1-...` Board Code + URL state at `/with-friends` (`$0` server write cost, validates K-factor, Story PNG share rate, and `/pricing` upgrade conversions).
2. **Phase 2 (Trigger: >5,000 daily sessions or >15% friend-completion rate)**: Enable `TIER_ROOMS` Durable Object binding in `wrangler.jsonc`, keep `WF1-` codes backward-compatible, and turn on `unlock_at` timed reveals for **Dec 25 Christmas Stocking**, **Jan 1 2027 Midnight Capsule**, and **Feb 14 Valentine's 14-Day Countdown**.
