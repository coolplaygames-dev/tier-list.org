"""Read-only acquisition and sequential-funnel checks; every provider is mocked."""
import importlib.util
import json
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch


ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("analytics_followup", ROOT / "scripts/growth/analytics.py")
analytics = importlib.util.module_from_spec(spec)
spec.loader.exec_module(analytics)
PROFILE = {"property": "properties/123", "timeZone": "UTC", "createTime": "2026-10-01T12:00:00Z"}
NOW = datetime(2026, 11, 6, 12, tzinfo=timezone.utc)


def funnel_response(counts=(300, 90, 60), metadata=None):
    return {"kind": "analyticsData#runFunnelReport", "funnelTable": {
        "dimensionHeaders": [{"name": "funnelStepName"}],
        "metricHeaders": [{"name": "eventCount"}, {"name": "activeUsers"}],
        "rows": [{"dimensionValues": [{"value": f"{index}. {name}"}],
                  "metricValues": [{"value": "99999"}, {"value": str(count)}]}
                 for index, (name, count) in enumerate(zip(("page_view", "maker_activate", "export_or_share"), counts), 1)],
        "metadata": metadata or {},
    }, "propertyQuota": {"tokensPerDay": {"remaining": 999}}}


class GrowthFollowupTests(unittest.TestCase):
    def setUp(self):
        self.folder = tempfile.TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.output = Path(self.folder.name)
        for attribute, value in [("OUT", self.output), ("NOW", NOW), ("FAILED_ARTIFACTS", [])]:
            mock = patch.object(analytics, attribute, value)
            mock.start()
            self.addCleanup(mock.stop)
        (self.output / "identity.json").write_text(json.dumps({"ga4": PROFILE}))

    def collect(self, response=None):
        with patch.object(analytics, "request", return_value=response if response is not None else funnel_response()) as request:
            result = analytics.funnel(session=object(), profile=PROFILE)
        return result, request

    def test_closed_funnel_uses_ordered_user_steps_and_an_or_completion(self):
        result, request = self.collect()
        self.assertEqual(request.call_count, 2)
        args, kwargs = request.call_args_list[0]
        self.assertEqual(args[1], "POST")
        self.assertIn("/v1alpha/properties/123:runFunnelReport", args[2])
        body = kwargs["json"]
        self.assertFalse(body["funnel"]["isOpenFunnel"])
        self.assertEqual(body["dateRanges"], [{"startDate": "2026-10-30", "endDate": "2026-11-05"}])
        steps = body["funnel"]["steps"]
        self.assertEqual([step["name"] for step in steps], ["page_view", "maker_activate", "export_or_share"])
        self.assertEqual(steps[0]["filterExpression"]["funnelEventFilter"]["eventName"], "page_view")
        self.assertEqual(steps[1]["filterExpression"]["funnelEventFilter"]["eventName"], "maker_activate")
        self.assertFalse(steps[1]["isDirectlyFollowedBy"])
        self.assertEqual([x["funnelEventFilter"]["eventName"] for x in steps[2]["filterExpression"]["orGroup"]["expressions"]], ["png_export", "list_share"])
        self.assertEqual(result["periods"]["7d"]["entrants"], 300)
        self.assertEqual(result["periods"]["7d"]["completionRate"], 0.2)
        self.assertNotIn("99999", str(result["periods"]["7d"]["steps"]))

    def test_seven_complete_post_release_days_and_200_users_enable_review_not_uplift(self):
        result, _ = self.collect(funnel_response((200, 50, 25)))
        current = result["periods"]["7d"]
        self.assertEqual(current["completeObservationDays"], 7)
        self.assertTrue(current["eligibleForAnalysis"])
        self.assertEqual(current["status"], "ready_for_review")
        self.assertEqual(current["upliftConclusion"], "not_assessed")
        self.assertFalse(result["comparisonEligible"])

    def test_199_entrants_remain_insufficient(self):
        result, _ = self.collect(funnel_response((199, 80, 60)))
        self.assertEqual(result["periods"]["7d"]["status"], "insufficient_data")
        self.assertIn("fewer_than_200_entrants", result["periods"]["7d"]["reasons"])

    def test_release_day_cannot_be_counted_as_seven_full_days(self):
        with patch.object(analytics, "NOW", datetime(2026, 10, 29, 12, tzinfo=timezone.utc)):
            result, _ = self.collect()
        self.assertEqual(result["periods"]["7d"]["completeObservationDays"], 0)
        self.assertFalse(result["periods"]["7d"]["eligibleForAnalysis"])

    def test_november_fifth_still_has_only_six_complete_observation_days(self):
        with patch.object(analytics, "NOW", datetime(2026, 11, 5, 23, 59, tzinfo=timezone.utc)):
            result, _ = self.collect()
        self.assertEqual(result["periods"]["7d"]["completeObservationDays"], 6)
        self.assertFalse(result["periods"]["7d"]["eligibleForAnalysis"])

    def test_property_creation_and_missing_identity_date_are_not_assumed_complete(self):
        for created in ["2026-11-03T13:00:00Z", None]:
            with self.subTest(created=created), patch.object(analytics, "request", return_value=funnel_response()):
                result = analytics.funnel(session=object(), profile={**PROFILE, "createTime": created})
                self.assertFalse(result["periods"]["7d"]["eligibleForAnalysis"])

    def test_empty_rows_are_unavailable_not_zero_conversion(self):
        response = funnel_response()
        response["funnelTable"]["rows"] = []
        result, _ = self.collect(response)
        current = result["periods"]["7d"]
        self.assertIsNone(current["entrants"])
        self.assertIsNone(current["completionRate"])
        self.assertEqual(current["status"], "insufficient_data")
        self.assertEqual(current["steps"], {})

    def test_sampling_and_quota_are_preserved_without_being_called_observed_users(self):
        metadata = {"samplingMetadatas": [{"samplesReadCount": "20", "samplingSpaceSize": "100"}]}
        result, _ = self.collect(funnel_response(metadata=metadata))
        current = result["periods"]["7d"]
        self.assertTrue(current["sampled"])
        self.assertFalse(current["eligibleForAnalysis"])
        saved = json.loads((self.output / "ga4-funnel-7d.json").read_text())
        self.assertEqual(saved["response"]["funnelTable"]["metadata"], metadata)
        self.assertEqual(saved["response"]["propertyQuota"]["tokensPerDay"]["remaining"], 999)

    def test_invalid_closed_funnel_order_retains_failed_raw_evidence(self):
        result, _ = self.collect(funnel_response((20, 30, 10)))
        self.assertFalse(result["ok"])
        saved = json.loads((self.output / "ga4-funnel-7d.json").read_text())
        self.assertFalse(saved["ok"])
        self.assertIn("response", saved)
        self.assertIn("non-increasing", saved["error"])
        self.assertIn("ga4-funnel-7d", analytics.FAILED_ARTIFACTS)

    def test_400_and_403_failures_are_not_retried_or_recast_as_zero(self):
        for code in [400, 403]:
            with self.subTest(code=code):
                session = Mock()
                session.request.return_value = SimpleNamespace(status_code=code, json=lambda: {"error": {"message": "provider rejected request"}})
                result = analytics.funnel(session=session, profile=PROFILE)
                self.assertFalse(result["ok"])
                self.assertEqual(session.request.call_count, 2)
                saved = json.loads((self.output / "ga4-funnel-7d.json").read_text())
                self.assertFalse(saved["ok"])
                self.assertIn(f"HTTP {code}", saved["error"])
                self.assertIn("requestedRange", saved)
                self.assertNotIn("completionRate", saved)

    def test_failure_artifact_redacts_configured_secrets(self):
        secret = "test-only-credential-not-real"
        with patch.object(analytics, "KEYS", {"GOOGLE_API_KEY": secret}), patch.object(analytics, "request", side_effect=RuntimeError("HTTP 403 " + secret)):
            analytics.funnel(session=object(), profile=PROFILE)
        self.assertNotIn(secret, (self.output / "ga4-funnel-7d.json").read_text())

    def test_ga4_retains_existing_periods_and_reports_when_funnel_fails(self):
        with patch.object(analytics, "google_session", return_value=object()), patch.object(analytics, "request", return_value={"rows": []}) as request, patch.object(analytics, "funnel", return_value={"ok": False, "status": "failed", "error": "HTTP 403"}) as funnel:
            result = analytics.ga4()
        self.assertEqual(request.call_count, 15)
        self.assertEqual(len(result["completedPeriods"]), 6)
        funnel.assert_called_once()
        for name in ["ga4-periods", "ga4-24h", "ga4-previous-24h", "ga4-events", "ga4-countries", "ga4-funnel"]:
            self.assertTrue((self.output / (name + ".json")).exists(), name)

    def test_gsc_focus_is_two_pages_by_exact_query_page_country_device(self):
        row = {"keys": ["one piece arc tier list", "https://tier-list.org/tier-list/one-piece-arcs", "usa", "MOBILE"], "clicks": 1, "impressions": 10, "ctr": 0.1, "position": 7}
        with patch.object(analytics, "request", return_value={"rows": [row], "responseAggregationType": "byPage", "metadata": {"firstIncompleteDate": "2026-11-05"}}) as request:
            result = analytics.gsc_landing_comparison(session=object())
        self.assertEqual(request.call_count, 4)
        for call in request.call_args_list:
            body = call.kwargs["json"]
            self.assertEqual(body["dimensions"], ["query", "page", "country", "device"])
            filters = body["dimensionFilterGroups"][0]["filters"]
            self.assertEqual(filters[0]["dimension"], "page")
            self.assertEqual(filters[0]["operator"], "equals")
            self.assertIn(filters[0]["expression"], result["pages"])
        saved = json.loads((self.output / "gsc-landing-one-piece-arcs-7d.json").read_text())
        self.assertEqual(saved["rawResponses"][0]["rows"], [row])
        self.assertEqual(saved["rawResponses"][0]["responseAggregationType"], "byPage")
        self.assertEqual(saved["metadata"]["firstIncompleteDate"], "2026-11-05")
        self.assertEqual(result["upliftConclusion"], "not_assessed")

    def test_gsc_no_row_for_a_period_is_not_zero_or_an_increase(self):
        row = {"keys": ["one piece arc tier list", "https://tier-list.org/tier-list/one-piece-arcs", "usa", "MOBILE"], "clicks": 1, "impressions": 10, "ctr": 0.1, "position": 7}
        with patch.object(analytics, "request", side_effect=[{"rows": [row]}, {"rows": []}, {"rows": []}, {"rows": []}]):
            result = analytics.gsc_landing_comparison(session=object())
        observed = result["comparisons"][0]
        self.assertIsNone(observed["previous"])
        self.assertIsNone(observed["ctrDelta"])
        self.assertEqual(observed["status"], "unpaired")
        self.assertEqual(result["status"], "insufficient_data")

    def test_gsc_never_pairs_different_query_country_or_device(self):
        original = {"keys": ["one piece arc tier list 2026", "https://tier-list.org/tier-list/one-piece-arcs", "usa", "MOBILE"], "clicks": 1, "impressions": 10, "ctr": 0.1, "position": 7}
        for dimension, value in [(0, "one piece arc tier list 2025"), (2, "gbr"), (3, "DESKTOP")]:
            with self.subTest(dimension=dimension):
                other = {**original, "keys": original["keys"].copy()}
                other["keys"][dimension] = value
                with patch.object(analytics, "request", side_effect=[{"rows": [original]}, {"rows": [other]}, {"rows": []}, {"rows": []}]):
                    result = analytics.gsc_landing_comparison(session=object())
                self.assertEqual(result["pairedRows"], 0)
                self.assertTrue(all(row["ctrDelta"] is None and row["status"] == "unpaired" for row in result["comparisons"]))

    def test_gsc_zero_impression_pair_has_no_invented_ctr_delta(self):
        original = {"keys": ["one piece arc tier list", "https://tier-list.org/tier-list/one-piece-arcs", "usa", "MOBILE"], "clicks": 1, "impressions": 10, "ctr": 0.1, "position": 7}
        empty = {**original, "clicks": 0, "impressions": 0, "ctr": 0}
        with patch.object(analytics, "request", side_effect=[{"rows": [original]}, {"rows": [empty]}, {"rows": []}, {"rows": []}]):
            result = analytics.gsc_landing_comparison(session=object())
        self.assertIsNone(result["comparisons"][0]["ctrDelta"])

    def test_gsc_provider_failure_keeps_other_periods_and_has_no_comparison_claim(self):
        with patch.object(analytics, "request", side_effect=[RuntimeError("HTTP 403"), {"rows": []}, {"rows": []}, {"rows": []}]):
            result = analytics.gsc_landing_comparison(session=object())
        self.assertFalse(result["ok"])
        self.assertEqual(result["status"], "failed")
        self.assertEqual(result["upliftConclusion"], "not_assessed")
        self.assertTrue((self.output / "gsc-landing-pokemon-survivor-previous-7d.json").exists())


if __name__ == "__main__":
    unittest.main()
