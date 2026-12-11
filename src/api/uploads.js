import { hit } from "../db/rate-limits.js";
import { randomToken } from "../lib/crypto.js";
import { clientIp, json, readBytes, sameOrigin } from "../lib/http.js";
import { requireDb } from "../lib/validate.js";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

export async function uploadHandler({ request, env, site }) {
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  if (!env.IMAGES) return json({ error: "image storage is not configured" }, 503);
  const type = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!TYPES.has(type)) return json({ error: "use JPEG, PNG, WebP or GIF" }, 415);
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BYTES) return json({ error: "image is larger than 5 MB" }, 413);

  const db = requireDb(env);
  const limit = await hit(db, {
    key: `upload:${clientIp(request)}`,
    limit: 40,
    windowSeconds: 24 * 60 * 60,
  });
  if (!limit.allowed) return json({ error: "too many uploads today" }, 429);

  const buffer = (await readBytes(request, MAX_BYTES)).buffer;
  if (buffer.byteLength > MAX_BYTES) return json({ error: "image is larger than 5 MB" }, 413);
  if (!looksLikeImage(buffer, type)) return json({ error: "file content does not match its type" }, 415);

  const key = `u_${randomToken(12)}.${TYPES.get(type)}`;
  await env.IMAGES.put(key, buffer, {
    httpMetadata: {
      contentType: type,
      cacheControl: "public, max-age=31536000, immutable",
    },
  });
  return json({ ok: true, url: `/api/images/${key}`, key });
}

export async function imageHandler({ request, env, key }) {
  if (!env.IMAGES) return new Response(null, { status: 404 });
  if (!/^u_[A-Za-z0-9_-]{8,}\.(?:jpg|png|webp|gif)$/.test(key)) {
    return new Response(null, { status: 404 });
  }
  const object = await env.IMAGES.get(key);
  if (!object) return new Response(null, { status: 404 });
  const headers = {
    "content-type": object.httpMetadata?.contentType || "application/octet-stream",
    "cache-control": "public, max-age=31536000, immutable",
    etag: object.httpEtag,
    "x-content-type-options": "nosniff",
  };
  if (request.method === "HEAD") return new Response(null, { status: 200, headers });
  return new Response(object.body, { status: 200, headers });
}

function looksLikeImage(buffer, type) {
  const bytes = new Uint8Array(buffer.slice(0, 16));
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") {
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  }
  if (type === "image/gif") {
    return bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38;
  }
  if (type === "image/webp") {
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  return false;
}
