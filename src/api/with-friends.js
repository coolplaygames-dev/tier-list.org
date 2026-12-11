import { json, sameOrigin } from "../lib/http.js";

const ROOM_ID_RE = /^[a-z0-9]{6,12}$/;

function randomRoomId() {
  const alphabet = "23456789abcdefghjkmnpqrstuvwxyz";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < bytes.length; i += 1) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

function randomOwnerKey() {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function getRoomStub(env, roomId) {
  if (!env?.TIER_ROOMS) {
    const err = new Error("Live rooms are not configured on this environment.");
    err.status = 503;
    throw err;
  }
  const id = env.TIER_ROOMS.idFromName(roomId);
  return env.TIER_ROOMS.get(id);
}

function visitorFingerprint(request, body) {
  const clientVid = String(body?.visitorId || "").trim().slice(0, 48);
  const ip = request.headers.get("cf-connecting-ip") || "local";
  return clientVid ? `${clientVid}:${ip}` : ip;
}

export async function createRoomHandler({ request, env, site }) {
  if (!sameOrigin(request, site)) {
    return json({ error: "cross-origin write rejected" }, 403);
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return json({ error: "invalid json payload" }, 400);
  }

  const roomId = randomRoomId();
  const ownerKey = randomOwnerKey();
  const stub = getRoomStub(env, roomId);

  const res = await stub.fetch("https://tier-room.internal/init", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      roomId,
      ownerKey,
      preset: body.preset,
      hostName: body.hostName,
      unlockMode: body.unlockMode,
      parentRoomId: body.parentRoomId,
      gen: body.gen,
      starterPick: body.starterPick,
      visitorId: visitorFingerprint(request, body),
    }),
  });

  const data = await res.json().catch(() => ({ error: "room creation failed" }));
  if (!res.ok) return json(data, res.status);

  return json(
    {
      room: data.room,
      ownerKey,
      roomCode: `R-${roomId.toUpperCase()}`,
      shareUrl: `${site.origin}/with-friends?r=${encodeURIComponent(roomId)}`,
    },
    201,
  );
}

export async function getRoomHandler({ env, roomId }) {
  const cleanId = String(roomId || "").toLowerCase();
  if (!ROOM_ID_RE.test(cleanId)) {
    return json({ error: "invalid room id" }, 400);
  }
  const stub = getRoomStub(env, cleanId);
  const res = await stub.fetch("https://tier-room.internal/state", { method: "GET" });
  const data = await res.json().catch(() => ({ error: "room read failed" }));
  return json(data, res.status);
}

export async function addRoomPickHandler({ request, env, site, roomId }) {
  if (!sameOrigin(request, site)) {
    return json({ error: "cross-origin write rejected" }, 403);
  }
  const cleanId = String(roomId || "").toLowerCase();
  if (!ROOM_ID_RE.test(cleanId)) {
    return json({ error: "invalid room id" }, 400);
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return json({ error: "invalid json payload" }, 400);
  }

  let ownRoom = null;
  let ownOwnerKey = "";
  if (body.makeMine && body.authorName) {
    const newRoomId = randomRoomId();
    ownOwnerKey = randomOwnerKey();
    const ownStub = getRoomStub(env, newRoomId);
    const ownRes = await ownStub.fetch("https://tier-room.internal/init", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        roomId: newRoomId,
        ownerKey: ownOwnerKey,
        preset: body.preset,
        hostName: body.authorName,
        unlockMode: body.unlockMode || "now",
        parentRoomId: cleanId,
        gen: Math.min(50, (Number(body.parentGen) || 0) + 1),
        starterPick: { tier: body.tier, item: body.item, note: body.note },
        visitorId: visitorFingerprint(request, body),
      }),
    });
    if (ownRes.ok) {
      const ownData = await ownRes.json().catch(() => null);
      if (ownData?.room) {
        ownRoom = {
          room: ownData.room,
          ownerKey: ownOwnerKey,
          roomCode: `R-${newRoomId.toUpperCase()}`,
          shareUrl: `${site.origin}/with-friends?r=${encodeURIComponent(newRoomId)}`,
        };
      }
    }
  }

  const stub = getRoomStub(env, cleanId);
  const res = await stub.fetch("https://tier-room.internal/picks", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      authorName: body.authorName,
      item: body.item,
      tier: body.tier,
      note: body.note,
      authorBackRoomId: ownRoom?.room?.roomId || "",
      visitorId: visitorFingerprint(request, body),
    }),
  });
  const data = await res.json().catch(() => ({ error: "pick failed" }));
  if (!res.ok) return json(data, res.status);

  return json({ room: data.room, ownRoom }, 201);
}

export async function deleteRoomHandler({ request, env, site, roomId }) {
  if (!sameOrigin(request, site)) {
    return json({ error: "cross-origin write rejected" }, 403);
  }
  const cleanId = String(roomId || "").toLowerCase();
  if (!ROOM_ID_RE.test(cleanId)) {
    return json({ error: "invalid room id" }, 400);
  }
  const ownerKey = request.headers.get("x-owner-key") || "";
  const stub = getRoomStub(env, cleanId);
  const res = await stub.fetch("https://tier-room.internal/delete", {
    method: "DELETE",
    headers: { "x-owner-key": ownerKey },
  });
  const data = await res.json().catch(() => ({ error: "delete failed" }));
  return json(data, res.status);
}
