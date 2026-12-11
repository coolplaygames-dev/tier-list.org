#!/usr/bin/env python3
"""Run Trends ingestion, cited page writing, and read-only analytics."""
import argparse
import base64
import fcntl
import hashlib
import hmac
import importlib.util
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import time
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo


ROOT = Path(__file__).resolve().parents[2]
GROWTH_FROZEN_REASON = (
    "Automatic growth writes are off since 2026-11-26. "
    "No keyword ingest and no new pages. "
    "Set TIERLIST_GROWTH_PUBLISH=1 to run again."
)
CONFIGURATION_KEYS = {
    "GSC_SERVICE_ACCOUNT_FILE", "GOOGLE_SA_KEY_FILE", "GA4_PROPERTY_ID",
    "CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_API_TOKEN", "CLOUDFLARE_WORKER_API_TOKEN",
    "PLAUSIBLE_URL", "PLAUSIBLE_API_KEY", "PLAUSIBLE_API_KEY_20261004",
    "TASK_FEISHU_WEBHOOK_URL", "TASK_FEISHU_TOKEN", "INGEST_TOKEN", "WEBCAFE_TOKEN",
    "DEEPSEEK_API_KEY",
}
SOURCE_TIMEOUTS = {"identity": 120, "gsc": 600, "ga4": 420, "plausible": 300, "d1": 240, "worker": 180, "inspect": 2400}
D1_DATABASE = os.environ.get("D1_DATABASE_ID", "ea646e39-6bde-43ff-83f9-c744488d9c08")
NEW_TERM_LIMIT = 8


class AlreadyRunning(RuntimeError):
    pass


def utc_now():
    return datetime.now(timezone.utc).isoformat()


def growth_publish_enabled():
    return os.environ.get("TIERLIST_GROWTH_PUBLISH") == "1"


def write_json(path, payload):
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n")
    temporary.replace(path)


def select_configuration(values):
    return {name: value for name, value in values.items() if name in CONFIGURATION_KEYS and value}


def load_configuration(local_credentials):
    configured = {}
    if local_credentials:
        helper = Path.home() / "clawd/scripts/lib/api_keys.py"
        if not helper.is_file():
            raise ValueError("Approved credential helper is missing: ~/clawd/scripts/lib/api_keys.py")
        spec = importlib.util.spec_from_file_location("growth_api_keys", helper)
        module = importlib.util.module_from_spec(spec)
        sys.modules[spec.name] = module
        spec.loader.exec_module(module)
        configured = select_configuration(module.load_api_keys())
    configured.update(select_configuration(os.environ))
    configured.setdefault("GA4_PROPERTY_ID", "560733939")
    if not configured.get("INGEST_TOKEN"):
        filename = Path.home() / ".config/tier-list-org/ingest.env"
        if filename.is_file():
            match = re.search(r"^INGEST_TOKEN=(.+)$", filename.read_text(), re.MULTILINE)
            if match:
                configured["INGEST_TOKEN"] = match.group(1).strip().strip("\"'")
    return configured


def validate_webhook(url):
    parsed = urlsplit(url)
    if parsed.scheme != "https" or parsed.hostname != "open.feishu.cn" or parsed.username or parsed.password or parsed.port not in (None, 443) or not parsed.path.startswith("/open-apis/bot/v2/hook/") or not parsed.path.rsplit("/", 1)[-1] or parsed.query or parsed.fragment:
        raise ValueError("TASK_FEISHU_WEBHOOK_URL must be the approved HTTPS Feishu task-bot endpoint")


def validate_configuration(configured, dry_run):
    required = ["GSC_SERVICE_ACCOUNT_FILE", "GOOGLE_SA_KEY_FILE", "CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_API_TOKEN", "CLOUDFLARE_WORKER_API_TOKEN", "PLAUSIBLE_URL"]
    if not dry_run:
        required.extend(["INGEST_TOKEN", "TASK_FEISHU_WEBHOOK_URL", "TASK_FEISHU_TOKEN"])
    missing = [name for name in required if not configured.get(name)]
    if not configured.get("PLAUSIBLE_API_KEY_20261004") and not configured.get("PLAUSIBLE_API_KEY"):
        missing.append("PLAUSIBLE_API_KEY_20261004 or PLAUSIBLE_API_KEY")
    if missing:
        raise ValueError("Missing configuration: " + ", ".join(missing))
    for name in ["GSC_SERVICE_ACCOUNT_FILE", "GOOGLE_SA_KEY_FILE"]:
        if not Path(configured[name]).expanduser().is_file():
            raise ValueError(f"Configured credential file does not exist: {name}")
    plausible = urlsplit(configured["PLAUSIBLE_URL"])
    if plausible.scheme != "https" or not plausible.hostname or plausible.username or plausible.password:
        raise ValueError("PLAUSIBLE_URL must identify an HTTPS analytics host")
    if not dry_run:
        validate_webhook(configured["TASK_FEISHU_WEBHOOK_URL"])


@contextmanager
def acquire_lock(path):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a+") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError as error:
            raise AlreadyRunning("Another tier-list.org growth refresh owns this lock") from error
        try:
            yield
        finally:
            fcntl.flock(lock, fcntl.LOCK_UN)


def redact_output(value, secrets):
    result = value.decode(errors="replace") if isinstance(value, bytes) else str(value or "")
    for secret in sorted(set(secrets), key=len, reverse=True):
        if len(secret) >= 6:
            result = result.replace(secret, "<redacted>")
    result = re.sub(r"Bearer\s+\S+", "Bearer <redacted>", result, flags=re.IGNORECASE)
    return result[-16000:]


def run_stage(name, command, destination, environment, timeout, secrets):
    result = {"name": name, "command": [redact_output(argument, secrets) for argument in command], "startedAt": utc_now(), "timeoutSeconds": timeout, "timedOut": False}
    try:
        completed = subprocess.run(command, env=environment, capture_output=True, text=True, timeout=timeout, cwd=ROOT)
        result.update({"exitCode": completed.returncode, "status": "ok" if completed.returncode == 0 else "failed", "stdout": redact_output(completed.stdout, secrets), "stderr": redact_output(completed.stderr, secrets)})
    except subprocess.TimeoutExpired as error:
        result.update({"exitCode": 124, "status": "timeout", "timedOut": True, "stdout": redact_output(error.stdout, secrets), "stderr": redact_output(error.stderr, secrets)})
    except OSError as error:
        result.update({"exitCode": 127, "status": "failed", "stdout": "", "stderr": redact_output(error, secrets)})
    result["finishedAt"] = utc_now()
    write_json(destination / f"{name}.json", result)
    return result


def build_stages(root, run_dir, cache, python, node, dry_run):
    # Live writes stay off unless the operator sets TIERLIST_GROWTH_PUBLISH=1.
    # A normal run, including the lucen timer, must not ingest keywords or publish pages.
    writes = (not dry_run) and growth_publish_enabled()
    trends = [node, str(root / "scripts/trends-ingest.mjs"), "--output-dir", str(run_dir / "trends")]
    if not writes:
        trends.append("--dry-run")
    pages = [python, str(root / "scripts/growth/write_pages.py"), "--output-dir", str(run_dir / "pages")]
    if writes:
        pages.append("--publish-cited")
    else:
        pages.append("--dry-run")
    # Two cited pages after Trends. Names must occur in the fetched source.
    # The page stage scans SCAN_CAP terms against Wikipedia and, for the ones
    # with no source, against the game's own Fandom/wiki.gg wiki, so it needs
    # more than the 240s that Wikipedia alone took.
    stages = [
        {"name": "trends", "command": trends, "timeout": 1200},
        {"name": "pages", "command": pages, "timeout": 420},
    ]
    for name, timeout in SOURCE_TIMEOUTS.items():
        command = [python, str(root / "scripts/growth/analytics.py"), name, "--output-dir", str(run_dir / "analytics")]
        if name == "inspect":
            command.extend(["--inspection-cache", str(cache)])
        stages.append({"name": name, "command": command, "timeout": timeout})
    return stages


def artifact_failures(directory):
    failures = []
    for filename in sorted(directory.glob("*.json")):
        try:
            artifact = json.loads(filename.read_text())
        except (ValueError, OSError) as error:
            failures.append({"artifact": filename.name, "error": f"Invalid artifact: {type(error).__name__}"})
            continue
        if artifact.get("ok") is False and not artifact.get("unsupported"):
            failures.append({"artifact": filename.name, "error": artifact.get("error", "Source returned an incomplete or failed result")})
    return failures


def read_artifact(directory, name):
    filename = directory / f"{name}.json"
    if not filename.is_file():
        return {"ok": False, "error": "Report unavailable"}
    try:
        return json.loads(filename.read_text())
    except ValueError:
        return {"ok": False, "error": "Report is not valid JSON"}


def metric_values(report):
    rows = report.get("rows", [])
    if not report.get("ok") or not rows:
        return {"available": False}
    return {header["name"]: value["value"] for header, value in zip(report.get("metricHeaders", []), rows[0].get("metricValues", []))}


def new_trend_terms(configured, run_at):
    """Read back the terms this collector run inserted; counts alone say nothing."""
    token = configured.get("CLOUDFLARE_API_TOKEN")
    account = configured.get("CLOUDFLARE_ACCOUNT_ID")
    if not run_at or not token or not account:
        return {"available": False, "terms": []}
    import requests
    try:
        response = requests.post(
            f"https://api.cloudflare.com/client/v4/accounts/{account}/d1/database/{D1_DATABASE}/query",
            headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
            json={"sql": "SELECT term, trend_score, status FROM keywords WHERE first_seen_at >= ? ORDER BY trend_score DESC, first_seen_at ASC LIMIT ?", "params": [run_at, NEW_TERM_LIMIT]},
            timeout=(10, 40),
        )
        payload = response.json()
        result = (payload.get("result") or [{}])[0]
        if not response.ok or not payload.get("success"):
            return {"available": False, "terms": [], "error": "D1 rejected the new-term query"}
        return {"available": True, "terms": [{"term": row.get("term"), "score": row.get("trend_score"), "status": row.get("status")} for row in result.get("results") or []]}
    except (requests.RequestException, ValueError):
        return {"available": False, "terms": [], "error": "D1 new-term query failed"}


def trends_totals(trends):
    totals = {"inserted": 0, "updated": 0, "skipped": 0, "failedWindows": 0}
    for window in trends.get("windows") or []:
        receipt = window.get("receipt") or {}
        if window.get("status") != "ok":
            totals["failedWindows"] += 1
        for key in ("inserted", "updated", "skipped"):
            if isinstance(receipt.get(key), int):
                totals[key] += receipt[key]
    return totals


def report_rows(gsc, name, limit=3):
    rows = gsc.get("reports", {}).get(name, {}).get("rows") or []
    return [{"keys": row.get("keys") or [], "clicks": row.get("clicks"), "impressions": row.get("impressions"), "position": row.get("position")} for row in rows[:limit]]


def summarize_pages(pages):
    return {
        "available": bool(pages.get("ok")),
        "candidates": pages.get("candidates"),
        "published": [{"term": entry.get("term"), "slug": entry.get("slug"), "count": entry.get("count")} for entry in pages.get("published") or []],
        "pendingReview": [{"term": entry.get("term"), "slug": entry.get("slug"), "count": entry.get("count")} for entry in pages.get("pendingReview") or []],
        "skipped": [{"term": entry.get("term"), "reason": entry.get("reason")} for entry in pages.get("skipped") or []],
    }


def summarize_run(run_dir, stages, dry_run, new_terms=None, preflight=None):
    reports = run_dir / "analytics"
    trends = read_artifact(run_dir / "trends", "summary")
    pages = read_artifact(run_dir / "pages", "summary")
    gsc = read_artifact(reports, "gsc-24h")
    inspection = read_artifact(reports, "gsc-inspection")
    failures = artifact_failures(reports)
    passed = all(stage["status"] == "ok" for stage in stages) and not failures
    return {
        "site": "tier-list.org", "finishedAt": utc_now(), "status": "ok" if passed else "degraded", "dryRun": dry_run,
        "preflight": preflight or {"dnsMissingHost": None},
        "stages": [{key: stage[key] for key in ["name", "status", "exitCode", "timedOut"]} for stage in stages], "sourceFailures": failures,
        "trends": {key: trends.get(key) for key in ["status", "successful", "windows"]},
        "trendsTotals": trends_totals(trends),
        "trendsNew": new_terms if new_terms is not None else {"available": False, "terms": []},
        "pages": summarize_pages(pages),
        "gsc24h": {
            "available": bool(gsc.get("ok")), "fromInclusive": gsc.get("fromInclusive"), "toExclusive": gsc.get("toExclusive"),
            "rows": gsc.get("reports", {}).get("hours", {}).get("rows", []),
            "topPages": report_rows(gsc, "hour-pages"), "topQueries": report_rows(gsc, "hour-queries"),
        },
        "ga4_24h": metric_values(read_artifact(reports, "ga4-24h")),
        "inspection": {key: inspection.get(key) for key in ["ok", "sitemapCount", "inspectedCount", "reusedToday", "coverage", "partial"]},
        "limitations": ["GSC/GA4 recent observations are provisional; missing rows are unavailable, not zero.", "GSC position is impression-weighted within the 24 clock-hour buckets, not a rank sample.", "Plausible legacy v1 exact hourly data may be unsupported; see its report.", "Sitemap inspection is not the full historical GSC Page indexing report.", "Small samples and prior QA traffic cannot establish 10% bounce or 10-minute engagement.", "This local cron requires the Mac awake; missed runs do not catch up automatically."],
    }


def page_summary_line(pages):
    if not pages.get("available"):
        return "新增页面：本轮页面阶段无数据"
    published = pages.get("published") or []
    if published:
        detail = "、".join(f"{entry.get('slug')}（{entry.get('count')} 项）" for entry in published)
        return f"新增页面：{len(published)} 篇 → {detail}"
    pending = pages.get("pendingReview") or []
    if pending:
        detail = "、".join(f"{entry.get('slug')}（{entry.get('count')} 项）" for entry in pending)
        return f"新增页面：0 篇（待人工审核 {len(pending)} 篇：{detail}）"
    skipped = pages.get("skipped") or []
    if skipped:
        detail = "、".join(f"{entry.get('term')}→{entry.get('reason')}" for entry in skipped)
        return f"新增页面：0 篇（候选 {pages.get('candidates')}，全部跳过：{detail}）"
    return f"新增页面：0 篇（候选 {pages.get('candidates')}，无待处理队列）"


def search_line(gsc):
    rows = gsc.get("rows") or []
    if not gsc["available"] or not rows:
        return "GSC 最近完整 24 小时：暂不可用（不计为 0）"
    row = rows[0]
    ctr = row.get("ctr")
    position = row.get("position")
    ctr_text = f"{ctr * 100:.1f}%" if isinstance(ctr, (int, float)) else "暂不可用"
    position_text = f"{position:.1f}" if isinstance(position, (int, float)) else "暂不可用"
    return f"GSC 最近完整 24 小时：点击 {row.get('clicks')} / 展示 {row.get('impressions')} / CTR {ctr_text} / 平均排名 {position_text}"


def ranking_lines(gsc):
    pages = [row for row in gsc.get("topPages") or [] if isinstance(row.get("position"), (int, float))]
    queries = [row for row in gsc.get("topQueries") or [] if isinstance(row.get("position"), (int, float))]
    lines = []
    if pages:
        lines.append("GSC 排名·页：" + "｜".join(f"/tier-list/{row['keys'][0].rstrip('/').rsplit('/', 1)[-1]} 点击 {row.get('clicks')} 排名 {row['position']:.1f}" for row in pages))
    if queries:
        lines.append("GSC 排名·词：" + "｜".join(f"{row['keys'][0]} 点击 {row.get('clicks')} 排名 {row['position']:.1f}" for row in queries))
    return lines


def trends_line(summary):
    trends = summary["trends"]
    totals = summary.get("trendsTotals") or {}
    failed_windows = totals.get("failedWindows", 0)
    inserted = totals.get("inserted", 0)
    new = summary.get("trendsNew") or {}
    terms = [entry.get("term") for entry in new.get("terms") or [] if entry.get("term")]
    if not new.get("available"):
        detail = "明细暂不可用"
    elif not terms:
        detail = "明细无新增" if not inserted else "明细读取为空"
    else:
        detail = "、".join(terms) + (f" 等 {inserted} 条" if inserted > len(terms) else "")
    line = f"Trends 入库：新增 {inserted}（{detail}）/ 更新 {totals.get('updated', 0)} / 跳过 {totals.get('skipped', 0)} 条（{trends.get('successful', '未知')}/9 时间窗成功"
    return line + (f"，{failed_windows} 个窗口失败）" if failed_windows else "）")


def notification_text(summary):
    gsc = summary["gsc24h"]
    ga4 = summary["ga4_24h"]
    sessions = ga4.get("sessions", "暂不可用")
    failed = [stage["name"] for stage in summary["stages"] if stage["status"] != "ok"]
    return "\n".join([
        f"tier-list.org 刷新：{summary['status']}", f"完成时间 UTC：{summary['finishedAt']}",
        page_summary_line(summary.get("pages") or {}),
        trends_line(summary),
        search_line(gsc),
        *ranking_lines(gsc),
        f"GA4 会话：{sessions}；收录快照：{summary['inspection'].get('inspectedCount', '未知')} 条；当天复用 {summary['inspection'].get('reusedToday', '未知')} 条。",
        "失败阶段：" + ("、".join(failed) or "无") + f"；失败来源报告：{len(summary['sourceFailures'])}。",
        "状态 ok 只代表各阶段跑完，不代表有新页面或排名提升；完整记录在 artifacts/growth/runs。",
    ])


def send_task_notification(configured, summary):
    import requests
    validate_webhook(configured["TASK_FEISHU_WEBHOOK_URL"])
    stamp = str(int(time.time()))
    signature = base64.b64encode(hmac.new(f"{stamp}\n{configured['TASK_FEISHU_TOKEN']}".encode(), b"", hashlib.sha256).digest()).decode()
    payload = {"timestamp": stamp, "sign": signature, "msg_type": "text", "content": {"text": notification_text(summary)}}
    try:
        response = requests.post(configured["TASK_FEISHU_WEBHOOK_URL"], json=payload, timeout=(5, 15))
        reply = response.json()
        if not response.ok or reply.get("code", reply.get("StatusCode")) != 0:
            return {"status": "failed", "httpStatus": response.status_code, "providerCode": reply.get("code", reply.get("StatusCode", "missing"))}
        return {"status": "sent", "httpStatus": response.status_code, "providerCode": 0}
    except (requests.RequestException, ValueError) as error:
        return {"status": "failed", "error": type(error).__name__, "delivery": "unknown; not retried to avoid duplicate notifications"}


def stage_environment(configured, phase):
    inherited = {name: os.environ[name] for name in ["HOME", "PATH", "TMPDIR", "LANG", "LC_ALL", "SSL_CERT_FILE", "REQUESTS_CA_BUNDLE"] if name in os.environ}
    names = {
        "trends": {"INGEST_TOKEN", "WEBCAFE_TOKEN"},
        "identity": {"GOOGLE_SA_KEY_FILE", "GA4_PROPERTY_ID"},
        "ga4": {"GOOGLE_SA_KEY_FILE", "GA4_PROPERTY_ID"},
        "gsc": {"GSC_SERVICE_ACCOUNT_FILE"},
        "inspect": {"GSC_SERVICE_ACCOUNT_FILE"},
        "d1": {"CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"},
        "pages": {"DEEPSEEK_API_KEY", "CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"},
        "worker": {"CLOUDFLARE_WORKER_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"},
        "plausible": {"PLAUSIBLE_URL", "PLAUSIBLE_API_KEY", "PLAUSIBLE_API_KEY_20261004"},
    }[phase]
    # Each child receives only its provider credential; the task bot stays here.
    return {**inherited, **{name: value for name, value in configured.items() if name in names}}


# 2026-11-06 06:30 the whole run failed with "nodename nor servname provided"
# for every stage: the machine lost DNS for a few minutes and all nine stages
# dutifully recorded their own failure. One resolution check up front plus a
# short wait turns that into a delay instead of a dead scheduled slot.
PREFLIGHT_HOSTS = ("oauth2.googleapis.com", "api.cloudflare.com", "trends.google.com")
PREFLIGHT_ATTEMPTS = 3
PREFLIGHT_DELAY_SECONDS = 90


def unresolvable_host():
    for host in PREFLIGHT_HOSTS:
        try:
            socket.getaddrinfo(host, 443, type=socket.SOCK_STREAM)
        except OSError:
            return host
    return None


def await_network(wait=None, attempts=PREFLIGHT_ATTEMPTS, delay=PREFLIGHT_DELAY_SECONDS):
    """Return None when every host resolves, else the host still failing.

    Never raises and never blocks the run: a preflight that could not recover
    only annotates the summary, because a degraded run still collects whatever
    providers happen to answer.
    """
    wait = wait or time.sleep
    missing = unresolvable_host()
    for attempt in range(2, attempts + 1):
        if not missing:
            return None
        print(json.dumps({"preflight": "dns", "missing": missing, "attempt": attempt, "waitSeconds": delay}), flush=True)
        wait(delay)
        missing = unresolvable_host()
    return missing


def execute_refresh(args, run_dir):
    configured = load_configuration(args.local_credentials)
    validate_configuration(configured, args.dry_run)
    preflight = {"dnsMissingHost": await_network()} if not args.dry_run else {"dnsMissingHost": None}
    for dependency in ["requests", "google.auth"]:
        if importlib.util.find_spec(dependency) is None:
            raise ImportError(f"Missing Python dependency {dependency}; install scripts/growth/requirements.txt before running")
    if not Path(args.node).is_file():
        raise ValueError("Configured Node executable does not exist")
    secrets = [value for name, value in configured.items() if "TOKEN" in name or "KEY" in name or "WEBHOOK" in name]
    stages = build_stages(ROOT, run_dir, args.output_dir / "cache/gsc-inspection.json", sys.executable, args.node, args.dry_run)
    results = []
    for stage in stages:
        result = run_stage(stage["name"], stage["command"], run_dir / "stages", stage_environment(configured, stage["name"]), stage["timeout"], secrets)
        results.append(result)
        print(json.dumps({"stage": result["name"], "status": result["status"], "exitCode": result["exitCode"]}), flush=True)
    trends_summary = read_artifact(run_dir / "trends", "summary")
    summary = summarize_run(run_dir, results, args.dry_run, new_trend_terms(configured, trends_summary.get("runAt")), preflight)
    write_json(run_dir / "summary.json", summary)
    notification = {"status": "not_sent", "reason": "dry run"} if args.dry_run else send_task_notification(configured, summary)
    write_json(run_dir / "notification.json", notification)
    return 0 if summary["status"] == "ok" and notification["status"] != "failed" else 1


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--plan", action="store_true", help="Show commands and bounded timeouts; do not read credentials or make requests")
    parser.add_argument("--dry-run", action="store_true", help="Collect data but do not ingest Trends or send the task notification")
    parser.add_argument("--scheduled", action="store_true", help="Refuse a scheduled start outside the three Beijing slots")
    parser.add_argument("--local-credentials", action="store_true", help="Read allowlisted settings via the approved API.md helper")
    parser.add_argument("--output-dir", type=Path, default=ROOT / "artifacts/growth")
    parser.add_argument("--node", default=os.environ.get("GROWTH_NODE") or shutil.which("node"))
    args = parser.parse_args(argv)
    args.output_dir = args.output_dir.resolve()
    run_dir = args.output_dir / "runs" / datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S.%fZ")
    try:
        if args.scheduled and not growth_publish_enabled():
            reason = GROWTH_FROZEN_REASON
            write_json(run_dir / "summary.json", {"status": "skipped", "reason": reason, "finishedAt": utc_now()})
            print(json.dumps({"status": "skipped", "reason": reason}, ensure_ascii=False))
            return 0
        if not args.node:
            raise ValueError("Node executable is missing; configure GROWTH_NODE or --node")
        if args.plan:
            print(json.dumps({"status": "plan", "timeZone": "Asia/Shanghai", "stages": build_stages(ROOT, run_dir, args.output_dir / "cache/gsc-inspection.json", sys.executable, args.node, args.dry_run), "notification": "Only the configured TASK_FEISHU bot; no email or decision bot"}, indent=2))
            return 0
        if args.scheduled:
            now = datetime.now(ZoneInfo("Asia/Shanghai"))
            if now.hour not in [6, 14, 22] or not (30 <= now.minute <= 39):
                raise ValueError("Scheduled start is outside 06:30/14:30/22:30 Asia/Shanghai; verify the host clock")
        with acquire_lock(args.output_dir / ".refresh.lock"):
            return execute_refresh(args, run_dir)
    except AlreadyRunning as error:
        write_json(run_dir / "summary.json", {"status": "skipped", "reason": str(error), "finishedAt": utc_now()})
        print(json.dumps({"status": "skipped", "reason": str(error)}))
        return 0
    except (ValueError, RuntimeError, OSError, ImportError) as error:
        # Errors name missing configuration, never its values.
        failure = {"status": "failed", "error": str(error), "finishedAt": utc_now()}
        write_json(run_dir / "summary.json", failure)
        print(json.dumps(failure, ensure_ascii=False), file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
