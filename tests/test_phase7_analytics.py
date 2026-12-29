"""Phase 7 tests: Owner Analytics isolation, Manager Analytics v7, 12K queue filters & aggregate accuracy."""

from __future__ import annotations

import time
import unittest
from fastapi.testclient import TestClient

import app as app_mod


class TestPhase7Analytics(unittest.TestCase):
    def setUp(self) -> None:
        app_mod.rate_limiter.reset()
        self.client = TestClient(app_mod.app)

    def test_owner_analytics_demo_and_real_owner_isolation(self) -> None:
        # 1. Seeded demo owner sees Sri Lakshmi Kirana score 88
        r_demo = self.client.get("/api/owner/analytics")
        self.assertEqual(r_demo.status_code, 200)
        d = r_demo.json()
        self.assertEqual(d["business_name"], "Sri Lakshmi Kirana")
        self.assertEqual(d["kpis"]["total_score"], 88)
        self.assertEqual(d["kpis"]["safe_loan_amount"], 1_490_000)
        self.assertEqual(d["kpis"]["tenure_months"], 36)
        self.assertEqual(sum(x["score"] for x in d["factor_donut"]), 88)
        self.assertEqual(len(d["monthly_cashflow"]), 6)
        self.assertEqual(len(d["radar_mine"]), 5)
        self.assertEqual(len(d["radar_peer"]), 5)
        self.assertEqual(len(d["journey_timeline"]), 5)

        # 2. QuickDeals Wholesale HOLD analytics shows next action RESOLVE_HOLD
        r_hold = self.client.get("/api/owner/analytics?demo_id=quickdeals-wholesale")
        self.assertEqual(r_hold.status_code, 200)
        dh = r_hold.json()
        self.assertEqual(dh["kpis"]["total_score"], 62)
        self.assertTrue(dh["kpis"]["held"])
        self.assertEqual(dh["next_action"]["code"], "RESOLVE_HOLD")

        # 3. Real signed-in owner with no submissions gets honest empty state & CANNOT access manager analytics/queue
        reg = self.client.post(
            "/api/auth/signup/owner",
            json={
                "full_name": "P7 Isolated Owner",
                "mobile": "9111222333",
                "email": "p7.isolated@msme.in",
                "password": "password123",
                "business_name": "Isolated Sweets",
                "business_type": "retail",
                "consent": True,
            },
        ).json()
        hdr_owner = {"Authorization": f"Bearer {reg['token']}"}

        r_empty = self.client.get("/api/owner/analytics", headers=hdr_owner)
        self.assertEqual(r_empty.status_code, 200)
        self.assertTrue(r_empty.json().get("empty"))

        self.assertEqual(self.client.get("/api/manager/analytics", headers=hdr_owner).status_code, 403)
        self.assertEqual(self.client.get("/api/manager/queue", headers=hdr_owner).status_code, 403)

    def test_manager_analytics_v7_and_aggregate_accuracy(self) -> None:
        mgr = self.client.post(
            "/api/auth/login",
            json={"identifier": "manager@demo.easyloan.ai", "password": "demo1234"},
        ).json()
        hdr_mgr = {"Authorization": f"Bearer {mgr['token']}"}

        t0 = time.perf_counter()
        r = self.client.get("/api/manager/analytics?period=ytd", headers=hdr_mgr)
        ms = (time.perf_counter() - t0) * 1000.0
        self.assertEqual(r.status_code, 200)
        self.assertLess(ms, 2000.0)

        d = r.json()
        self.assertEqual(len(d["monthly_series"]), 12)
        self.assertEqual(len(d["radar_profile"]), 5)
        self.assertGreaterEqual(len(d["approval_by_type"]), 4)
        self.assertIsNotNone(d["priority_application"])
        # Aggregate parity: status breakdown sums EXACTLY to total_applications
        self.assertEqual(sum(d["status_breakdown"].values()), d["kpis"]["total_applications"])

    def test_manager_queue_filters_and_12k_pagination(self) -> None:
        mgr = self.client.post(
            "/api/auth/login",
            json={"identifier": "manager@demo.easyloan.ai", "password": "demo1234"},
        ).json()
        hdr_mgr = {"Authorization": f"Bearer {mgr['token']}"}

        p1 = self.client.get("/api/manager/queue?limit=25", headers=hdr_mgr).json()
        self.assertEqual(p1["count"], 25)
        self.assertGreaterEqual(p1["total"], 12_012)
        self.assertEqual(p1["next_cursor"], "25")

        # Mismatch only filter (>25%)
        mm = self.client.get("/api/manager/queue?mismatch_only=true&limit=25", headers=hdr_mgr).json()
        self.assertGreaterEqual(mm["total"], 1000)
        self.assertTrue(all(float(a["mismatch_pct"]) > 25.0 for a in mm["applications"]))

        # Score band filter (75-100)
        hi = self.client.get("/api/manager/queue?score_band=75-100&limit=25", headers=hdr_mgr).json()
        self.assertGreater(hi["total"], 3000)
        self.assertTrue(all(int(a["score"]) >= 75 for a in hi["applications"]))

        # Combined status + language filter
        te_hold = self.client.get("/api/manager/queue?status=HOLD&lang=te&limit=25", headers=hdr_mgr).json()
        self.assertGreater(te_hold["total"], 50)
        self.assertTrue(all(a["status"] == "HOLD" and a["language"] == "te" for a in te_hold["applications"]))

    def test_all_five_hero_scores_unchanged(self) -> None:
        demos = self.client.get("/api/demos").json()["demos"]
        by_name = {d["business_name"]: d["preview"] for d in demos}
        self.assertEqual(by_name["Sri Lakshmi Kirana"]["total_score"], 88)
        self.assertEqual(by_name["Ananya Textiles"]["total_score"], 68)
        self.assertEqual(by_name["City Mobile Accessories"]["total_score"], 64)
        self.assertEqual(by_name["Ravi Traders"]["total_score"], 41)
        self.assertEqual(by_name["QuickDeals Wholesale"]["total_score"], 62)
        self.assertTrue(by_name["QuickDeals Wholesale"]["held"])

    def test_phase7_ui_assets_loaded(self) -> None:
        html = self.client.get("/").text
        self.assertIn("phase7_ui.js", html)
        p7 = self.client.get("/static/phase7_ui.js").text
        self.assertIn("emiGaugeHTML", p7)
        self.assertIn("whatIfCardHTML", p7)
        self.assertIn("dualRadarHTML", p7)
        self.assertIn("businessTypeBarsHTML", p7)
        css = self.client.get("/static/styles.css").text
        self.assertIn(".p7-slider", css)
        self.assertIn(".emi-gauge-box", css)


if __name__ == "__main__":
    unittest.main()
