#!/usr/bin/env node
// CI-only disposable local Worker/D1/R2. Never reads production credentials.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, openSync, closeSync, writeFileSync } from "node:fs";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";

if (!process.env.CI) throw new Error("Run this disposable setup in CI; use an existing local Worker for interactive development");
const base = "http://127.0.0.1:8789";
const out = "artifacts/ci";
mkdirSync(out, { recursive: true });
writeFileSync(".dev.vars", [
  `SESSION_SECRET=${randomBytes(32).toString("hex")}`,
  `INGEST_TOKEN=${randomBytes(32).toString("hex")}`,
  `SITE_ORIGIN=${base}`, `APP_URL=${base}`,
  "GA_MEASUREMENT_ID=", "PLAUSIBLE_ORIGIN=", "ADSENSE_CLIENT=",
  "OTP_DEBUG_LOG=false", "EMAIL_PROVIDER=disabled",
].join("\n") + "\n", { flag: "wx", mode: 0o600 });

async function run(args, options = {}) {
  const child = spawn(process.execPath, args, { stdio: "inherit", ...options });
  const [code, signal] = await once(child, "exit");
  if (code !== 0) throw new Error(`${args[0]} exited ${code ?? signal}`);
}

const wrangler = "node_modules/wrangler/bin/wrangler.js";
await run([wrangler, "d1", "migrations", "apply", "tier-list-org-d1", "--local"]);
const log = openSync(`${out}/worker.log`, "a");
const worker = spawn(process.execPath, [wrangler, "dev", "--local", "--ip", "127.0.0.1", "--port", "8789"], {
  stdio: ["ignore", log, log], detached: true,
});
closeSync(log);
let stopped = false;
const exited = once(worker, "exit").then(() => { stopped = true; });
let failure;
try {
  let ready = false;
  for (let attempt = 0; attempt < 60 && !stopped; attempt++) {
    try {
      const response = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(1000) });
      const body = await response.json();
      if (response.ok && body.db === true) { ready = true; break; }
    } catch { /* The local Worker is still starting. */ }
    await delay(500);
  }
  if (!ready) throw new Error("Local Worker did not become healthy; inspect artifacts/ci/worker.log");
  const env = { ...process.env, BASE_URL: base, CORE_REPORT_DIR: `${out}/browsers`, SEO_REPORT: `${out}/seo.json`, SECURITY_REPORT: `${out}/security.json` };
  await run(["scripts/core-e2e.mjs"], { env });
  await run(["scripts/security-runtime.mjs"], { env });
  await run(["scripts/seo-audit.mjs"], { env });
} catch (error) {
  failure = error;
} finally {
  if (!stopped) {
    worker.kill("SIGTERM");
    await Promise.race([exited, delay(5000)]);
  }
  if (!stopped) {
    // This is only the isolated process group created immediately above.
    process.kill(-worker.pid, "SIGKILL");
    await exited;
    failure ||= new Error("Local Worker required emergency cleanup");
  }
}
if (failure) throw failure;
