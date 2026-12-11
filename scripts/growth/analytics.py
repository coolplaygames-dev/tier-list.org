#!/usr/bin/env python3
"""Read-only tier-list.org evidence. Credentials remain in process memory."""
import argparse
import json
import os
import re
import sys
import time
import xml.etree.ElementTree as ET
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import quote, urlsplit
from zoneinfo import ZoneInfo

import requests
from google.auth.transport.requests import AuthorizedSession
from google.oauth2.service_account import Credentials

OUT = Path(os.environ.get("ANALYTICS_OUTPUT_DIR", "artifacts/growth/latest"))
INSPECTION_CACHE = None
SITE = os.environ.get("SITE_ORIGIN", "https://tier-list.org")
PROPERTY = os.environ.get("GSC_PROPERTY", "sc-domain:tier-list.org")
ACCOUNT = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "e9678a567f24c2f41ae40df77744e97e")
DATABASE = os.environ.get("D1_DATABASE_ID", "ea646e39-6bde-43ff-83f9-c744488d9c08")
KEYS = dict(os.environ)
NOW = datetime.now(timezone.utc)
RUN_AT = NOW.isoformat()
TIMEOUT = (10, 40)
CREDENTIAL_NAMES = {"GSC_SERVICE_ACCOUNT_FILE", "GOOGLE_SA_KEY_FILE", "GA4_PROPERTY_ID", "CLOUDFLARE_API_TOKEN", "CLOUDFLARE_WORKER_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID", "PLAUSIBLE_URL", "PLAUSIBLE_API_KEY", "PLAUSIBLE_API_KEY_20261004"}
FAILED_ARTIFACTS = []
# The October 29 release is a partial day. Its first complete observation day
# is October 30 UTC; seven full days finish November 5. This is an analysis
# boundary, not a claim that enough users or a statistically significant lift exist.
FUNNEL_FIRST_FULL_DAY_UTC = "2026-10-30"
FUNNEL_STEPS = ("page_view", "maker_activate", "export_or_share")
FOCUS_PAGES = ("/tier-list/one-piece-arcs", "/tier-list/pokemon-survivor")


def safe_error(error):
    message = str(error)
    for name, value in KEYS.items():
        if value and len(value) >= 6 and ("TOKEN" in name or "KEY" in name or "WEBHOOK" in name):
            message = message.replace(value, "<redacted>")
    return message[:800]


def save(name, payload):
    if payload.get("ok") is False and not payload.get("unsupported"):
        FAILED_ARTIFACTS.append(name)
    envelope = {"collectedAt": RUN_AT, "site": SITE, **payload}
    filename = OUT / f"{name}.json"
    temporary = filename.with_suffix(".json.tmp")
    temporary.write_text(json.dumps(envelope, indent=2, ensure_ascii=False) + "\n")
    temporary.replace(filename)
    if name == "gsc-inspection" and INSPECTION_CACHE and INSPECTION_CACHE != filename:
        INSPECTION_CACHE.parent.mkdir(parents=True, exist_ok=True)
        cached = INSPECTION_CACHE.with_suffix(".json.tmp")
        cached.write_text(json.dumps(envelope, indent=2, ensure_ascii=False) + "\n")
        cached.replace(INSPECTION_CACHE)
    print(json.dumps({"artifact": name, "ok": payload.get("ok", True)}, ensure_ascii=False), flush=True)
    return envelope


def request(session, method, url, **kwargs):
    for attempt in range(3):
        try:
            response = session.request(method, url, timeout=TIMEOUT, **kwargs)
        except (requests.Timeout, requests.ConnectionError):
            if attempt == 2:
                raise RuntimeError(f"Network timeout/connection failure: {urlsplit(url).hostname}")
            time.sleep(2 ** attempt)
            continue
        if response.status_code in (429, 500, 502, 503, 504) and attempt < 2:
            time.sleep(2 ** attempt)
            continue
        try:
            result = response.json()
        except ValueError:
            result = {"error": "Non-JSON response", "httpStatus": response.status_code}
        if response.status_code >= 400:
            error = result.get("error", result.get("errors", "request failed"))
            raise RuntimeError(f"HTTP {response.status_code}: {json.dumps(error)[:700]}")
        return result
    raise RuntimeError("Request attempts exhausted")


def google_session(scope, key="GSC_SERVICE_ACCOUNT_FILE"):
    filename = KEYS.get(key)
    if not filename:
        raise RuntimeError(f"Missing credential variable {key}")
    credentials = Credentials.from_service_account_file(str(Path(filename).expanduser()), scopes=[scope])
    return AuthorizedSession(credentials)


def attempt(name, callback):
    try:
        return save(name, {"ok": True, **callback()})
    except Exception as error:
        return save(name, {"ok": False, "error": safe_error(error)})


def sitemap_urls():
    response = requests.get(SITE + "/sitemap.xml", timeout=TIMEOUT)
    response.raise_for_status()
    tree = ET.fromstring(response.text)
    urls = sorted({e.text for e in tree.iter() if e.tag.endswith("}loc") and e.text})
    if any(urlsplit(url).hostname != urlsplit(SITE).hostname for url in urls):
        raise RuntimeError("Sitemap contains a URL outside the configured site")
    if not urls:
        raise RuntimeError("Sitemap contains no URLs; inspection cannot be marked complete")
    return urls


def identity():
    session = google_session("https://www.googleapis.com/auth/analytics.readonly", "GOOGLE_SA_KEY_FILE")
    configured = KEYS.get("GA4_PROPERTY_ID") or "560733939"
    prop = configured if configured.startswith("properties/") else f"properties/{configured}"
    details = request(session, "GET", f"https://analyticsadmin.googleapis.com/v1beta/{prop}")
    streams = request(session, "GET", f"https://analyticsadmin.googleapis.com/v1beta/{prop}/dataStreams")
    for stream in streams.get("dataStreams", []):
        web = stream.get("webStreamData", {})
        if web.get("measurementId") == "G-XDXHRNSGK6" and urlsplit(web.get("defaultUri", "")).hostname == urlsplit(SITE).hostname:
            return {"ga4": {"property": prop, "displayName": details.get("displayName"), "timeZone": details.get("timeZone"), "createTime": details.get("createTime"), "stream": {"name": stream.get("name"), **web}}, "matchedBy": "configured property verified against measurement ID and hostname"}
    raise RuntimeError("Configured GA4_PROPERTY_ID does not match tier-list.org measurement ID and hostname")


def gsc_query(session, start, end, dimensions, state="all", page=None, retain_responses=False):
    rows = []
    metadata = None
    responses = []
    endpoint = f"https://searchconsole.googleapis.com/webmasters/v3/sites/{quote(PROPERTY, safe='')}/searchAnalytics/query"
    for offset in range(0, 100001, 25000):
        body = {"startDate": str(start), "endDate": str(end), "dimensions": dimensions, "dataState": state, "type": "web", "rowLimit": 25000, "startRow": offset}
        if page:
            body["dimensionFilterGroups"] = [{"groupType": "and", "filters": [{"dimension": "page", "operator": "equals", "expression": page}]}]
        payload = request(session, "POST", endpoint, json=body)
        if retain_responses:
            responses.append(payload)
        batch = payload.get("rows", [])
        rows.extend(batch)
        metadata = payload.get("metadata", metadata)
        if len(batch) < 25000:
            return {"dimensions": dimensions, "state": state, "startDate": str(start), "endDate": str(end), "rows": rows, "metadata": metadata, "rowCount": len(rows), **({"rawResponses": responses} if retain_responses else {})}
    raise RuntimeError("Search Analytics pagination exceeded 100000 rows")


def gsc():
    session = google_session("https://www.googleapis.com/auth/webmasters.readonly")
    day = NOW.astimezone(ZoneInfo("America/Los_Angeles")).date()
    yesterday = day - timedelta(days=1)
    dates = gsc_query(session, day - timedelta(days=15), day, ["date"])
    save("gsc-daily", {"ok": True, "timeZone": "America/Los_Angeles", **dates})
    attempt("gsc-landing-comparison", lambda: gsc_landing_comparison(session))
    periods = {}
    for days in [1, 3, 7]:
        for previous in [False, True]:
            end = yesterday - timedelta(days=days if previous else 0)
            start = end - timedelta(days=days-1)
            label = f"{'previous-' if previous else ''}{days}d"
            periods[label] = {kind: gsc_query(session, start, end, dims) for kind, dims in [("totals", []), ("pages", ["page"]), ("queries", ["query"]), ("queryPages", ["query", "page"])]}
            save(f"gsc-{label}", {"ok": True, "timeZone": "America/Los_Angeles", "note": "Closed calendar dates; dataState=all includes still-provisional days. Query rows omit anonymized searches; use dimensionless totals.", **periods[label]})
    for label, dims in [("hours", ["hour"]), ("hour-pages", ["hour", "page"]), ("hour-queries", ["hour", "query"]), ("hour-query-pages", ["hour", "query", "page"])]:
        attempt("gsc-" + label, lambda dims=dims: {"timeZone": "America/Los_Angeles", **gsc_query(session, day - timedelta(days=2), day, dims, "hourly_all")})
    sitemaps = request(session, "GET", f"https://searchconsole.googleapis.com/webmasters/v3/sites/{quote(PROPERTY, safe='')}/sitemaps")
    save("gsc-sitemaps", {"ok": True, **sitemaps})
    save("gsc-final-periods", {"ok": True, **gsc_summary()})
    return {"completedPeriods": list(periods)}


def gsc_landing_comparison(session=None):
    """Match exact query/page/country/device tuples; omitted rows remain unknown."""
    if session is None:
        session = google_session("https://www.googleapis.com/auth/webmasters.readonly")
    day = NOW.astimezone(ZoneInfo("America/Los_Angeles")).date()
    comparisons, periods = [], []
    provisional = False
    for path in FOCUS_PAGES:
        page = SITE.rstrip("/") + path
        rows_by_period = {}
        for previous in [False, True]:
            end = day - timedelta(days=1 + (7 if previous else 0))
            start = end - timedelta(days=6)
            label = "previous-7d" if previous else "7d"
            name = f"gsc-landing-{path.rsplit('/', 1)[-1]}-{label}"
            context = {"page": page, "timeZone": "America/Los_Angeles", "startDate": str(start), "endDate": str(end), "dimensions": ["query", "page", "country", "device"]}
            try:
                report = save(name, {"ok": True, **context, **gsc_query(session, start, end, context["dimensions"], page=page, retain_responses=True)})
            except Exception as error:
                report = save(name, {"ok": False, **context, "error": safe_error(error)})
            periods.append({"artifact": name, "period": label, **context, "ok": report["ok"], "returnedRows": report.get("rowCount"), "metadata": report.get("metadata")})
            incomplete = (report.get("metadata") or {}).get("firstIncompleteDate")
            provisional = provisional or bool(incomplete and incomplete <= str(end))
            rows_by_period[label] = {tuple(row["keys"]): row for row in report.get("rows", [])}
        current, previous = rows_by_period["7d"], rows_by_period["previous-7d"]
        for keys in sorted(current.keys() | previous.keys()):
            now_row, old_row = current.get(keys), previous.get(keys)
            paired = now_row is not None and old_row is not None
            has_rates = paired and all(row.get("impressions", 0) > 0 and isinstance(row.get("ctr"), (int, float)) for row in [now_row, old_row])
            comparisons.append({"keys": list(keys), "current": now_row, "previous": old_row, "status": "paired" if paired else "unpaired", "ctrDelta": now_row["ctr"] - old_row["ctr"] if has_rates else None})
    ok = all(period["ok"] for period in periods)
    paired_count = sum(row["status"] == "paired" for row in comparisons)
    return {"ok": ok, "status": "failed" if not ok else "insufficient_data" if not paired_count else "provisional_data" if provisional else "observational_data", "pages": [SITE.rstrip("/") + path for path in FOCUS_PAGES], "timeZone": "America/Los_Angeles", "dimensions": ["query", "page", "country", "device"], "periods": periods, "comparisons": comparisons, "pairedRows": paired_count, "provisional": provisional, "upliftConclusion": "not_assessed", "note": "Closed 7-day calendar windows and preceding 7 days; dataState=all can be provisional. Query rows omit anonymized searches. A missing row is unavailable, not zero CTR. Only exact query/page/country/device tuples are paired; raw responses are retained in each period artifact. A CTR delta is descriptive and does not establish an improvement caused by the release."}


def aggregate_search_rows(rows, dimensions):
    grouped = {}
    for row in rows:
        keys = tuple(row.get("keys", [])[1:])
        totals = grouped.setdefault(keys, {"keys": list(keys), "clicks": 0, "impressions": 0, "positionNumerator": 0})
        totals["clicks"] += row["clicks"]
        totals["impressions"] += row["impressions"]
        totals["positionNumerator"] += row["position"] * row["impressions"]
    for row in grouped.values():
        impressions = row["impressions"]
        row["ctr"] = row["clicks"] / impressions if impressions else 0
        row["position"] = row.pop("positionNumerator") / impressions if impressions else 0
    return {"dimensions": dimensions[1:], "rows": sorted(grouped.values(), key=lambda row: (-row["clicks"], -row["impressions"]))}


def gsc_summary():
    daily = json.loads((OUT / "gsc-daily.json").read_text())
    hours = json.loads((OUT / "gsc-hours.json").read_text())
    captured = datetime.fromisoformat(hours["collectedAt"])
    end = captured.replace(minute=0, second=0, microsecond=0)
    for previous in [False, True]:
        finish = end - timedelta(days=1 if previous else 0)
        start = finish - timedelta(hours=24)
        reports = {}
        for name in ["hours", "hour-pages", "hour-queries", "hour-query-pages"]:
            original = json.loads((OUT / f"gsc-{name}.json").read_text())
            rows = [row for row in original.get("rows", []) if start <= datetime.fromisoformat(row["keys"][0]) < finish]
            reports[name] = aggregate_search_rows(rows, original["dimensions"])
        observed = [row["keys"][0] for row in hours.get("rows", []) if start <= datetime.fromisoformat(row["keys"][0]) < finish]
        save("gsc-" + ("previous-" if previous else "") + "24h", {"ok": True, "fromInclusive": start.isoformat(), "toExclusive": finish.isoformat(), "sourceCollectedAt": hours["collectedAt"], "latestObservedHour": max(observed) if observed else None, "metadata": hours.get("metadata"), "reports": reports, "note": "24 clock-hour buckets; provisional hourly data. Unreported recent hours are unavailable, not proven zero. Totals use hour-only grouping, avoiding anonymized-query undercount."})
    incomplete = (daily.get("metadata") or {}).get("firstIncompleteDate")
    final_end = datetime.fromisoformat(incomplete).date() - timedelta(days=1) if incomplete else NOW.astimezone(ZoneInfo("America/Los_Angeles")).date() - timedelta(days=3)
    session = google_session("https://www.googleapis.com/auth/webmasters.readonly")
    periods = {}
    for days in [1, 3, 7]:
        for previous in [False, True]:
            end = final_end - timedelta(days=days if previous else 0)
            start = end - timedelta(days=days-1)
            periods[f"{'previous-' if previous else ''}{days}d"] = gsc_query(session, start, end, [], "final")
    return {"timeZone": "America/Los_Angeles", "latestFinalDate": str(final_end), "periods": periods}


def inspect():
    session = google_session("https://www.googleapis.com/auth/webmasters.readonly")
    urls = sitemap_urls()
    results = []
    old = INSPECTION_CACHE if INSPECTION_CACHE and INSPECTION_CACHE.exists() else OUT / "gsc-inspection.json"
    previous = json.loads(old.read_text()) if old.exists() else {}
    if previous:
        # Reuse today's observations during the other two daily refreshes.
        results = [row for row in previous.get("results", []) if row.get("ok") and row.get("inspectedAt", "").startswith(NOW.date().isoformat()) and row.get("url") in urls]
    inspected = {entry["url"] for entry in results if entry.get("ok")}
    quota_limited = previous.get("quotaLimited", False) and previous.get("collectedAt", "").startswith(NOW.date().isoformat())
    if quota_limited:
        return inspection_summary(urls, results, len(inspected), True)
    for index, url in enumerate(urls):
        if url in inspected:
            continue
        if len(results) >= 2000:
            quota_limited = True
            break
        try:
            payload = request(session, "POST", "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", json={"inspectionUrl": url, "siteUrl": PROPERTY, "languageCode": "en-US"})
            results.append({"url": url, "inspectedAt": datetime.now(timezone.utc).isoformat(), "ok": True, **payload.get("inspectionResult", {})})
        except Exception as error:
            results.append({"url": url, "inspectedAt": datetime.now(timezone.utc).isoformat(), "ok": False, "error": safe_error(error)})
            if "429" in str(error) or "quota" in str(error).lower():
                quota_limited = True
                break
        if index % 20 == 0:
            save("gsc-inspection", {"ok": True, "sitemapCount": len(urls), "results": results, "partial": True})
        time.sleep(0.15)
    return inspection_summary(urls, results, len(inspected), quota_limited)


def inspection_summary(urls, results, reused, quota_limited):
    successful = sum(bool(row.get("ok")) for row in results)
    partial = successful < len(urls)
    summary = Counter(row.get("indexStatusResult", {}).get("coverageState", "error") for row in results)
    return {"ok": not partial, "sitemapCount": len(urls), "inspectedCount": len(results), "successfulCount": successful, "reusedToday": reused, "partial": partial, "quotaLimited": quota_limited, "coverage": dict(summary), "results": results, "note": "Successful URL Inspection snapshots are reused within the UTC day; quota exhaustion stops inspection until the next UTC day. This is the current sitemap set, not every URL Google ever discovered."}


def d1():
    session = requests.Session()
    session.headers["Authorization"] = "Bearer " + KEYS["CLOUDFLARE_API_TOKEN"]
    endpoint = f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT}/d1/database/{DATABASE}/query"
    queries = {
        "tables": "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
        "keywords": "SELECT slug, status, category, source, CASE WHEN json_valid(items_json) THEN json_array_length(items_json) ELSE 0 END AS items_count, reviewed_at, last_seen_at FROM keywords ORDER BY slug",
        "totals": "SELECT 'users' AS asset, COUNT(*) AS n FROM users UNION ALL SELECT 'tier_lists', COUNT(*) FROM tier_lists UNION ALL SELECT 'votes', COUNT(*) FROM votes UNION ALL SELECT 'orders',COUNT(*) FROM orders UNION ALL SELECT 'quote_requests',COUNT(*) FROM quote_requests",
        "orders": "SELECT status, sku, currency, COUNT(*) AS n, SUM(amount_cents) AS amount_cents FROM orders GROUP BY status,sku,currency",
        "events_daily": "SELECT substr(created_at,1,10) AS day_utc,name,COUNT(*) AS n FROM events WHERE created_at>=? GROUP BY day_utc,name ORDER BY day_utc,name",
        "events_paths": "SELECT name,path,COUNT(*) AS n FROM events WHERE created_at>=? GROUP BY name,path ORDER BY n DESC LIMIT 300",
        "trends": "SELECT ran_at,window,source,fetched,inserted,updated,skipped,status,error FROM trend_runs ORDER BY ran_at DESC LIMIT 100",
        "users_daily": "SELECT substr(created_at,1,10) AS day_utc, COUNT(*) AS n FROM users WHERE created_at>=? GROUP BY day_utc ORDER BY day_utc",
        "lists_daily": "SELECT substr(created_at,1,10) AS day_utc, COUNT(*) AS n, SUM(CASE WHEN user_id IS NOT NULL THEN 1 ELSE 0 END) AS signed_in FROM tier_lists WHERE created_at>=? GROUP BY day_utc ORDER BY day_utc",
        "votes_daily": "SELECT substr(created_at,1,10) AS day_utc,COUNT(*) AS n FROM votes WHERE created_at>=? GROUP BY day_utc ORDER BY day_utc",
    }
    results = {}
    since = (NOW - timedelta(days=15)).isoformat()
    for name, sql in queries.items():
        payload = request(session, "POST", endpoint, json={"sql": sql, "params": [since] if "?" in sql else []})
        if not payload.get("success"):
            raise RuntimeError(f"D1 {name}: {json.dumps(payload.get('errors'))[:500]}")
        results[name] = [{"results": r.get("results"), "meta": r.get("meta")} for r in payload.get("result", [])]
        if name == "keywords":
            save("d1-keywords", {"ok": True, "rows": results[name][0]["results"]})
        else:
            save("d1-" + name.replace("_", "-"), {"ok": True, "since": since if "?" in sql else None, "results": results[name]})
    results["periods"] = d1_periods(session, endpoint)
    return {"queries": queries, "since": since, "results": results, "note": "Aggregate counts may include earlier agent smoke tests; no visitor/session denominator exists in D1."}


def d1_periods(session, endpoint):
    midnight = NOW.replace(hour=0, minute=0, second=0, microsecond=0)
    windows = []
    for label, finish, duration in [("24h", NOW, 1), ("1d", midnight, 1), ("3d", midnight, 3), ("7d", midnight, 7)]:
        for previous in [False, True]:
            end = finish - timedelta(days=duration if previous else 0)
            windows.append([("previous-" if previous else "") + label, (end-timedelta(days=duration)).isoformat(), end.isoformat()])
    # Keep each request a single SELECT; D1 rejects the large compound form.
    prefix = "WITH windows AS (SELECT json_extract(value,'$[0]') AS label, json_extract(value,'$[1]') AS from_utc, json_extract(value,'$[2]') AS to_utc FROM json_each(?)) "
    comparisons = "julianday(t.created_at)>=julianday(w.from_utc) AND julianday(t.created_at)<julianday(w.to_utc)"
    queries = [f"SELECT w.label AS period, '{table}' AS asset, COUNT(t.created_at) AS n FROM windows w LEFT JOIN {table} t ON {comparisons} GROUP BY w.label" for table in ["users", "tier_lists", "votes", "orders", "quote_requests"]]
    queries.append(f"SELECT w.label AS period, 'event:' || t.name AS asset, COUNT(*) AS n FROM windows w JOIN events t ON {comparisons} GROUP BY w.label,t.name")
    results = []
    for query in queries:
        response = request(session, "POST", endpoint, json={"sql": prefix + query, "params": [json.dumps(windows)]})
        if not response.get("success"):
            raise RuntimeError("D1 period aggregation failed: " + json.dumps(response.get("errors"))[:500])
        results.extend(response.get("result", []))
    report = {"ok": True, "timeZone": "UTC", "windows": windows, "results": results}
    save("d1-periods", report)
    return report


def ga4():
    profile = json.loads((OUT / "identity.json").read_text())["ga4"]
    session = google_session("https://www.googleapis.com/auth/analytics.readonly", "GOOGLE_SA_KEY_FILE")
    day = NOW.astimezone(ZoneInfo(profile["timeZone"])).date()
    metrics = ["activeUsers", "totalUsers", "sessions", "engagedSessions", "screenPageViews", "bounceRate", "averageSessionDuration", "userEngagementDuration", "eventCount", "keyEvents"]
    periods = {}
    for days in [1, 3, 7]:
        for previous in [False, True]:
            end = day - timedelta(days=1 + (days if previous else 0))
            start = end - timedelta(days=days-1)
            label = f"{'previous-' if previous else ''}{days}d"
            body = {"dateRanges": [{"startDate": str(start), "endDate": str(end)}], "metrics": [{"name": x} for x in metrics], "returnPropertyQuota": True}
            periods[label] = request(session, "POST", f"https://analyticsdata.googleapis.com/v1beta/{profile['property']}:runReport", json=body)
            periods[label]["requestedRange"] = body["dateRanges"]
    save("ga4-periods", {"ok": True, "profile": profile, "periods": periods})
    ga4_rolling(session, profile, metrics)
    reports = [("daily", ["date"], metrics), ("hours", ["dateHour"], metrics), ("pages", ["landingPage"], metrics), ("sources", ["sessionSourceMedium"], metrics), ("events", ["eventName"], ["eventCount", "totalUsers"]), ("devices", ["deviceCategory"], metrics), ("countries", ["country"], metrics)]
    for name, dims, measures in reports:
        body = {"dateRanges": [{"startDate": str(day - timedelta(days=14)), "endDate": str(day)}], "dimensions": [{"name": x} for x in dims], "metrics": [{"name": x} for x in measures], "limit": 10000, "returnPropertyQuota": True}
        attempt("ga4-" + name, lambda body=body: {"profile": profile, "requestedRange": body["dateRanges"], **request(session, "POST", f"https://analyticsdata.googleapis.com/v1beta/{profile['property']}:runReport", json=body)})
    attempt("ga4-funnel", lambda: funnel(session, profile))
    return {"profile": profile, "completedPeriods": list(periods)}


def funnel_summary(response, profile, start, end):
    table = response.get("funnelTable", {})
    rows = table.get("rows", [])
    steps = {}
    if rows:
        dimensions = [column["name"] for column in table.get("dimensionHeaders", [])]
        metrics = [column["name"] for column in table.get("metricHeaders", [])]
        if dimensions != ["funnelStepName"] or "activeUsers" not in metrics:
            raise ValueError("Unexpected funnel schema; refusing to infer users from event counts")
        user_index = metrics.index("activeUsers")
        for row in rows:
            name = re.sub(r"^\d+\.\s*", "", row["dimensionValues"][0]["value"])
            if name not in FUNNEL_STEPS or name in steps:
                raise ValueError("Unexpected or duplicated funnel step")
            users = int(row["metricValues"][user_index]["value"])
            if users < 0:
                raise ValueError("Negative activeUsers in funnel response")
            steps[name] = users
        counts = [steps[name] for name in FUNNEL_STEPS if name in steps]
        if counts != sorted(counts, reverse=True):
            raise ValueError("Closed funnel activeUsers must be non-increasing")
    metadata = {name: response.get(name, {}).get("metadata", {}) for name in ["funnelTable", "funnelVisualization"]}
    sampled = any(value.get("samplingMetadatas") for value in metadata.values())
    reasons = []
    complete_days = None
    zone = ZoneInfo(profile["timeZone"])
    try:
        created = datetime.fromisoformat(profile["createTime"].replace("Z", "+00:00"))
        if created.tzinfo is None:
            raise ValueError("Property creation time must include a timezone")
        first = max(created, datetime.fromisoformat(FUNNEL_FIRST_FULL_DAY_UTC).replace(tzinfo=timezone.utc)).astimezone(zone)
        first_full_day = first.date() + timedelta(days=bool(first.hour or first.minute or first.second or first.microsecond))
        complete_days = max(0, (end - max(start, first_full_day)).days + 1)
    except (KeyError, TypeError, ValueError, AttributeError):
        reasons.append("property_creation_time_unavailable")
    if complete_days is None or complete_days < 7:
        reasons.append("fewer_than_7_complete_observation_days")
    entrants = steps.get("page_view")
    if entrants is None:
        reasons.append("no_entry_user_row")
    elif entrants < 200:
        reasons.append("fewer_than_200_entrants")
    if set(steps) != set(FUNNEL_STEPS):
        reasons.append("missing_funnel_step_rows")
    if sampled:
        reasons.append("sampled_funnel_requires_review")
    completed = steps.get("export_or_share")
    return {"status": "insufficient_data" if reasons else "ready_for_review", "eligibleForAnalysis": not reasons, "completeObservationDays": complete_days, "firstFullObservationDayUTC": FUNNEL_FIRST_FULL_DAY_UTC, "entrants": entrants, "steps": steps, "completionRate": completed / entrants if entrants and completed is not None else None, "sampled": bool(sampled), "metadata": metadata, "reasons": reasons, "upliftConclusion": "not_assessed"}


def funnel(session=None, profile=None):
    """GA4 counts users completing the ordered journey, never event-count ratios."""
    if profile is None:
        profile = json.loads((OUT / "identity.json").read_text())["ga4"]
    if session is None:
        session = google_session("https://www.googleapis.com/auth/analytics.readonly", "GOOGLE_SA_KEY_FILE")
    day = NOW.astimezone(ZoneInfo(profile["timeZone"])).date()
    periods = {}
    for previous in [False, True]:
        end = day - timedelta(days=1 + (7 if previous else 0))
        start = end - timedelta(days=6)
        label = "previous-7d" if previous else "7d"
        body = {"dateRanges": [{"startDate": str(start), "endDate": str(end)}], "funnel": {"isOpenFunnel": False, "steps": [
            {"name": "page_view", "filterExpression": {"funnelEventFilter": {"eventName": "page_view"}}},
            {"name": "maker_activate", "isDirectlyFollowedBy": False, "filterExpression": {"funnelEventFilter": {"eventName": "maker_activate"}}},
            {"name": "export_or_share", "isDirectlyFollowedBy": False, "filterExpression": {"orGroup": {"expressions": [{"funnelEventFilter": {"eventName": name}} for name in ["png_export", "list_share"]]}}},
        ]}, "funnelVisualizationType": "STANDARD_FUNNEL", "returnPropertyQuota": True}
        payload = {"ok": True, "profile": profile, "timeZone": profile["timeZone"], "requestedRange": body["dateRanges"], "request": body}
        try:
            payload["response"] = request(session, "POST", f"https://analyticsdata.googleapis.com/v1alpha/{profile['property']}:runFunnelReport", json=body)
            payload.update(funnel_summary(payload["response"], profile, start, end))
        except Exception as error:
            payload.update({"ok": False, "status": "failed", "eligibleForAnalysis": False, "error": safe_error(error), "upliftConclusion": "not_assessed"})
        periods[label] = save("ga4-funnel-" + label, payload)
    ok = all(period["ok"] for period in periods.values())
    return {"ok": ok, "profile": profile, "status": periods["7d"]["status"] if ok else "failed", "periods": periods, "comparisonEligible": all(period.get("eligibleForAnalysis", False) for period in periods.values()), "upliftConclusion": "not_assessed", "note": "GA4 v1alpha closed user funnel: page_view then maker_activate then png_export OR list_share. Intermediate events are allowed and the sequence may span sessions within the requested range. Raw responses preserve sampling and quota metadata. Seven full post-release days and 200 entry users enable initial review only, not statistical significance or causal uplift."}


def ga4_rolling(session, profile, metrics):
    zone = ZoneInfo(profile["timeZone"])
    end = NOW.replace(minute=0, second=0, microsecond=0)
    for previous in [False, True]:
        finish = end - timedelta(days=1 if previous else 0)
        start = finish - timedelta(hours=24)
        buckets = [(start + timedelta(hours=i)).astimezone(zone).strftime("%Y%m%d%H") for i in range(24)]
        body = {"dateRanges": [{"startDate": str(start.astimezone(zone).date()), "endDate": str(finish.astimezone(zone).date())}], "metrics": [{"name": x} for x in metrics], "dimensionFilter": {"filter": {"fieldName": "dateHour", "inListFilter": {"values": buckets}}}, "returnPropertyQuota": True}
        response = request(session, "POST", f"https://analyticsdata.googleapis.com/v1beta/{profile['property']}:runReport", json=body)
        save("ga4-" + ("previous-" if previous else "") + "24h", {"ok": True, "profile": profile, "fromInclusive": start.isoformat(), "toExclusive": finish.isoformat(), "note": "Filtered by 24 completed clock-hour buckets; user counts deduplicated by GA4, never summed from hourly user rows. Fresh GA4 data may still be delayed.", **response})


def plausible():
    parsed = urlsplit(KEYS["PLAUSIBLE_URL"])
    base = f"{parsed.scheme}://{parsed.netloc}"
    session = requests.Session()
    api_key = KEYS.get("PLAUSIBLE_API_KEY_20261004") or KEYS.get("PLAUSIBLE_API_KEY")
    if not api_key:
        raise RuntimeError("Missing PLAUSIBLE_API_KEY_20261004 or PLAUSIBLE_API_KEY")
    session.headers["Authorization"] = "Bearer " + api_key
    try:
        response = request(session, "POST", base + "/api/v2/query", json={"site_id": "tier-list.org", "metrics": ["visitors", "visits", "pageviews", "bounce_rate", "visit_duration"], "date_range": "7d"})
        return {"host": base, "range": "7d", "version": "v2", "response": response}
    except RuntimeError as error:
        if "404" not in str(error):
            raise
        v2_error = str(error)
    periods = {}
    for days in [1, 3, 7]:
        for previous in [False, True]:
            end = NOW.date() - timedelta(days=1 + (days if previous else 0))
            start = end - timedelta(days=days-1)
            label = f"{'previous-' if previous else ''}{days}d"
            params = {"site_id": "tier-list.org", "period": "custom", "date": f"{start},{end}", "metrics": "visitors,visits,pageviews,bounce_rate,visit_duration"}
            periods[label] = request(session, "GET", base + "/api/v1/stats/aggregate", params=params)
            periods[label]["requestedDates"] = [str(start), str(end)]
    save("plausible-periods", {"ok": True, "host": base, "periods": periods, "note": "Self-hosted v1 endpoint; verify dashboard timezone before cross-provider comparison."})
    reports = {}
    for name in ["event:page", "visit:source", "visit:referrer", "event:name", "visit:device", "visit:country"]:
        params = {"site_id": "tier-list.org", "period": "custom", "date": f"{NOW.date()-timedelta(days=7)},{NOW.date()}", "property": name, "metrics": "visitors,pageviews", "limit": 100}
        reports[name] = request(session, "GET", base + "/api/v1/stats/breakdown", params=params)
    site_info = {}
    try:
        site_payload = request(session, "GET", base + "/api/v1/sites/tier-list.org")
        site_info = {key: site_payload.get(key) for key in ["domain", "timezone", "stats_start_date"]}
    except RuntimeError as error:
        site_info = {"unavailable": str(error)}
    hourly = {}
    for days in [0, 1]:
        day = NOW.date() - timedelta(days=days)
        params = {"site_id": "tier-list.org", "period": "day", "date": str(day), "interval": "hour", "metrics": "visitors,visits,pageviews"}
        try:
            hourly[str(day)] = request(session, "GET", base + "/api/v1/stats/timeseries", params=params)
        except RuntimeError as error:
            hourly[str(day)] = {"available": False, "error": str(error)}
            break
    available = all(row.get("available", True) for row in hourly.values())
    unsupported = not available and any("400" in row.get("error", "") and "interval" in row.get("error", "").lower() for row in hourly.values())
    save("plausible-hours", {"ok": available, "unsupported": unsupported, "siteInfo": site_info, "days": hourly, "note": "This self-hosted v1 instance may support date/month only. An exact rolling24h is unavailable when hour is rejected; do not substitute today or sum hourly unique visitors."})
    return {"host": base, "version": "v1", "v2Error": v2_error, "siteInfo": site_info, "reports": reports}


def worker():
    session = requests.Session()
    session.headers["Authorization"] = "Bearer " + KEYS["CLOUDFLARE_WORKER_API_TOKEN"]
    deployments = request(session, "GET", f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT}/workers/scripts/tier-list-org/deployments")
    health = request(requests.Session(), "GET", SITE + "/api/health")
    clean = []
    for row in deployments.get("result", {}).get("deployments", []):
        clean.append({key: row.get(key) for key in ["id", "created_on", "source", "strategy", "versions"]})
    save("worker-deployment", {"ok": True, "health": health, "deployments": clean})
    metrics = {}
    query = "query($accountTag: string, $start: string, $end: string, $scriptName: string) { viewer { accounts(filter: {accountTag: $accountTag}) { workersInvocationsAdaptive(limit: 100, filter: {scriptName: $scriptName, datetime_geq: $start, datetime_lt: $end}) { sum {requests errors subrequests} dimensions {status} quantiles {cpuTimeP50 cpuTimeP99} } } } }"
    for days in [1, 3, 7]:
        start = NOW - timedelta(days=days)
        variables = {"accountTag": ACCOUNT, "start": start.isoformat(), "end": NOW.isoformat(), "scriptName": "tier-list-org"}
        result = request(session, "POST", "https://api.cloudflare.com/client/v4/graphql", json={"query": query, "variables": variables})
        metrics[f"{days}d"] = {"from": start.isoformat(), "to": NOW.isoformat(), **result}
        if result.get("errors"):
            raise RuntimeError(f"Worker metrics {days}d: {json.dumps(result['errors'])[:500]}")
        save(f"worker-{days}d", {"ok": True, **metrics[f"{days}d"]})
    return {"health": health, "deployments": clean, "metrics": metrics, "note": "Cloudflare adaptive aggregate metrics include bots, health probes and QA, not unique human visitors. No raw logs or request bodies retrieved."}


def main():
    global OUT, KEYS, INSPECTION_CACHE
    parser = argparse.ArgumentParser()
    parser.add_argument("phase", choices=["identity", "gsc", "gsc-summary", "gsc-landing", "inspect", "ga4", "ga4-rolling", "funnel", "plausible", "d1", "worker"])
    parser.add_argument("--output-dir", type=Path, default=OUT)
    parser.add_argument("--inspection-cache", type=Path, help="Stable cache path shared by all three daily runs")
    parser.add_argument("--local-credentials", action="store_true", help="Read approved local API.md using api_keys.py; default uses environment only")
    args = parser.parse_args()
    OUT = args.output_dir.resolve()
    INSPECTION_CACHE = args.inspection_cache.resolve() if args.inspection_cache else None
    OUT.mkdir(parents=True, exist_ok=True)
    if args.local_credentials:
        sys.path.insert(0, str(Path.home() / "clawd/scripts/lib"))
        from api_keys import load_api_keys
        configured = load_api_keys()
        KEYS = {name: value for name, value in {**configured, **os.environ}.items() if name in CREDENTIAL_NAMES}
    callbacks = {"identity": identity, "gsc": gsc, "gsc-summary": gsc_summary, "gsc-landing": gsc_landing_comparison, "inspect": inspect, "ga4": ga4, "funnel": funnel, "plausible": plausible, "d1": d1, "worker": worker}
    if args.phase == "ga4-rolling":
        profile = json.loads((OUT / "identity.json").read_text())["ga4"]
        callback = lambda: {"complete": ga4_rolling(google_session("https://www.googleapis.com/auth/analytics.readonly", "GOOGLE_SA_KEY_FILE"), profile, ["activeUsers", "totalUsers", "sessions", "engagedSessions", "screenPageViews", "bounceRate", "averageSessionDuration", "userEngagementDuration", "eventCount", "keyEvents"]) is None}
    else:
        callback = callbacks[args.phase]
    name = {"inspect": "gsc-inspection", "gsc-summary": "gsc-final-periods", "gsc-landing": "gsc-landing-comparison", "funnel": "ga4-funnel"}.get(args.phase, args.phase)
    result = attempt(name, callback)
    if FAILED_ARTIFACTS:
        print(json.dumps({"failedArtifacts": sorted(set(FAILED_ARTIFACTS))}), flush=True)
    sys.exit(0 if result["ok"] and not FAILED_ARTIFACTS else 1)


if __name__ == "__main__":
    main()
