"""Phase 10 tests: single identity truth across all 5 demos, instant cache, click integrity, aligned login cards."""

from __future__ import annotations

import unittest
from fastapi.testclient import TestClient

import app as app_mod


CANONICAL_OWNERS = {
    "sri-lakshmi-kirana": ("Sri Lakshmi Kirana", "Lakshmi Narayana Rao", 88),
    "ananya-textiles": ("Ananya Textiles", "Ananya Reddy", 68),
    "city-mobile-accessories": ("City Mobile Accessories", "Imran Shaik", 64),
    "ravi-traders": ("Ravi Traders", "Ravi Kumar", 41),
    "quickdeals-wholesale": ("QuickDeals Wholesale", "Srinivas Prasad", 62),
}


class TestPhase10IdentityAndIntegrity(unittest.TestCase):
    def setUp(self) -> None:
        app_mod.rate_limiter.reset()
        self.client = TestClient(app_mod.app)

    def test_single_identity_source_of_truth_for_all_5_demos(self) -> None:
        demos = {d["id"]: d for d in self.client.get("/api/demos").json()["demos"]}
        avatars_js = self.client.get("/static/avatars.js").text

        for demo_id, (biz_name, owner_name, expected_score) in CANONICAL_OWNERS.items():
            self.assertIn(demo_id, demos)
            self.assertEqual(demos[demo_id]["business_name"], biz_name)
            self.assertEqual(demos[demo_id]["owner_name"], owner_name)
            self.assertEqual(demos[demo_id]["preview"]["total_score"], expected_score)

            oa = self.client.get(f"/api/owner/analytics?demo_id={demo_id}").json()
            self.assertEqual(oa["business_name"], biz_name)
            self.assertEqual(oa["owner_name"], owner_name)
            self.assertEqual(oa["kpis"]["total_score"], expected_score)
            self.assertIn(owner_name, avatars_js)

    def test_click_integrity_cache_and_idempotency_wired(self) -> None:
        js = self.client.get("/static/app.js").text
        self.assertIn("resolveActiveApplicantIdentity", js)
        self.assertIn("ownerScoreCache", js)
        self.assertIn("ownerAnalyticsCache", js)
        self.assertIn("prefetchAllDemos", js)
        self.assertIn("lastNavTs", js)
        self.assertIn("lastToastMsg", js)
        self.assertIn("Idempotency-Key", js)
        self.assertIn("no-replay", js)

    def test_login_floating_cards_strictly_aligned_and_scrollbar_stable(self) -> None:
        css = self.client.get("/static/styles.css").text
        self.assertIn("scrollbar-gutter: stable;", css)
        self.assertIn("grid-template-columns: 40px minmax(0, 1fr);", css)
        self.assertIn("transform: none !important;", css)
        self.assertIn(".lf-icon-col", css)

    def test_seeded_logins_and_hold_flag_unchanged(self) -> None:
        qd = self.client.get("/api/owner/analytics?demo_id=quickdeals-wholesale").json()
        self.assertTrue(qd["kpis"]["held"])
        self.assertEqual(qd["kpis"]["total_score"], 62)

        for email in ("owner@demo.easyloan.ai", "manager@demo.easyloan.ai", "admin@demo.easyloan.ai"):
            r = self.client.post("/api/auth/login", json={"identifier": email, "password": "demo1234"})
            self.assertEqual(r.status_code, 200)


if __name__ == "__main__":
    unittest.main()
