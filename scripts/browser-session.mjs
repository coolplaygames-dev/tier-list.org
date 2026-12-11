import { spawn, execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);
const LAUNCHER = join(homedir(), ".local/bin/safe-headless-chrome");

export function browserTarget(value = "http://localhost:8787") {
  const url = new URL(value);
  if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.search || url.hash || url.pathname !== "/") {
    throw new Error("BASE_URL must be an HTTP(S) origin without credentials, path, query or fragment");
  }
  return { origin: url.origin, writable: LOOPBACK.has(url.hostname) };
}

export function requestPolicy(target, address, method) {
  if (["GET", "HEAD"].includes(method)) return "allow";
  const url = new URL(address);
  const sameOrigin = url.origin === target.origin;
  if (sameOrigin && ["/api/events", "/cdn-cgi/rum"].includes(url.pathname) && method === "POST" && !target.writable) return "suppress-telemetry";
  if (!sameOrigin || !target.writable) return "block-write";
  const create = method === "POST" && ["/api/lists", "/api/uploads", "/api/alignments", "/api/events"].includes(url.pathname);
  const update = method === "PUT" && /^\/api\/lists\/[a-zA-Z0-9_-]+$/.test(url.pathname);
  return create || update ? "allow" : "block-write";
}

export function browserEndpoint(stderr) {
  const match = stderr.match(/DevTools listening on (ws:\/\/\S+)/);
  if (!match) return null;
  const url = new URL(match[1]);
  if (!LOOPBACK.has(url.hostname) || !url.port || !url.pathname.startsWith("/devtools/browser/")) {
    throw new Error("Safe browser must expose a loopback browser CDP endpoint");
  }
  return url.href;
}

export function isolatedProcessGroup(records, launcherPid) {
  const children = records.trim().split("\n").map((line) => line.trim().split(/\s+/).map(Number))
    .filter(([pid, parent, group]) => parent === launcherPid && pid > 1 && pid === group);
  if (children.length !== 1) throw new Error(`Cannot identify one isolated Chrome process group for launcher ${launcherPid}`);
  return children[0][0];
}

function processRecords() {
  return execFileSync("ps", ["-axo", "pid=,ppid=,pgid="], { encoding: "utf8", timeout: 2000 });
}

async function withDeadline(promise, milliseconds, label) {
  let timer;
  try {
    return await Promise.race([promise, new Promise((_, reject) => {
      timer = setTimeout(() => reject(Object.assign(new Error(`${label} exceeded ${milliseconds}ms`), { code: "BROWSER_DEADLINE" })), milliseconds);
    })]);
  } finally {
    clearTimeout(timer);
  }
}

export function launcherExit(child) {
  return new Promise((resolve) => {
    child.once("error", (error) => resolve({ error: error.message, code: null }));
    // Chrome descendants can retain stderr after the launcher has exited.
    // Process completion is `exit`; the isolated group is checked separately.
    child.once("exit", (code, signal) => resolve({ code, signal }));
  });
}

function startLauncher() {
  const child = spawn(LAUNCHER, ["--timeout", "60", "--", "--remote-debugging-port=0", "--remote-debugging-address=127.0.0.1", "about:blank"], {
    stdio: ["ignore", "ignore", "pipe"],
  });
  return { child, exited: launcherExit(child) };
}

function waitForEndpoint(child) {
  return new Promise((resolve, reject) => {
    let stderr = "";
    const cleanup = () => {
      child.stderr.off("data", onStderr);
      child.off("error", onError);
      child.off("close", onClose);
    };
    const onError = (error) => { cleanup(); reject(error); };
    const onClose = (code) => onError(new Error(`Safe browser exited before CDP was ready (exit ${code})`));
    const onStderr = (chunk) => {
      stderr = (stderr + chunk.toString()).slice(-8192);
      try {
        const endpoint = browserEndpoint(stderr);
        if (endpoint) { cleanup(); resolve(endpoint); }
      } catch (error) { onError(error); }
    };
    child.stderr.on("data", onStderr);
    child.once("error", onError);
    child.once("close", onClose);
  });
}

function groupExists(group) {
  try { process.kill(-group, 0); return true; }
  catch (error) {
    if (error.code === "ESRCH") return false;
    throw error;
  }
}

async function assertGroupExited(group) {
  if (!group || !groupExists(group)) return;
  // This group was verified as the launcher's isolated direct child. Never
  // signal a browser by name or touch the owner's Chrome processes.
  process.kill(-group, "SIGKILL");
  for (let attempt = 0; attempt < 20 && groupExists(group); attempt++) await delay(50);
  throw new Error(`Safe launcher left process group ${group} alive; emergency cleanup ${groupExists(group) ? "failed" : "succeeded"}`);
}

async function stopSession(job, browser, group) {
  let closeFailure;
  if (browser?.isConnected()) {
    try {
      await withDeadline(browser.newBrowserCDPSession().then((cdp) => cdp.send("Browser.close")), 2000, "Browser.close");
    } catch (error) {
      if (browser.isConnected() && error.code !== "BROWSER_DEADLINE") closeFailure = error;
    }
  }
  let exit;
  try {
    try { exit = await withDeadline(job.exited, 7000, "Browser exit"); }
    catch (error) {
      if (error.code !== "BROWSER_DEADLINE") throw error;
      job.child.kill("SIGINT"); // The launcher catches SIGINT and cleans its group.
      exit = await withDeadline(job.exited, 8000, "Safe launcher cleanup");
    }
  } finally {
    await assertGroupExited(group);
  }
  if (closeFailure) throw closeFailure;
  if (exit.error || ![0, 130].includes(exit.code)) throw new Error(`Safe launcher failed: ${exit.error || `exit ${exit.code}`}`);
  return { processGroup: group ?? null, processGroupExited: group ? true : null, launcherExitCode: exit.code };
}

export async function runBrowserSession(chromium, exercise) {
  const started = Date.now();
  const job = startLauncher();
  let browser, group, result, failure, cleanup;
  try {
    const endpoint = await withDeadline(waitForEndpoint(job.child), 10000, "Safe browser startup");
    group = isolatedProcessGroup(processRecords(), job.child.pid);
    browser = await chromium.connectOverCDP(endpoint, { timeout: 5000 });
    result = await withDeadline(exercise(browser), 45000, "Browser checks");
  } catch (error) {
    failure = error;
  } finally {
    try {
      if (!group && job.child.pid) {
        const records = processRecords();
        if (records.split("\n").some((line) => Number(line.trim().split(/\s+/)[1]) === job.child.pid)) {
          group = isolatedProcessGroup(records, job.child.pid);
        }
      }
    } catch (error) {
      failure = failure ? new AggregateError([failure, error], "Browser process identification failed") : error;
    }
    try {
      cleanup = await stopSession(job, browser, group);
    } catch (error) {
      failure = failure ? new AggregateError([failure, error], "Browser check and cleanup failed") : error;
    }
  }
  const evidence = { ...cleanup, durationMs: Date.now() - started };
  if (failure) { failure.browserSession = evidence; throw failure; }
  return { ...evidence, result };
}
