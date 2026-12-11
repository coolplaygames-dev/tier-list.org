import { json } from "../lib/http.js";
import { healthHandler } from "./health.js";
import {
  deleteAccountHandler,
  logoutHandler,
  meHandler,
  requestCodeHandler,
  verifyHandler,
} from "./auth.js";
import { createAlignmentHandler } from "./alignments.js";
import { checkoutHandler } from "./checkout.js";
import { checkoutStatusHandler } from "./checkout-status.js";
import { entitlementHandler } from "./entitlement.js";
import { quoteHandler } from "./quote.js";
import { yitoCallbackHandler } from "./yito-callback.js";
import { createHandler, deleteHandler, getHandler, updateHandler } from "./lists.js";
import { voteHandler, voteSummaryHandler } from "./votes.js";
import { eventHandler } from "./events.js";
import { feedbackHandler } from "./feedback.js";
import { imageHandler, uploadHandler } from "./uploads.js";
import {
  addRoomPickHandler,
  createRoomHandler,
  deleteRoomHandler,
  getRoomHandler,
} from "./with-friends.js";
import {
  approveAllHandler,
  approveHandler,
  dailyReportHandler,
  digestHandler,
  ingestHandler,
  itemsHandler,
  keywordsCsvHandler,
  rejectHandler,
  restoreHandler,
  seedHandler,
} from "./admin.js";

export async function routeApi({ request, env, site, url }) {
  const path = normalisePath(url.pathname);
  const method = request.method.toUpperCase();
  try {
    if (path === "/health" && method === "GET") return await healthHandler({ env, site });
    if (path === "/auth/request-code" && method === "POST") return await requestCodeHandler({ request, env, site });
    if (path === "/auth/verify" && method === "POST") return await verifyHandler({ request, env, site });
    if (path === "/auth/logout" && method === "POST") return await logoutHandler({ request, env });
    if (path === "/auth/me" && method === "GET") return await meHandler({ request, env });
    if (path === "/account/delete" && method === "POST") return await deleteAccountHandler({ request, env, site });
    if (path === "/alignments" && method === "POST") return await createAlignmentHandler({ request, env, site });
    if (path === "/lists" && method === "POST") return await createHandler({ request, env, site });
    if (path === "/votes" && method === "POST") return await voteHandler({ request, env, site });
    if (path === "/votes" && method === "GET") return await voteSummaryHandler({ env, url });
    if (path === "/events" && method === "POST") return await eventHandler({ request, env, site });
    if (path === "/checkout" && method === "POST") return await checkoutHandler({ request, env, site });
    if (path === "/checkout/status" && method === "GET") return await checkoutStatusHandler({ request, env, url, site });
    if (path === "/webhooks/yito" && method === "POST") return await yitoCallbackHandler({ request, env, site });
    if (path === "/entitlement" && method === "GET") return await entitlementHandler({ request, env });
    if (path === "/quote" && method === "POST") return await quoteHandler({ request, env, site });
    if (path === "/feedback" && method === "POST") return await feedbackHandler({ request, env, site });
    if (path === "/uploads" && method === "POST") return await uploadHandler({ request, env, site });
    if (path === "/wf/rooms" && method === "POST") return await createRoomHandler({ request, env, site });

    const wfPicksMatch = path.match(/^\/wf\/rooms\/([a-z0-9]{6,12})\/picks$/i);
    if (wfPicksMatch) {
      if (method === "POST") return await addRoomPickHandler({ request, env, site, roomId: wfPicksMatch[1] });
      return methodNotAllowed("POST");
    }

    const wfRoomMatch = path.match(/^\/wf\/rooms\/([a-z0-9]{6,12})$/i);
    if (wfRoomMatch) {
      if (method === "GET") return await getRoomHandler({ env, roomId: wfRoomMatch[1] });
      if (method === "DELETE") return await deleteRoomHandler({ request, env, site, roomId: wfRoomMatch[1] });
      return methodNotAllowed("GET, DELETE");
    }
    if (path === "/admin/ingest" && method === "POST") return await ingestHandler({ request, env, site });
    if (path === "/admin/digest" && method === "POST") return await digestHandler({ request, env, site });
    if (path === "/admin/daily-report" && method === "POST") return await dailyReportHandler({ request, env, site });
    if (path === "/admin/seed" && method === "POST") return await seedHandler({ request, env, site });
    if (path === "/admin/keywords/approve-all" && method === "POST") return await approveAllHandler({ request, env, site });
    if (path === "/admin/keywords.csv" && method === "GET") return await keywordsCsvHandler({ request, env, site });

    const imageMatch = path.match(/^\/images\/(u_[A-Za-z0-9_-]+)\.(jpg|png|webp|gif)$/);
    if (imageMatch && (method === "GET" || method === "HEAD")) {
      return await imageHandler({ request, env, key: `${imageMatch[1]}.${imageMatch[2]}` });
    }

    const listMatch = path.match(/^\/lists\/(tl_[A-Za-z0-9_-]+)$/);
    if (listMatch) {
      if (method === "GET") return await getHandler({ env, id: listMatch[1] });
      if (method === "PUT") return await updateHandler({ request, env, site, id: listMatch[1] });
      if (method === "DELETE") return await deleteHandler({ request, env, site, id: listMatch[1] });
      return methodNotAllowed("GET, PUT, DELETE");
    }

    const adminMatch = path.match(/^\/admin\/keywords\/(\d+)\/(approve|reject|restore|items)$/);
    if (adminMatch && method === "POST") {
      const [, id, action] = adminMatch;
      if (action === "approve") return await approveHandler({ request, env, site, id });
      if (action === "reject") return await rejectHandler({ request, env, site, id });
      if (action === "restore") return await restoreHandler({ request, env, site, id });
      if (action === "items") return await itemsHandler({ request, env, site, id });
    }

    return null;
  } catch (error) {
    const status = Number(error?.status) || 500;
    if (status >= 500) {
      console.error(`api_error ${path}: ${error?.stack || error?.message || error}`);
    }
    const headers = {};
    if (error?.retryAfter) headers["retry-after"] = String(error.retryAfter);
    return json(
      { error: status >= 500 ? "something went wrong" : String(error?.message || "request failed") },
      status,
      headers,
    );
  }
}

function normalisePath(pathname) {
  const stripped = String(pathname || "").replace(/^\/api/, "");
  return stripped || "/";
}

function methodNotAllowed(allow) {
  return json({ error: "method not allowed" }, 405, { allow });
}
