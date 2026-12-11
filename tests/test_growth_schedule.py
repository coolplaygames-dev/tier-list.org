"""Behavior checks for the local three-times-daily growth job; no external writes."""
import importlib.util
import json
import os
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest.mock import patch
from types import SimpleNamespace


ROOT = Path(__file__).resolve().parents[1]


def load_script(name):
    spec = importlib.util.spec_from_file_location(name, ROOT / "scripts/growth" / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


schedule = load_script("schedule")
refresh = load_script("refresh")
analytics = load_script("analytics")


class ScheduleTests(unittest.TestCase):
    def test_preserves_unrelated_cron_and_installs_three_shanghai_times(self):
        existing = "MAILTO=owner@example.invalid\n# other job\n0 * * * * /bin/true\n"
        result = schedule.render_crontab(existing, Path("/project/with space"), "/usr/bin/python3", "/usr/local/bin/node")
        self.assertTrue(result.startswith(existing))
        self.assertIn("30 6,14,22 * * *", result)
        self.assertIn("'/project/with space/scripts/growth/refresh.py'", result)
        self.assertNotIn("CRON_TZ=", result)

    def test_installation_is_idempotent(self):
        first = schedule.render_crontab("# existing\n", ROOT, sys.executable, "/usr/local/bin/node")
        self.assertEqual(first, schedule.render_crontab(first, ROOT, sys.executable, "/usr/local/bin/node"))
        self.assertEqual(first.count(schedule.BEGIN), 1)

    def test_replaces_only_owned_block(self):
        existing = f"# before\n{schedule.BEGIN}\nold\n{schedule.END}\n# after\n"
        result = schedule.render_crontab(existing, ROOT, sys.executable, "/usr/local/bin/node")
        self.assertTrue(result.startswith("# before\n"))
        self.assertTrue(result.endswith("# after\n"))
        self.assertNotIn("\nold\n", result)

    def test_malformed_or_duplicate_markers_fail_without_install(self):
        for existing in [schedule.BEGIN, schedule.END, f"{schedule.END}\n{schedule.BEGIN}\n", f"{schedule.BEGIN}\n{schedule.BEGIN}\n{schedule.END}\n"]:
            with self.subTest(existing=existing), self.assertRaises(ValueError):
                schedule.render_crontab(existing, ROOT, sys.executable, "/usr/local/bin/node")

    def test_cron_metacharacter_percent_is_escaped(self):
        result = schedule.render_crontab("", Path("/projects/100% tools"), sys.executable, "/usr/bin/node")
        self.assertIn("100\\% tools", result)

    def test_wrong_host_timezone_is_not_silently_accepted(self):
        schedule.require_shanghai_clock(datetime(2026, 10, 28, tzinfo=timezone(timedelta(hours=8))))
        with self.assertRaisesRegex(ValueError, "Asia/Shanghai"):
            schedule.require_shanghai_clock(datetime(2026, 10, 28, tzinfo=timezone.utc))

    def test_install_refuses_while_growth_writes_are_frozen(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(schedule, "read_crontab") as read, patch.object(schedule.subprocess, "run") as install:
            with self.assertRaisesRegex(RuntimeError, "frozen since 2026-11-26"):
                schedule.install_schedule(ROOT, sys.executable, "/usr/bin/node", Path(folder))
            read.assert_not_called()
            install.assert_not_called()

    def test_concurrent_crontab_change_refuses_overwrite(self):
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"TIERLIST_GROWTH_PUBLISH": "1"}):
            with patch.object(schedule, "read_crontab", side_effect=["# original\n", "# another owner changed it\n"]):
                with patch.object(schedule.subprocess, "run") as install:
                    with self.assertRaisesRegex(RuntimeError, "changed"):
                        schedule.install_schedule(ROOT, sys.executable, "/usr/bin/node", Path(folder))
                    install.assert_not_called()

    def test_backup_is_private_and_exact_before_install(self):
        original = "# another owner\n5 * * * * /bin/true\n"
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"TIERLIST_GROWTH_PUBLISH": "1"}):
            planned = schedule.render_crontab(original, ROOT, sys.executable, "/usr/bin/node")
            with patch.object(schedule, "read_crontab", side_effect=[original, original, planned]):
                with patch.object(schedule.subprocess, "run", return_value=subprocess.CompletedProcess([], 0)) as install:
                    result = schedule.install_schedule(ROOT, sys.executable, "/usr/bin/node", Path(folder))
            backup = Path(result["backup"])
            self.assertEqual(backup.read_text(), original)
            self.assertEqual(backup.stat().st_mode & 0o777, 0o600)
            self.assertEqual(install.call_args.args[0], ["crontab", "-"])
            self.assertIn("# another owner", install.call_args.kwargs["input"])

    def test_unchanged_crontab_is_not_written_or_backed_up(self):
        planned = schedule.render_crontab("# existing\n", ROOT, sys.executable, "/usr/bin/node")
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"TIERLIST_GROWTH_PUBLISH": "1"}), patch.object(schedule, "read_crontab", return_value=planned), patch.object(schedule.subprocess, "run") as install:
            result = schedule.install_schedule(ROOT, sys.executable, "/usr/bin/node", Path(folder))
            self.assertEqual(result["status"], "unchanged")
            self.assertEqual(list(Path(folder).iterdir()), [])
            install.assert_not_called()


class RefreshTests(unittest.TestCase):
    def test_credentials_are_allowlisted(self):
        result = refresh.select_configuration({"GSC_SERVICE_ACCOUNT_FILE": "/private/sa.json", "TASK_FEISHU_TOKEN": "test-secret", "DECISION_FEISHU_WEBHOOK_URL": "other-purpose", "STRIPE_SECRET_KEY": "not-allowed"})
        self.assertEqual(set(result), {"GSC_SERVICE_ACCOUNT_FILE", "TASK_FEISHU_TOKEN"})

    def test_notification_requires_the_task_bot_https_endpoint(self):
        refresh.validate_webhook("https://open.feishu.cn/open-apis/bot/v2/hook/example")
        for url in ["http://open.feishu.cn/open-apis/bot/v2/hook/example", "https://attacker.invalid/hook", "https://open.feishu.cn/other", "https://user:pass@open.feishu.cn/open-apis/bot/v2/hook/example"]:
            with self.subTest(url=url), self.assertRaises(ValueError):
                refresh.validate_webhook(url)

    def test_missing_configuration_fails_before_subprocess(self):
        with self.assertRaisesRegex(ValueError, "GSC_SERVICE_ACCOUNT_FILE"):
            refresh.validate_configuration({}, dry_run=True)

    def test_same_lock_cannot_run_twice(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / ".refresh.lock"
            with refresh.acquire_lock(path):
                with self.assertRaises(refresh.AlreadyRunning):
                    with refresh.acquire_lock(path):
                        self.fail("concurrent runner acquired the same lock")
            with refresh.acquire_lock(path):
                pass

    def test_stage_failure_is_preserved_and_next_stage_runs(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder)
            failed = refresh.run_stage("bad", [sys.executable, "-c", "raise SystemExit(7)"], path, dict(os.environ), 5, [])
            succeeded = refresh.run_stage("good", [sys.executable, "-c", "print('next stage ran')"], path, dict(os.environ), 5, [])
            self.assertEqual(failed["exitCode"], 7)
            self.assertEqual(failed["status"], "failed")
            self.assertEqual(succeeded["status"], "ok")
            self.assertTrue((path / "bad.json").is_file())

    def test_stage_timeout_is_bounded_and_recorded(self):
        with tempfile.TemporaryDirectory() as folder:
            result = refresh.run_stage("slow", [sys.executable, "-c", "import time; time.sleep(10)"], Path(folder), dict(os.environ), 0.05, [])
            self.assertEqual(result["status"], "timeout")
            self.assertTrue(result["timedOut"])
            self.assertNotEqual(result["exitCode"], 0)

    def test_secrets_are_redacted_before_artifact_output(self):
        with tempfile.TemporaryDirectory() as folder:
            secret = "test-only-secret-value"
            command = [sys.executable, "-c", "import os; print(os.environ['TEST_SECRET'])"]
            result = refresh.run_stage("redact", command, Path(folder), {**os.environ, "TEST_SECRET": secret}, 5, [secret])
            self.assertNotIn(secret, json.dumps(result))
            self.assertNotIn(secret, (Path(folder) / "redact.json").read_text())

    def test_job_orders_trends_before_readonly_sources(self):
        stages = refresh.build_stages(ROOT, Path("/runs/one"), Path("/cache/inspection.json"), sys.executable, "/usr/bin/node", dry_run=True)
        self.assertEqual(stages[0]["name"], "trends")
        self.assertIn("--dry-run", stages[0]["command"])
        self.assertEqual(stages[1]["name"], "pages")
        self.assertIn("--dry-run", stages[1]["command"])
        # Room for the Wikipedia scan plus the bounded Fandom fallback.
        self.assertEqual(stages[1]["timeout"], 420)
        self.assertEqual([stage["name"] for stage in stages[2:]], ["identity", "gsc", "ga4", "plausible", "d1", "worker", "inspect"])
        live = refresh.build_stages(ROOT, Path("/runs/one"), Path("/cache/inspection.json"), sys.executable, "/usr/bin/node", dry_run=False)
        self.assertIn("--dry-run", live[0]["command"])
        self.assertIn("--dry-run", live[1]["command"])
        self.assertNotIn("--publish-cited", live[1]["command"])
        with patch.dict(os.environ, {"TIERLIST_GROWTH_PUBLISH": "1"}):
            publishing = refresh.build_stages(ROOT, Path("/runs/one"), Path("/cache/inspection.json"), sys.executable, "/usr/bin/node", dry_run=False)
        self.assertNotIn("--dry-run", publishing[0]["command"])
        self.assertIn("--publish-cited", publishing[1]["command"])

    def test_scheduled_refresh_skips_before_any_collection(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(refresh, "execute_refresh") as execute:
            code = refresh.main(["--scheduled", "--local-credentials", "--output-dir", folder, "--node", sys.executable])
            execute.assert_not_called()
            self.assertEqual(code, 0)
            summaries = list(Path(folder).glob("runs/*/summary.json"))
            self.assertEqual(len(summaries), 1)
            self.assertEqual(json.loads(summaries[0].read_text())["status"], "skipped")

    def test_failed_analytics_artifact_is_not_a_success(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder)
            (path / "ga4-pages.json").write_text('{"ok": false, "error": "quota exceeded"}')
            failures = refresh.artifact_failures(path)
            self.assertEqual(failures[0]["artifact"], "ga4-pages.json")

    def test_known_unsupported_hourly_report_is_a_limitation(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder)
            (path / "plausible-hours.json").write_text('{"ok": false, "unsupported": true}')
            self.assertEqual(refresh.artifact_failures(path), [])

    def test_task_bot_is_not_exposed_to_analytics_subprocesses(self):
        environment = refresh.stage_environment({"TASK_FEISHU_TOKEN": "task-secret", "TASK_FEISHU_WEBHOOK_URL": "task-url", "CLOUDFLARE_API_TOKEN": "read-only-secret"}, "d1")
        self.assertNotIn("TASK_FEISHU_TOKEN", environment)
        self.assertNotIn("TASK_FEISHU_WEBHOOK_URL", environment)
        self.assertEqual(environment["CLOUDFLARE_API_TOKEN"], "read-only-secret")

    def test_pages_subprocess_receives_only_the_model_and_database(self):
        environment = refresh.stage_environment({
            "DEEPSEEK_API_KEY": "model-key",
            "CLOUDFLARE_API_TOKEN": "db-secret",
            "CLOUDFLARE_ACCOUNT_ID": "account",
            "INGEST_TOKEN": "ingest-only",
            "TASK_FEISHU_TOKEN": "task-secret",
        }, "pages")
        self.assertEqual(environment["DEEPSEEK_API_KEY"], "model-key")
        self.assertEqual(environment["CLOUDFLARE_API_TOKEN"], "db-secret")
        self.assertNotIn("INGEST_TOKEN", environment)
        self.assertNotIn("TASK_FEISHU_TOKEN", environment)

    def test_trends_subprocess_does_not_receive_analytics_keys(self):
        environment = refresh.stage_environment({"INGEST_TOKEN": "ingest-only", "WEBCAFE_TOKEN": "optional-trends-key", "CLOUDFLARE_API_TOKEN": "db-secret", "GOOGLE_SA_KEY_FILE": "/private/sa.json"}, "trends")
        self.assertEqual(environment["INGEST_TOKEN"], "ingest-only")
        self.assertEqual(environment["WEBCAFE_TOKEN"], "optional-trends-key")
        self.assertNotIn("CLOUDFLARE_API_TOKEN", environment)
        self.assertNotIn("GOOGLE_SA_KEY_FILE", environment)

    def test_optional_trends_fallback_key_is_not_required(self):
        with tempfile.TemporaryDirectory() as folder:
            credential_file = Path(folder) / "service-account.json"
            credential_file.write_text("{}")
            configured = {
                "GSC_SERVICE_ACCOUNT_FILE": str(credential_file), "GOOGLE_SA_KEY_FILE": str(credential_file),
                "CLOUDFLARE_ACCOUNT_ID": "account", "CLOUDFLARE_API_TOKEN": "db-key", "CLOUDFLARE_WORKER_API_TOKEN": "worker-key",
                "PLAUSIBLE_URL": "https://example.invalid", "PLAUSIBLE_API_KEY": "plausible-key",
            }
            refresh.validate_configuration(configured, dry_run=True)
            self.assertNotIn("WEBCAFE_TOKEN", refresh.stage_environment(configured, "trends"))
            self.assertEqual(refresh.select_configuration({"WEBCAFE_TOKEN": "optional-trends-key"}), {"WEBCAFE_TOKEN": "optional-trends-key"})

    def test_task_notification_uses_signature_and_provider_acknowledgement(self):
        configured = {"TASK_FEISHU_WEBHOOK_URL": "https://open.feishu.cn/open-apis/bot/v2/hook/example", "TASK_FEISHU_TOKEN": "test-only-signing-key"}
        reply = SimpleNamespace(ok=True, status_code=200, json=lambda: {"code": 0})
        with patch.object(refresh, "notification_text", return_value="Safe aggregate summary"), patch("requests.post", return_value=reply) as send:
            result = refresh.send_task_notification(configured, {})
        self.assertEqual(result["status"], "sent")
        payload = send.call_args.kwargs["json"]
        self.assertIn("sign", payload)
        self.assertEqual(payload["content"]["text"], "Safe aggregate summary")
        self.assertEqual(send.call_args.kwargs["timeout"], (5, 15))
        self.assertNotIn(configured["TASK_FEISHU_TOKEN"], json.dumps(payload))

    def test_ambiguous_task_notification_timeout_is_not_retried(self):
        import requests
        configured = {"TASK_FEISHU_WEBHOOK_URL": "https://open.feishu.cn/open-apis/bot/v2/hook/example", "TASK_FEISHU_TOKEN": "test-only-signing-key"}
        with patch.object(refresh, "notification_text", return_value="summary"), patch("requests.post", side_effect=requests.Timeout()) as send:
            result = refresh.send_task_notification(configured, {})
        self.assertEqual(result["status"], "failed")
        self.assertEqual(send.call_count, 1)
        self.assertIn("not retried", result["delivery"])

    def summary(self, pages, gsc_rows=None):
        return {
            "status": "ok", "finishedAt": "2026-11-05T00:00:00+00:00",
            "stages": [{"name": "trends", "status": "ok", "exitCode": 0, "timedOut": False}], "sourceFailures": [],
            "trends": {"status": "ok", "successful": 9, "windows": []},
            "trendsTotals": {"inserted": 3, "updated": 254, "skipped": 59, "failedWindows": 0},
            "trendsNew": {"available": True, "terms": [{"term": "tier list pokebonk", "score": 88}, {"term": "tier list battle cat", "score": 71}, {"term": "tier list kof legend", "score": 44}]},
            "pages": pages,
            "gsc24h": {"available": True, "rows": gsc_rows if gsc_rows is not None else [{"clicks": 197, "impressions": 3482, "ctr": 0.0566, "position": 9.25}], "topPages": [{"keys": ["https://tier-list.org/tier-list/pokebonk"], "clicks": 34, "impressions": 363, "position": 6.76}], "topQueries": [{"keys": ["pokebonk tier list"], "clicks": 17, "impressions": 190, "position": 7.2}]},
            "ga4_24h": {"sessions": 221},
            "inspection": {"ok": True, "inspectedCount": 295, "reusedToday": 295},
        }

    def test_notification_names_the_published_pages_and_the_rankings(self):
        text = refresh.notification_text(self.summary({"available": True, "candidates": 1, "published": [{"term": "tier list pokebonk", "slug": "pokebonk", "count": 12}], "skipped": []}))
        self.assertIn("新增页面：1 篇 → pokebonk（12 项）", text)
        self.assertIn("新增 3（tier list pokebonk、tier list battle cat、tier list kof legend）/ 更新 254 / 跳过 59", text)
        self.assertIn("平均排名 9.2", text)
        self.assertIn("/tier-list/pokebonk 点击 34 排名 6.8", text)
        self.assertIn("pokebonk tier list 点击 17 排名 7.2", text)

    def test_notification_says_when_the_new_term_detail_is_unavailable(self):
        summary = self.summary({"available": True, "candidates": 0, "published": [], "skipped": []})
        summary["trendsNew"] = {"available": False, "terms": []}
        self.assertIn("新增 3（明细暂不可用）", refresh.notification_text(summary))

    def test_notification_reports_zero_pages_with_the_skip_reasons(self):
        text = refresh.notification_text(self.summary({"available": True, "candidates": 2, "published": [], "skipped": [{"term": "tier list battle cat", "reason": "model-JSONDecodeError"}]}))
        self.assertIn("新增页面：0 篇（候选 2，全部跳过：tier list battle cat→model-JSONDecodeError）", text)

    def test_notification_says_status_is_not_proof_of_growth(self):
        text = refresh.notification_text(self.summary({"available": False, "candidates": None, "published": [], "skipped": []}))
        self.assertIn("本轮页面阶段无数据", text)
        self.assertIn("状态 ok 只代表各阶段跑完", text)

    def test_pipeline_finishes_with_failure_evidence_and_dry_run_never_notifies(self):
        with tempfile.TemporaryDirectory() as folder:
            destination = Path(folder)
            stages = [
                {"name": "trends", "command": [sys.executable, "-c", "raise SystemExit(9)"], "timeout": 5},
                {"name": "identity", "command": [sys.executable, "-c", "print('independent evidence collected')"], "timeout": 5},
            ]
            args = SimpleNamespace(local_credentials=False, dry_run=True, output_dir=destination, node=sys.executable)
            with patch.object(refresh, "load_configuration", return_value={}), patch.object(refresh, "validate_configuration"), patch.object(refresh, "build_stages", return_value=stages), patch.object(refresh, "send_task_notification") as notify:
                exit_code = refresh.execute_refresh(args, destination / "run")
            summary = json.loads((destination / "run/summary.json").read_text())
            self.assertEqual(exit_code, 1)
            self.assertEqual([row["status"] for row in summary["stages"]], ["failed", "ok"])
            self.assertEqual(summary["status"], "degraded")
            self.assertEqual(json.loads((destination / "run/notification.json").read_text())["status"], "not_sent")
            notify.assert_not_called()


class AnalyticsTests(unittest.TestCase):
    def test_database_windows_keep_rolling_and_closed_days_distinct(self):
        connection = sqlite3.connect(":memory:")
        for table in ["users", "tier_lists", "votes", "orders", "quote_requests"]:
            connection.execute(f"CREATE TABLE {table}(created_at TEXT)")
        connection.execute("CREATE TABLE events(created_at TEXT, name TEXT)")
        now = datetime(2026, 10, 28, 16, 0, tzinfo=timezone.utc)
        connection.executemany("INSERT INTO users VALUES (?)", [("2026-10-28T15:00:00Z",), ("2026-10-27 23:00:00",), ("2026-10-25T23:00:00Z",)])
        def query(_session, _method, _endpoint, json):
            cursor = connection.execute(json["sql"], json["params"])
            return {"success": True, "result": [{"results": [dict(zip([column[0] for column in cursor.description], row)) for row in cursor.fetchall()]}]}
        with patch.object(analytics, "NOW", now), patch.object(analytics, "request", side_effect=query), patch.object(analytics, "save"):
            report = analytics.d1_periods(None, "https://example.invalid")
        rows = {row["period"]: row["n"] for row in report["results"][0]["results"] if row["asset"] == "users"}
        self.assertEqual(rows["24h"], 2)
        self.assertEqual(rows["1d"], 1)
        self.assertEqual(rows["3d"], 2)
        self.assertEqual(rows["7d"], 2)
        connection.close()

    def test_hourly_search_totals_weight_ctr_and_position(self):
        result = analytics.aggregate_search_rows([
            {"keys": ["hour1", "/page"], "clicks": 1, "impressions": 2, "position": 2},
            {"keys": ["hour2", "/page"], "clicks": 1, "impressions": 8, "position": 12},
        ], ["hour", "page"])["rows"][0]
        self.assertEqual(result["clicks"], 2)
        self.assertEqual(result["ctr"], 0.2)
        self.assertEqual(result["position"], 10)

    def test_same_utc_day_inspection_reuses_successful_snapshot(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "cache.json"
            url = "https://tier-list.org/example"
            path.write_text(json.dumps({"results": [{"url": url, "ok": True, "inspectedAt": analytics.NOW.isoformat(), "indexStatusResult": {"coverageState": "Submitted and indexed"}}]}))
            with patch.object(analytics, "INSPECTION_CACHE", path), patch.object(analytics, "sitemap_urls", return_value=[url]), patch.object(analytics, "google_session"), patch.object(analytics, "request") as request:
                result = analytics.inspect()
                self.assertEqual(result["reusedToday"], 1)
                request.assert_not_called()

    def test_incomplete_inspection_is_not_reported_as_complete(self):
        with tempfile.TemporaryDirectory() as folder:
            with patch.object(analytics, "INSPECTION_CACHE", Path(folder) / "cache.json"), patch.object(analytics, "OUT", Path(folder)), patch.object(analytics, "sitemap_urls", return_value=["https://tier-list.org/a", "https://tier-list.org/b"]), patch.object(analytics, "google_session"), patch.object(analytics, "request", side_effect=RuntimeError("HTTP 429 quota")):
                result = analytics.inspect()
                self.assertFalse(result["ok"])
                self.assertTrue(result["partial"])
                self.assertTrue(result["quotaLimited"])

    def test_quota_exhaustion_is_not_retried_later_the_same_day(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "cache.json"
            path.write_text(json.dumps({"collectedAt": analytics.NOW.isoformat(), "quotaLimited": True, "results": []}))
            with patch.object(analytics, "INSPECTION_CACHE", path), patch.object(analytics, "sitemap_urls", return_value=["https://tier-list.org/a"]), patch.object(analytics, "google_session"), patch.object(analytics, "request") as request:
                result = analytics.inspect()
                self.assertFalse(result["ok"])
                self.assertTrue(result["quotaLimited"])
                request.assert_not_called()


if __name__ == "__main__":
    unittest.main()
