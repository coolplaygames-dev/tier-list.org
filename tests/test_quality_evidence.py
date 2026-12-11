"""Only synthetic fixtures. These tests make no claims about production counts."""
import importlib.util
import json
import sqlite3
import tempfile
import unittest
from datetime import date, datetime, timezone
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("quality_evidence", ROOT / "scripts/growth/quality_evidence.py")
quality = importlib.util.module_from_spec(spec)
spec.loader.exec_module(quality)
START, END = date(2026, 10, 12), date(2026, 11, 8)
NOW = datetime(2026, 11, 9, 6, tzinfo=timezone.utc)


def row(query="pokebonk tier list", url=quality.SITE + "/tier-list/pokebonk", day="2026-11-01", clicks=2, impressions=100, position=7):
    return {"keys": [day, url, query], "clicks": clicks, "impressions": impressions, "position": position}


class SearchEvidenceTests(unittest.TestCase):
    def test_topic_aliases_are_explicit_not_substring_false_positives(self):
        for query, expected in [("Pokébonk tier list", "pokebonk"), ("poke bonk characters", "pokebonk"),
                                ("Battle for Dream Island", "bfdi"), ("bfdi tierlist", "bfdi"),
                                ("Anime Battle Arena 1v1", "aba"), ("ABA tierlist", "aba"),
                                ("ZUniverse Energy Burst", "z-universe-energy-burst"), ("database tier list", "other")]:
            self.assertEqual(quality.topic_for(query), expected)

    def test_same_query_keeps_actual_urls_separate_and_weights_position(self):
        rows, _, _ = quality.validate_gsc_rows([row(), row(query="poke bonk", day="2026-11-02", impressions=300, clicks=6, position=11),
                                               row(url=quality.SITE + "/tier-list-maker")], START, END)
        result = quality.opportunity_report(rows, START, END)
        self.assertEqual(len(result["priorityTopics"]), 2)
        first = result["priorityTopics"][0]
        self.assertEqual(first["impressions"], 400)
        self.assertEqual(first["ctr"], 0.02)
        self.assertEqual(first["position"], 10)
        self.assertEqual(first["reasons"], ["high_impressions_low_ctr", "position_4_15"])
        self.assertTrue(first["landingMatchesPriorityPage"])
        self.assertFalse(result["priorityTopics"][1]["landingMatchesPriorityPage"])
        self.assertIsNone(result["growthPrediction"])

    def test_retry_duplicate_does_not_double_count_and_conflicts_fail(self):
        rows, excluded, duplicates = quality.validate_gsc_rows([row(), row()], START, END)
        self.assertEqual((len(rows), excluded, duplicates), (1, 0, 1))
        with self.assertRaisesRegex(ValueError, "Conflicting"):
            quality.validate_gsc_rows([row(), row(clicks=4)], START, END)

    def test_sensitive_urls_and_queries_are_excluded_without_export(self):
        bad = [row(url=quality.SITE + "/t/private-board"), row(url=quality.SITE + "/tier-list-maker?editToken=secret"),
               row(url=quality.SITE + "/api/private"), row(query="user@example.test"), row(query="token=private-value")]
        rows, excluded, _ = quality.validate_gsc_rows(bad + [row()], START, END)
        self.assertEqual(excluded, 5)
        self.assertEqual(len(rows), 1)
        self.assertNotIn("private", json.dumps(rows))

    def test_missing_dates_not_filled_and_zero_impressions_have_no_position(self):
        rows, _, _ = quality.validate_gsc_rows([row(impressions=0, clicks=0, position=0)], START, END)
        report = quality.opportunity_report(rows, START, END)
        self.assertEqual(report["priorityTopics"][0]["observedDates"], ["2026-11-01"])
        self.assertIsNone(report["priorityTopics"][0]["ctr"])
        self.assertIsNone(report["priorityTopics"][0]["position"])
        self.assertEqual(report["opportunities"], [])

    def test_nonfinite_negative_and_out_of_range_data_fail(self):
        for bad in [row(clicks=-1), row(impressions=float("inf")), row(position=float("nan")), row(day="2027-01-01"), row(clicks=101)]:
            with self.assertRaises(ValueError):
                quality.validate_gsc_rows([bad], START, END)

    def test_week_reports_record_partial_boundaries_and_only_observed_weeks(self):
        rows, _, _ = quality.validate_gsc_rows([row(day="2026-11-01"), row(day="2026-11-02")], START, END)
        result = quality.weekly_reports(rows, date(2026, 10, 30), date(2026, 11, 4))
        self.assertEqual([r["weekStart"] for r in result], ["2026-10-26", "2026-11-02"])
        self.assertTrue(all(r["partialRequestedWeek"] for r in result))

    def test_csv_roundtrip_defuses_formulas_and_recomputes_ctr(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "input.csv"
            rows, _, _ = quality.validate_gsc_rows([row(query="=pokebonk")], START, END)
            quality.write_csv(path, quality.GSC_FIELDS, rows)
            self.assertIn("'=pokebonk", path.read_text())
            restored, _, _ = quality.read_gsc_csv(path, START, END)
            self.assertEqual(restored, rows)

    def test_live_collection_requests_final_date_url_query_for_exact_28_days(self):
        final = {"keys": ["2026-11-07"], "clicks": 2, "impressions": 100, "ctr": 0.02, "position": 7}
        responses = [{"rows": [final]}, {"rows": [row()]}, {"rows": [final]},
                     {"rows": [{k: v for k, v in final.items() if k != "keys"}]},
                     {"rows": [{**final, "keys": ["2026-11-07", quality.SITE + "/tier-list/pokebonk"]}]}]
        from unittest.mock import Mock
        client = SimpleNamespace(PROPERTY="sc-domain:tier-list.org", google_session=Mock(), gsc_query=Mock(side_effect=responses))
        with tempfile.TemporaryDirectory() as folder:
            result = quality.collect_gsc(client, Path(folder), NOW)
            self.assertEqual(client.gsc_query.call_count, 5)
            query = client.gsc_query.call_args_list[1].args
            self.assertEqual(query[1:], (date(2026, 10, 11), date(2026, 11, 7), ["date", "page", "query"], "final"))
            self.assertEqual((result["rowCount"], result["dailyRows"]), (1, 1))
            artifact = json.loads((Path(folder) / "gsc-final-28d.json").read_text())
            self.assertEqual(artifact["dataState"], "final")
            self.assertEqual(artifact["requestedDays"], 28)
            self.assertEqual(len(artifact["daily"]["rows"]), 1)


class CruxEvidenceTests(unittest.TestCase):
    def test_no_sample_is_blocked_not_zero_or_pass(self):
        result = quality.crux_result({"url": quality.SITE}, 404, {})
        self.assertEqual(result["status"], "BLOCKED")
        self.assertIsNone(result["metrics"])
        self.assertNotIn("allTargetsMet", result)

    def test_missing_metric_cannot_pass_and_origin_stays_origin(self):
        payload = {"record": {"key": {"origin": quality.SITE}, "metrics": {"largest_contentful_paint": {"percentiles": {"p75": 2000}}}}}
        result = quality.crux_result({"origin": quality.SITE}, 200, payload)
        self.assertEqual(result["status"], "BLOCKED")
        self.assertIsNone(result["allTargetsMet"])
        self.assertEqual(result["key"], {"origin": quality.SITE})

    def test_all_three_p75s_are_evaluated_at_their_actual_units(self):
        payload = {"record": {"metrics": {name: {"percentiles": {"p75": value}} for name, value in [("largest_contentful_paint", 2600), ("interaction_to_next_paint", 150), ("cumulative_layout_shift", "0.08")]}}}
        result = quality.crux_result({"url": quality.SITE}, 200, payload)
        self.assertEqual(result["status"], "DONE")
        self.assertFalse(result["allTargetsMet"])
        self.assertEqual(result["metrics"]["cumulative_layout_shift"]["p75"], 0.08)


class FunnelEvidenceTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.row_factory = sqlite3.Row
        self.addCleanup(self.db.close)
        self.db.execute("CREATE TABLE events(name TEXT,session_id TEXT,event_key TEXT,created_at TEXT,landing_page TEXT,device TEXT,source TEXT)")
        self.db.execute("CREATE TABLE orders(created_at TEXT,status TEXT,sku TEXT,currency TEXT,amount_cents INTEGER,attribution TEXT)")

    def event(self, name, second, session="synthetic-session", landing="/tier-list/pokebonk", device="mobile", source="google"):
        self.db.execute("INSERT INTO events VALUES(?,?,?,?,?,?,?)", (name, session, f"fixture-{name}-{second}-{session}", f"2026-11-01T01:00:{second:02d}Z", landing, device, source))

    def run_funnel(self):
        return [dict(row) for row in self.db.execute(quality.funnel_sql(), ("2026-11-01T00:00:00Z", "2026-11-02T00:00:00Z"))]

    def test_milestone_funnel_deduplicates_retries_and_keeps_branch_outcomes(self):
        for index, name in enumerate(quality.STEPS):
            self.event(name, index)
            self.event(name, index + 10)
        rows = self.run_funnel()
        self.assertEqual(len(rows), 1)
        self.assertTrue(all(rows[0][key] == 1 for key in rows[0] if key.endswith("_sessions")))
        self.assertNotIn("session_id", rows[0])
        self.assertNotIn("event_key", rows[0])

    def test_network_arrival_order_does_not_drop_milestones_and_legacy_sessions_excluded(self):
        self.event("purchase_completed", 0)
        self.event("first_item_ranked", 1)
        self.event("view_board", 2)
        self.event("start_maker", 3)
        self.event("export_png", 4)
        self.event("checkout_started", 5)
        self.event("view_board", 6, session=None)
        result = self.run_funnel()[0]
        self.assertEqual(result["view_sessions"], 1)
        self.assertEqual(result["started_sessions"], 1)
        self.assertEqual(result["ranked_sessions"], 1)
        self.assertEqual(result["exported_sessions"], 1)
        self.assertEqual(result["purchased_sessions"], 1)

    def test_rank_arriving_before_start_and_retries_still_count_one_save(self):
        for second, name in enumerate(["view_board", "first_item_ranked", "start_maker", "save_board",
                                       "first_item_ranked", "save_board", "start_maker"]):
            self.event(name, second)
        result = self.run_funnel()[0]
        self.assertEqual([result[name] for name in ("view_sessions", "started_sessions", "ranked_sessions", "saved_sessions")], [1, 1, 1, 1])

    def test_missing_required_milestones_do_not_count_as_completed_stages(self):
        for second, name in enumerate(["view_board", "first_item_ranked", "save_board", "export_png", "share_board", "checkout_started", "purchase_completed"]):
            self.event(name, second, session="fixture-no-start")
        for second, name in enumerate(["view_board", "start_maker", "save_board", "export_png", "share_board", "purchase_completed"]):
            self.event(name, second + 10, session="fixture-no-rank-or-checkout")
        result = self.run_funnel()[0]
        self.assertEqual(result["view_sessions"], 2)
        self.assertEqual(result["started_sessions"], 1)
        self.assertEqual(result["ranked_sessions"], 0)
        self.assertEqual(result["saved_sessions"], 0)
        self.assertEqual(result["exported_sessions"], 1)
        self.assertEqual(result["shared_sessions"], 1)
        self.assertEqual(result["checkout_sessions"], 0)
        self.assertEqual(result["purchased_sessions"], 0)

    def test_cohort_uses_first_view_attribution_and_groups_distinct_devices(self):
        self.event("view_board", 0)
        self.event("view_board", 1, landing="/pricing", source="direct")
        self.event("start_maker", 2, landing="/pricing", source="direct")
        self.event("view_board", 3, session="synthetic-other", device="desktop")
        rows = self.run_funnel()
        self.assertEqual(len(rows), 2)
        self.assertEqual({row["device"] for row in rows}, {"mobile", "desktop"})
        self.assertTrue(all(row["landing_page"] == "/tier-list/pokebonk" for row in rows))

    def test_private_paths_and_unrecognized_dimensions_are_never_exported(self):
        self.event("view_board", 0, landing="/t/private-board", device="private-device", source="private-source")
        result = self.run_funnel()[0]
        self.assertEqual((result["landing_page"], result["device"], result["source"]), ("unknown", "unknown", "unknown"))
        self.assertNotIn("private", json.dumps(result))

    def test_ledger_groups_attribution_without_exporting_session_or_raw_json(self):
        attribution = json.dumps({"sessionId": "private-session-fixture", "landingPage": "/tier-list/aba", "device": "mobile", "source": "google"})
        for status in ["paid", "refunded"]:
            self.db.execute("INSERT INTO orders VALUES(?,?,?,?,?,?)", ("2026-11-01T01:00:00Z", status, "pro_export", "usd", 900, attribution))
        rows = [dict(row) for row in self.db.execute(quality.order_attribution_sql(), ("2026-11-01T00:00:00Z", "2026-11-02T00:00:00Z"))]
        self.assertEqual(len(rows), 2)
        self.assertEqual({r["status"] for r in rows}, {"paid", "refunded"})
        self.assertTrue(all(row["recorded_amount_cents"] == 900 for row in rows))
        self.assertNotIn("private-session", json.dumps(rows))

    def test_malformed_attribution_is_unknown_not_a_runtime_failure(self):
        self.db.execute("INSERT INTO orders VALUES(?,?,?,?,?,?)", ("2026-11-01", "pending", "pro_export", None, None, "not-json"))
        row = dict(self.db.execute(quality.order_attribution_sql(), ("2026-11-01", "2026-11-02")).fetchone())
        self.assertEqual(row["landing_page"], "unknown")
        self.assertIsNone(row["recorded_amount_cents"])

    def test_missing_production_schema_is_blocked_with_no_invented_zero_funnel(self):
        responses = [[{"name": x} for x in ["name", "created_at"]], [{"name": "status"}], [], []]
        client = SimpleNamespace(KEYS={"CLOUDFLARE_API_TOKEN": "fixture-not-a-secret"}, requests=SimpleNamespace(Session=lambda: SimpleNamespace(headers={})))
        with tempfile.TemporaryDirectory() as folder, patch.object(quality, "d1_query", side_effect=responses) as query:
            result = quality.collect_d1(client, Path(folder), NOW)
            self.assertEqual(query.call_count, 4)
            self.assertEqual(result["status"], "BLOCKED")
            self.assertIsNone(result["funnelRows"])
            artifact = json.loads((Path(folder) / "d1-aggregates.json").read_text())
            self.assertIsNone(artifact["funnel"]["rows"])
            self.assertFalse(result["revenueReconciled"])
            self.assertNotIn("fixture-not-a-secret", json.dumps(artifact))

    def test_d1_helper_rejects_writes_and_multiple_statements_before_network(self):
        for sql in ["DELETE FROM events", "WITH x AS (SELECT 1) DELETE FROM events", "SELECT 1; SELECT 2", "PRAGMA writable_schema=1"]:
            with self.assertRaisesRegex(ValueError, "read queries"):
                quality.d1_query(None, None, sql)


if __name__ == "__main__":
    unittest.main()
