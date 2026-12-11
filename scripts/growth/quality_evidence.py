#!/usr/bin/env python3
"""Read-only, reproducible GSC/CrUX/D1 evidence. Never exports event or order IDs."""
from __future__ import annotations

import argparse
import csv
import hashlib
import importlib.util
import json
import math
import os
import re
import sys
import unicodedata
from collections import defaultdict
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit

SITE = "https://tier-list.org"
PRIORITY = {
    "pokebonk": "/tier-list/pokebonk",
    "bfdi": "/tier-list/bfdi-characters",
    "z-universe-energy-burst": "/tier-list/z-universe-energy-burst",
    "aba": "/tier-list/aba",
}
INTENTS = {
    "pokebonk": "Partner roster and personal ranking; strength remains unranked without verifiable evidence.",
    "bfdi": "Animation-character preferences and a customizable board; no combat-strength claims.",
    "z-universe-energy-burst": "Roster and team-comparison questions; no tested best team has been verified.",
    "aba": "Anime Battle Arena character choices; the referenced third-party list covers 1v1 only.",
}
STEPS = ("view_board", "start_maker", "first_item_ranked", "save_board", "export_png", "share_board", "checkout_started", "purchase_completed")
GSC_FIELDS = ("date", "url", "query", "clicks", "impressions", "ctr", "position")
METRICS = {"largest_contentful_paint": 2500, "interaction_to_next_paint": 200, "cumulative_layout_shift": 0.1}
REQUIRED_EVENT_COLUMNS = {"name", "created_at", "event_key", "session_id", "landing_page", "device", "source"}


def normalized(value):
    return " ".join("".join(c for c in unicodedata.normalize("NFKD", value.lower()) if not unicodedata.combining(c)).split())


def topic_for(query):
    value = normalized(query)
    if re.search(r"\bpoke[ -]?bonk\b", value):
        return "pokebonk"
    if re.search(r"\bbfdi\b|\bbattle for dream island\b", value):
        return "bfdi"
    if re.search(r"\bz[ -]?universe(?:[ -]?energy[ -]?burst)?\b", value):
        return "z-universe-energy-burst"
    if re.search(r"\baba\b|\banime battle arena\b", value):
        return "aba"
    return "other"


def public_page(value):
    parsed = urlsplit(value)
    return bool(parsed.scheme in {"http", "https"} and parsed.netloc in {"tier-list.org", "www.tier-list.org"}
                and not parsed.query and not parsed.fragment and re.fullmatch(r"/[a-zA-Z0-9/_-]*", parsed.path or "/")
                and not re.match(r"^/(t|embed|order|d|api)(/|$)", parsed.path))


def validate_gsc_rows(rows, start, end):
    """Exact dimension duplicates are retries, never additional impressions."""
    unique, excluded, duplicates = {}, 0, 0
    for row in rows:
        day, page, query = row["keys"]
        parsed_day = date.fromisoformat(day)
        if not start <= parsed_day <= end:
            raise ValueError("GSC row outside requested date range")
        if not public_page(page) or "@" in query or re.search(r"https?://|(?:token|secret|editkey)=", query, re.I):
            excluded += 1
            continue
        clicks, impressions, position = (float(row[key]) for key in ("clicks", "impressions", "position"))
        if not all(math.isfinite(n) and n >= 0 for n in (clicks, impressions, position)) or clicks > impressions:
            raise ValueError("Invalid GSC metric")
        clean = {"date": day, "url": page, "query": query, "clicks": clicks, "impressions": impressions,
                 "ctr": clicks / impressions if impressions else None, "position": position if impressions else None}
        key = day, page, query
        if key in unique:
            if clean != unique[key]:
                raise ValueError("Conflicting duplicate date/URL/query row")
            duplicates += 1
        unique[key] = clean
    return sorted(unique.values(), key=lambda row: (row["date"], row["url"], row["query"])), excluded, duplicates


def opportunity_report(rows, start, end, minimum_impressions=50, low_ctr=0.05):
    """Deterministic topic + actual URL aggregation, with observed weighted position."""
    buckets = defaultdict(list)
    for row in rows:
        topic = topic_for(row["query"])
        cluster = topic if topic != "other" else normalized(row["query"])
        buckets[(topic, cluster, row["url"])].append(row)
    result = []
    for (topic, cluster, url), group in buckets.items():
        impressions = sum(row["impressions"] for row in group)
        clicks = sum(row["clicks"] for row in group)
        ctr = clicks / impressions if impressions else None
        position = sum((row["position"] or 0) * row["impressions"] for row in group) / impressions if impressions else None
        reasons = []
        if impressions >= minimum_impressions and ctr is not None and ctr < low_ctr:
            reasons.append("high_impressions_low_ctr")
        if impressions >= minimum_impressions and position is not None and 4 <= position <= 15:
            reasons.append("position_4_15")
        result.append({"topic": topic, "queryCluster": cluster, "url": url, "clicks": clicks,
                       "impressions": impressions, "ctr": ctr, "position": position, "reasons": reasons,
                       "observedDates": sorted({row["date"] for row in group}),
                       "queries": sorted({row["query"] for row in group}),
                       "expectedIntent": INTENTS.get(topic, "Review the observed query wording before proposing a content change."),
                       "landingMatchesPriorityPage": url == SITE + PRIORITY[topic] if topic in PRIORITY else None,
                       "reviewAction": "Check title/description against intent and evidence-backed page content; manual review required."})
    result.sort(key=lambda row: (-len(row["reasons"]), -row["impressions"], row["ctr"] or 0, row["url"], row["queryCluster"]))
    return {"startDate": str(start), "endDate": str(end), "thresholds": {"minimumImpressions": minimum_impressions, "lowCtrBelow": low_ctr},
            "opportunities": [row for row in result if row["reasons"]], "priorityTopics": [row for row in result if row["topic"] != "other"],
            "clusterCount": len(result), "growthPrediction": None,
            "note": "Thresholds are triage choices, not industry CTR benchmarks or causal growth estimates. Query rows are not complete traffic totals."}


def weekly_reports(rows, start, end):
    weeks = defaultdict(list)
    for row in rows:
        day = date.fromisoformat(row["date"])
        weeks[day - timedelta(days=day.weekday())].append(row)
    return [{"weekStart": str(monday), "partialRequestedWeek": monday < start or monday + timedelta(days=6) > end,
             **opportunity_report(group, max(start, monday), min(end, monday + timedelta(days=6)))}
            for monday, group in sorted(weeks.items())]


def csv_cell(value):
    # Query/URL text can originate outside our system; prevent spreadsheet formulas.
    return "'" + value if isinstance(value, str) and value.lstrip().startswith(("=", "+", "-", "@")) else value


def write_csv(path, fields, rows):
    with path.open("x", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows({key: csv_cell(value) for key, value in row.items()} for row in rows)


def write_json(path, value):
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def analytics_client(local_credentials):
    spec = importlib.util.spec_from_file_location("quality_analytics", Path(__file__).with_name("analytics.py"))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    names = {"GSC_SERVICE_ACCOUNT_FILE", "GOOGLE_PAGESPEED_API_KEY", "CLOUDFLARE_API_TOKEN"}
    configured = {}
    if local_credentials:
        sys.path.insert(0, str(Path.home() / "clawd/scripts/lib"))
        from api_keys import load_api_keys
        configured = load_api_keys()
    # Keep only required credentials; account/database remain the existing project configuration.
    module.KEYS = {key: value for key, value in {**configured, **os.environ}.items() if key in names}
    return module


def collect_gsc(client, out, now):
    session = client.google_session("https://www.googleapis.com/auth/webmasters.readonly")
    probe = client.gsc_query(session, now.date() - timedelta(days=35), now.date(), ["date"], "final")
    final_dates = [date.fromisoformat(row["keys"][0]) for row in probe["rows"]]
    if not final_dates:
        return {"status": "BLOCKED", "reason": "No finalized daily rows available; no date or traffic is assumed."}
    end = max(final_dates)
    start = end - timedelta(days=27)
    payload = client.gsc_query(session, start, end, ["date", "page", "query"], "final")
    rows, excluded, duplicates = validate_gsc_rows(payload["rows"], start, end)
    daily = client.gsc_query(session, start, end, ["date"], "final")
    totals = client.gsc_query(session, start, end, [], "final")
    pages = client.gsc_query(session, start, end, ["date", "page"], "final")
    pages["rows"] = [row for row in pages["rows"] if public_page(row["keys"][1])]
    pages["rowCount"] = len(pages["rows"])
    write_json(out / "gsc-final-28d.json", {"status": "DONE", "source": "Google Search Console API", "collectedAt": now.isoformat(),
                "property": client.PROPERTY, "timeZone": "America/Los_Angeles", "searchType": "web", "dataState": "final",
                "startDate": str(start), "endDate": str(end), "requestedDays": 28, "rowCount": len(rows), "excludedSensitiveRows": excluded,
                "duplicateRowsRemoved": duplicates, "latestFinalDateEvidence": "Latest returned date from a finalized daily query, not a provisional clock-day estimate.",
                "daily": daily, "propertyTotals": totals, "publicPageTotals": pages, "rows": rows,
                "limitations": ["GSC may omit anonymized queries and lower-volume rows; pagination does not guarantee exhaustive rows.",
                                "Missing days are not filled with zero. Page aggregation and property aggregation differ.",
                                "A 28-day request does not establish 28 days of site activity or post-release observation."]})
    write_csv(out / "gsc-date-url-query.csv", GSC_FIELDS + ("topic",), [{**row, "topic": topic_for(row["query"])} for row in rows])
    report = opportunity_report(rows, start, end)
    write_json(out / "gsc-opportunities-28d.json", report)
    weekly = weekly_reports(rows, start, end)
    write_json(out / "gsc-opportunities-weekly.json", {"timeZone": "America/Los_Angeles", "weeks": weekly, "growthPrediction": None})
    lines = ["# GSC opportunity review", "", f"Finalized web search, {start} through {end} (America/Los_Angeles).", "",
             "Observed query/URL rows only. Ranking uses impressions, CTR below 5%, and average position 4–15 with at least 50 impressions. These are review thresholds, not forecasts.", "",
             "| Topic / query cluster | Actual landing URL | Clicks | Impressions | CTR | Position | Reason |", "| --- | --- | ---: | ---: | ---: | ---: | --- |"]
    # Keep the four requested themes visible even when another query meets both thresholds.
    displayed = report["priorityTopics"] + [row for row in report["opportunities"] if row["topic"] == "other"][:20]
    for row in displayed:
        label = row["queryCluster"].replace("|", "\\|").replace("\n", " ")
        ctr = f"{row['ctr']:.2%}" if row["ctr"] is not None else "unavailable"
        position = f"{row['position']:.2f}" if row["position"] is not None else "unavailable"
        lines.append(f"| {label} | {row['url']} | {row['clicks']:g} | {row['impressions']:g} | {ctr} | {position} | {', '.join(row['reasons'])} |")
    lines += ["", "Review each actual landing page against the attached intent and source evidence. Do not assign variants to an assumed URL. No new page or content publication is automatic.", ""]
    (out / "gsc-opportunities.md").write_text("\n".join(lines), encoding="utf-8")
    return {"status": "DONE", "startDate": str(start), "endDate": str(end), "rowCount": len(rows), "dailyRows": len(daily["rows"]),
            "opportunityCount": len(report["opportunities"]), "weeklyReportCount": len(weekly), "excludedSensitiveRows": excluded,
            "duplicateRowsRemoved": duplicates, "propertyTotals": totals["rows"], "growthPrediction": None}


def read_gsc_csv(path, start, end):
    with path.open(newline="", encoding="utf-8-sig") as handle:
        reader = csv.DictReader(handle)
        if not set(GSC_FIELDS).issubset(reader.fieldnames or []):
            raise ValueError("CSV requires date,url,query,clicks,impressions,ctr,position columns")
        rows = []
        for row in reader:
            query = row["query"]
            if query.startswith("'") and query[1:].lstrip().startswith(("=", "+", "-", "@")):
                query = query[1:]
            rows.append({"keys": [row["date"], row["url"], query], "clicks": row["clicks"], "impressions": row["impressions"], "position": row["position"] or 0})
    return validate_gsc_rows(rows, start, end)


def crux_result(target, status_code, payload):
    base = {"target": target, "formFactor": "PHONE", "httpStatus": status_code}
    if status_code == 404:
        return {**base, "status": "BLOCKED", "reason": "CrUX has no qualifying record; metrics are unavailable, not zero.", "metrics": None}
    if status_code != 200:
        return {**base, "status": "BLOCKED", "reason": "CrUX request failed; verify API enablement, permission or quota.", "providerStatus": payload.get("error", {}).get("status"), "metrics": None}
    record = payload.get("record", {})
    metrics = {}
    for name, limit in METRICS.items():
        value = record.get("metrics", {}).get(name, {}).get("percentiles", {}).get("p75")
        number = float(value) if value is not None else None
        if number is not None and (not math.isfinite(number) or number < 0):
            number = None
        metrics[name] = {"p75": number, "target": limit, "targetMet": number <= limit if number is not None else None}
    complete = all(row["p75"] is not None for row in metrics.values())
    return {**base, "status": "DONE" if complete else "BLOCKED", "key": record.get("key"), "collectionPeriod": record.get("collectionPeriod"),
            "metrics": metrics, "allTargetsMet": all(row["targetMet"] for row in metrics.values()) if complete else None,
            "note": "Origin data is not proof for an individual page. The 28-day aggregation window may include fewer days of actual observations."}


def collect_crux(client, out, now):
    key = client.KEYS.get("GOOGLE_PAGESPEED_API_KEY")
    if not key:
        return {"status": "BLOCKED", "reason": "GOOGLE_PAGESPEED_API_KEY is unavailable."}
    rows = []
    for target in [{"origin": SITE}] + [{"url": SITE + path} for path in PRIORITY.values()]:
        try:
            response = client.requests.post("https://chromeuxreport.googleapis.com/v1/records:queryRecord", params={"key": key},
                                           json={**target, "formFactor": "PHONE", "metrics": list(METRICS)}, timeout=client.TIMEOUT)
            rows.append(crux_result(target, response.status_code, response.json()))
        except Exception as error:
            rows.append({"target": target, "status": "BLOCKED", "reason": client.safe_error(error), "metrics": None})
    result = {"status": "DONE" if all(row["status"] == "DONE" for row in rows) else "BLOCKED", "collectedAt": now.isoformat(), "records": rows,
              "source": "https://developer.chrome.com/docs/crux/api/", "isLabTest": False}
    write_json(out / "crux-mobile.json", result)
    return result


def funnel_sql():
    """Session milestone membership, not network arrival order or conversion time."""
    names = ",".join("'" + name + "'" for name in STEPS)
    sql = f"""WITH eligible AS (
 SELECT name,session_id,event_key,created_at,julianday(created_at) AS occurred,
 landing_page,device,source FROM events
 WHERE julianday(created_at)>=julianday(?) AND julianday(created_at)<julianday(?)
 AND session_id IS NOT NULL AND event_key IS NOT NULL AND name IN ({names})
), entries AS (
 SELECT *,ROW_NUMBER() OVER (PARTITION BY session_id ORDER BY occurred,event_key) AS row_no
 FROM eligible WHERE name='view_board'
), cohorts AS (
 SELECT session_id,occurred,date(created_at) AS day_utc,
 CASE WHEN length(landing_page)<=160 AND landing_page LIKE '/%' AND landing_page NOT LIKE '//%'
 AND landing_page NOT GLOB '*[^a-zA-Z0-9/_-]*'
 AND landing_page NOT IN ('/t','/embed','/order','/d','/api')
 AND landing_page NOT GLOB '/t/*' AND landing_page NOT GLOB '/embed/*'
 AND landing_page NOT GLOB '/order/*' AND landing_page NOT GLOB '/d/*'
 AND landing_page NOT GLOB '/api/*' THEN landing_page ELSE 'unknown' END AS landing_page,
 CASE WHEN device IN ('mobile','desktop','tablet') THEN device ELSE 'unknown' END AS device,
 CASE WHEN source IN ('google','bing','social','referral','direct','campaign') THEN source ELSE 'unknown' END AS source
 FROM entries WHERE row_no=1
), started AS (
 SELECT c.*,(SELECT MIN(e.occurred) FROM eligible e WHERE e.session_id=c.session_id
 AND e.name='start_maker') AS started_at FROM cohorts c
), ranked AS (
 SELECT s.*,(SELECT MIN(e.occurred) FROM eligible e WHERE e.session_id=s.session_id
 AND e.name='first_item_ranked' AND s.started_at IS NOT NULL) AS ranked_at FROM started s
), actions AS (
 SELECT r.*,
 (SELECT MIN(e.occurred) FROM eligible e WHERE e.session_id=r.session_id AND e.name='save_board' AND r.ranked_at IS NOT NULL) AS saved_at,
 (SELECT MIN(e.occurred) FROM eligible e WHERE e.session_id=r.session_id AND e.name='export_png' AND r.started_at IS NOT NULL) AS exported_at,
 (SELECT MIN(e.occurred) FROM eligible e WHERE e.session_id=r.session_id AND e.name='share_board' AND r.started_at IS NOT NULL) AS shared_at,
 (SELECT MIN(e.occurred) FROM eligible e WHERE e.session_id=r.session_id AND e.name='checkout_started' AND r.started_at IS NOT NULL) AS checkout_at
 FROM ranked r
), completed AS (
 SELECT a.*,(SELECT MIN(e.occurred) FROM eligible e WHERE e.session_id=a.session_id
 AND e.name='purchase_completed' AND a.checkout_at IS NOT NULL) AS purchased_at FROM actions a
)
SELECT day_utc,landing_page,device,source,COUNT(*) AS view_sessions,
COUNT(started_at) AS started_sessions,COUNT(ranked_at) AS ranked_sessions,
COUNT(saved_at) AS saved_sessions,COUNT(exported_at) AS exported_sessions,
COUNT(shared_at) AS shared_sessions,COUNT(checkout_at) AS checkout_sessions,
COUNT(purchased_at) AS purchased_sessions
FROM completed GROUP BY day_utc,landing_page,device,source ORDER BY day_utc,landing_page,device,source"""
    return sql


def order_attribution_sql():
    return """WITH decoded AS (
 SELECT date(created_at) AS day_utc,status,sku,currency,amount_cents,
 CASE WHEN json_valid(attribution) THEN attribution ELSE '{}' END AS attribution_json
 FROM orders WHERE julianday(created_at)>=julianday(?) AND julianday(created_at)<julianday(?)
), dimensions AS (
 SELECT *,json_extract(attribution_json,'$.landingPage') AS landing,
 json_extract(attribution_json,'$.device') AS raw_device,json_extract(attribution_json,'$.source') AS raw_source
 FROM decoded
), safe AS (
 SELECT day_utc,status,sku,currency,amount_cents,
 CASE WHEN length(landing)<=160 AND landing LIKE '/%' AND landing NOT LIKE '//%'
 AND landing NOT GLOB '*[^a-zA-Z0-9/_-]*'
 AND landing NOT IN ('/t','/embed','/order','/d','/api')
 AND landing NOT GLOB '/t/*' AND landing NOT GLOB '/embed/*'
 AND landing NOT GLOB '/order/*' AND landing NOT GLOB '/d/*' AND landing NOT GLOB '/api/*'
 THEN landing ELSE 'unknown' END AS landing_page,
 CASE WHEN raw_device IN ('mobile','desktop','tablet') THEN raw_device ELSE 'unknown' END AS device,
 CASE WHEN raw_source IN ('google','bing','social','referral','direct','campaign') THEN raw_source ELSE 'unknown' END AS source
 FROM dimensions
)
SELECT day_utc,landing_page,device,source,status,sku,currency,COUNT(*) AS orders,
SUM(amount_cents) AS recorded_amount_cents FROM safe
GROUP BY day_utc,landing_page,device,source,status,sku,currency
ORDER BY day_utc,landing_page,device,source,status,sku,currency"""


def d1_query(client, session, sql, params=()):
    allowed_start = re.match(r"^\s*(SELECT|WITH)\b", sql, re.I) or re.fullmatch(r"PRAGMA table_info\((events|orders)\)", sql)
    if not allowed_start or ";" in sql or re.search(r"\b(INSERT|UPDATE|DELETE|ALTER|DROP|CREATE|REPLACE|ATTACH|DETACH|VACUUM)\b", sql, re.I):
        raise ValueError("Only reviewed read queries are allowed")
    payload = client.request(session, "POST", f"https://api.cloudflare.com/client/v4/accounts/{client.ACCOUNT}/d1/database/{client.DATABASE}/query", json={"sql": sql, "params": list(params)})
    if not payload.get("success") or any(not result.get("success", True) for result in payload.get("result", [])):
        raise RuntimeError("D1 aggregate query rejected; provider returned no verified result")
    return [row for result in payload.get("result", []) for row in result.get("results", [])]


def collect_d1(client, out, now):
    if not client.KEYS.get("CLOUDFLARE_API_TOKEN"):
        return {"status": "BLOCKED", "reason": "CLOUDFLARE_API_TOKEN is unavailable."}
    session = client.requests.Session()
    session.headers["Authorization"] = "Bearer " + client.KEYS["CLOUDFLARE_API_TOKEN"]
    finish = now.replace(hour=0, minute=0, second=0, microsecond=0)
    start = finish - timedelta(days=28)
    params = (start.isoformat(), finish.isoformat())
    event_columns = {row["name"] for row in d1_query(client, session, "PRAGMA table_info(events)")}
    order_columns = {row["name"] for row in d1_query(client, session, "PRAGMA table_info(orders)")}
    missing = sorted(REQUIRED_EVENT_COLUMNS - event_columns)
    legacy = d1_query(client, session, "SELECT date(created_at) AS day_utc,name,COUNT(*) AS events FROM events WHERE julianday(created_at)>=julianday(?) AND julianday(created_at)<julianday(?) GROUP BY day_utc,name ORDER BY day_utc,name", params)
    orders = d1_query(client, session, "SELECT date(created_at) AS day_utc,status,sku,currency,COUNT(*) AS orders,SUM(amount_cents) AS recorded_amount_cents FROM orders WHERE julianday(created_at)>=julianday(?) AND julianday(created_at)<julianday(?) GROUP BY day_utc,status,sku,currency ORDER BY day_utc,status,sku,currency", params)
    rows = None if missing else d1_query(client, session, funnel_sql(), params)
    funnel_status = "DONE" if rows else "BLOCKED"
    result = {"status": "DONE" if funnel_status == "DONE" and "attribution" in order_columns else "BLOCKED", "collectedAt": now.isoformat(), "timeZone": "UTC", "fromInclusive": params[0], "toExclusive": params[1],
              "schema": {"missingEventColumns": missing, "orderAttributionAvailable": "attribution" in order_columns},
              "funnel": {"status": funnel_status, "rows": rows,
                         "reason": "Migration 0032 is absent; historical events cannot be assigned invented sessions or attribution." if missing else (None if rows else "No attributed view cohorts yet; no conversion rate is inferred.")},
              "legacyEventCounts": legacy, "orderLedgerCounts": orders,
              "revenueStatus": "D1 callback ledger only; not independently reconciled with Stripe or Yito. Refunded ledger amount is original recorded capture, not verified refund/net revenue.",
              "limitations": ["Anonymous tab sessions are not people; sessionStorage has no server-enforced lifetime.", "Counts can include bots and agent QA; no human-only denominator is available.",
                              "First view within the UTC report window defines the cohort. Returning tabs may have started earlier.",
                              "Session milestone membership tolerates network arrival reordering; it does not establish exact behavior sequence or conversion duration.",
                              "Save requires start and first-rank milestones; export/share/checkout independently require start, so those columns are not a single monotone funnel.",
                              "Purchase requires a checkout milestone in the same session/window, without comparing arrival timestamps; out-of-window callbacks and cross-device activity may be unpaired."]}
    if not missing:
        result["eventCoverage"] = d1_query(client, session, "SELECT name,COUNT(*) AS events,SUM(CASE WHEN session_id IS NULL THEN 1 ELSE 0 END) AS missing_session,SUM(CASE WHEN event_key IS NULL THEN 1 ELSE 0 END) AS missing_event_key FROM events WHERE julianday(created_at)>=julianday(?) AND julianday(created_at)<julianday(?) GROUP BY name", params)
        result["duplicateEventKeys"] = d1_query(client, session, "SELECT COUNT(*) AS duplicate_keys,COALESCE(SUM(n-1),0) AS duplicate_events FROM (SELECT COUNT(*) AS n FROM events WHERE event_key IS NOT NULL GROUP BY event_key HAVING COUNT(*)>1)")
    result["orderAttributionCounts"] = d1_query(client, session, order_attribution_sql(), params) if "attribution" in order_columns else None
    write_json(out / "d1-aggregates.json", result)
    return {"status": result["status"], "missingEventColumns": missing, "orderAttributionAvailable": "attribution" in order_columns,
            "funnelRows": len(rows) if rows is not None else None, "legacyDailyGroups": len(legacy), "orderDailyGroups": len(orders), "revenueReconciled": False}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, required=True, help="New or empty directory; existing evidence is never overwritten")
    parser.add_argument("--providers", nargs="+", choices=("gsc", "crux", "d1"), default=[])
    parser.add_argument("--local-credentials", action="store_true")
    parser.add_argument("--import-csv", type=Path)
    parser.add_argument("--start-date", type=date.fromisoformat)
    parser.add_argument("--end-date", type=date.fromisoformat)
    args = parser.parse_args()
    if args.import_csv and (not args.start_date or not args.end_date or args.start_date > args.end_date):
        parser.error("CSV import requires a valid --start-date and --end-date")
    if args.import_csv and "gsc" in args.providers:
        parser.error("Choose CSV import or live GSC, not both in one evidence directory")
    out = args.output_dir.resolve()
    if out.exists() and any(out.iterdir()):
        parser.error("Output directory contains evidence; choose a fresh run directory")
    out.mkdir(parents=True, exist_ok=True)
    now = datetime.now(timezone.utc)
    write_csv(out / "gsc-import-template.csv", GSC_FIELDS, [])
    (out / "product-funnel.sql").write_text("-- Read only. Bind fromInclusive UTC and toExclusive UTC. Requires migration 0032.\n-- Session milestone membership; arrival timestamps only bound the window and select the first-view cohort.\n" + funnel_sql() + ";\n", encoding="utf-8")
    (out / "order-attribution.sql").write_text("-- Read only. Recorded callback ledger amounts, not independently reconciled revenue.\n" + order_attribution_sql() + ";\n", encoding="utf-8")
    write_json(out / "import-schema.json", {"gsc": {"columns": list(GSC_FIELDS), "key": ["date", "url", "query"], "timeZone": "America/Los_Angeles", "ctr": "ratio 0..1; recomputed from clicks/impressions", "sourceRequirement": "finalized Search Console web search, queried with date/page/query together; independent exports cannot be joined", "emptyTemplate": True},
                                              "funnel": {"requiresMigration": "0032_product_funnel.sql", "events": list(STEPS), "eventColumns": sorted(REQUIRED_EVENT_COLUMNS), "export": "aggregates only; no session_id/event_key/order IDs, raw properties, emails or private board content"}})
    results = {}
    if args.import_csv:
        rows, excluded, duplicates = read_gsc_csv(args.import_csv, args.start_date, args.end_date)
        write_json(out / "gsc-import-opportunities.json", {"source": "user_supplied_csv_unverified_provenance", **opportunity_report(rows, args.start_date, args.end_date)})
        write_json(out / "gsc-opportunities-weekly.json", {"source": "user_supplied_csv_unverified_provenance", "weeks": weekly_reports(rows, args.start_date, args.end_date)})
        results["import"] = {"status": "DONE" if rows else "BLOCKED", "rowCount": len(rows), "excludedSensitiveRows": excluded, "duplicateRowsRemoved": duplicates, "providerVerified": False}
    client = analytics_client(args.local_credentials) if args.providers else None
    for provider in args.providers:
        try:
            results[provider] = {"gsc": collect_gsc, "crux": collect_crux, "d1": collect_d1}[provider](client, out, now)
        except Exception as error:
            results[provider] = {"status": "BLOCKED", "error": client.safe_error(error)}
        print(json.dumps({"provider": provider, "status": results[provider]["status"]}), flush=True)
    blocked = [name for name, result in results.items() if result["status"] != "DONE"]
    summary = {"collectedAt": now.isoformat(), "site": SITE, "status": "BLOCKED" if blocked else "DONE", "providers": results, "blocked": blocked,
               "scriptSha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
               "growthPrediction": None, "independentPaymentReconciliation": "BLOCKED: no independently verified Stripe/Yito payment export or sandbox loop supplied.",
               "productionWrites": False, "fixtureData": False}
    write_json(out / "summary.json", summary)
    print(json.dumps({"output": str(out), "status": summary["status"], "blocked": blocked}), flush=True)
    return 3 if blocked else 0


if __name__ == "__main__":
    sys.exit(main())
