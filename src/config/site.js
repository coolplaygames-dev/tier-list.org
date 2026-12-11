// One place decides what the site calls itself. Anything that needs the name,
// origin, support address or admin list reads it from here rather than from a
// literal, so a deployment cannot half-rename itself.

const DEFAULT_ORIGIN = "https://tier-list.org";

export function createSiteConfig(env = {}) {
  const origin = normaliseOrigin(env.SITE_ORIGIN || env.APP_URL || DEFAULT_ORIGIN);
  const host = new URL(origin).host;
  const name = clean(env.APP_NAME) || "Tier List";
  const adminEmails = String(env.ADMIN_EMAILS || "charlie0simmon@gmail.com")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  return Object.freeze({
    name,
    origin,
    host,
    supportEmail: clean(env.SUPPORT_EMAIL) || `contact@${host}`,
    mailFrom: clean(env.MAIL_FROM) || `noreply@${host}`,
    adminEmails,
    emailProvider: clean(env.EMAIL_PROVIDER) || "cloudflare",
    plausibleOrigin: env.PLAUSIBLE_ORIGIN ? normaliseOrigin(env.PLAUSIBLE_ORIGIN) : "",
    autoPublish: String(env.AUTO_APPROVE || env.AUTO_PUBLISH || "false") === "true",
  });
}

export function isAdmin(site, email) {
  return Boolean(email) && site.adminEmails.includes(String(email).toLowerCase());
}

function normaliseOrigin(value) {
  const raw = String(value || "").trim().replace(/\/+$/, "");
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
      throw new Error("site origin must be https");
    }
    return url.origin;
  } catch {
    throw new Error(`invalid SITE_ORIGIN: ${raw || "(empty)"}`);
  }
}

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}
