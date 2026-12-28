"""Phase 9 tests: once-per-session counters, custom selects, 100vh login, 3x2 homepage stats, decisions table, scores unchanged."""

from __future__ import annotations

import unittest
from fastapi.testclient import TestClient

import app as app_mod


class TestPhase9SmoothnessAndSpacing(unittest.TestCase):
    def setUp(self) -> None:
        app_mod.rate_limiter.reset()
        self.client = TestClient(app_mod.app)

    def test_counters_animate_once_per_session(self) -> None:
        p6 = self.client.get("/static/phase6_ui.js").text
        self.assertIn("_seenCounters", p6)
        self.assertIn("Math.min(target", p6)

    def test_custom_selects_and_login_100vh_and_3x2_stats(self) -> None:
        css = self.client.get("/static/styles.css").text
        self.assertIn(".live-stats-6", css)
        self.assertIn("repeat(3, minmax(0, 1fr))", css)
        self.assertIn("padding: 8px 36px 8px 12px", css)
        self.assertIn("right 14px center", css)
        self.assertIn(".decisions-table", css)
        self.assertIn(".reason-cap", css)
        self.assertIn("white-space: nowrap !important;", css)
        self.assertIn("#F9F6F2", css)

    def test_decisions_timestamp_format_and_login_labels(self) -> None:
        js = self.client.get("/static/app.js").text
        self.assertIn("fmtDecisionTime", js)
        self.assertIn("fmtMasked", js)
        self.assertIn("form-lbl", js)
        self.assertIn("login-links-row", js)
        self.assertIn("decisions-table", js)
        self.assertIn("isMajorRoute", js)

    def test_all_five_scores_and_logins_unchanged(self) -> None:
        demos = self.client.get("/api/demos").json()["demos"]
        by_name = {d["business_name"]: d["preview"] for d in demos}
        self.assertEqual(by_name["Sri Lakshmi Kirana"]["total_score"], 88)
        self.assertEqual(by_name["Ananya Textiles"]["total_score"], 68)
        self.assertEqual(by_name["City Mobile Accessories"]["total_score"], 64)
        self.assertEqual(by_name["Ravi Traders"]["total_score"], 41)
        self.assertEqual(by_name["QuickDeals Wholesale"]["total_score"], 62)
        self.assertTrue(by_name["QuickDeals Wholesale"]["held"])

        for email in ("owner@demo.easyloan.ai", "manager@demo.easyloan.ai", "admin@demo.easyloan.ai"):
            r = self.client.post("/api/auth/login", json={"identifier": email, "password": "demo1234"})
            self.assertEqual(r.status_code, 200)


if __name__ == "__main__":
    unittest.main()
