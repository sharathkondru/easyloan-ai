"""Phase 6 tests: 10K scale dataset, aggregate accuracy, cursor pagination, search, security & production finish."""

from __future__ import annotations

import time
import unittest
from fastapi.testclient import TestClient

import app as app_mod
from scale_dataset import (
    SCALE_ADMIN_COUNT,
    SCALE_APPLICATION_COUNT,
    SCALE_MANAGER_COUNT,
    SCALE_OWNER_COUNT,
    SCALE_TOTAL_USERS,
    build_scale_dataset,
)


class TestPhase6ScaleAndProduction(unittest.TestCase):
    def setUp(self) -> None:
        app_mod.rate_limiter.reset()
        self.client = TestClient(app_mod.app)
        adm = self.client.post(
            "/api/auth/login",
            json={"identifier": "admin@demo.easyloan.ai", "password": "demo1234"},
        ).json()
        self.hdr_admin = {"Authorization": f"Bearer {adm['token']}"}

    def test_10k_user_and_12k_application_exact_counts(self) -> None:
        ds = build_scale_dataset()
        self.assertEqual(len(ds["owners"]), SCALE_OWNER_COUNT)
        self.assertEqual(len(ds["managers"]), SCALE_MANAGER_COUNT)
        self.assertEqual(len(ds["admins"]), SCALE_ADMIN_COUNT)
        self.assertEqual(
            len(ds["owners"]) + len(ds["managers"]) + len(ds["admins"]),
            SCALE_TOTAL_USERS,
        )
        self.assertEqual(len(ds["applications"]), SCALE_APPLICATION_COUNT)
        self.assertEqual(ds["aggregates"]["active_banks_count"], 25)
        self.assertEqual(len(ds["aggregates"]["language_counts"]), 13)

    def test_precomputed_aggregates_match_raw_counts_exactly(self) -> None:
        ds = build_scale_dataset()
        agg = ds["aggregates"]
        apps = ds["applications"]

        # Exact parity: status_breakdown sum == 12,000
        self.assertEqual(sum(agg["status_breakdown"].values()), SCALE_APPLICATION_COUNT)
        self.assertEqual(sum(agg["score_distribution"].values()), SCALE_APPLICATION_COUNT)
        self.assertEqual(sum(agg["portfolio_risk_mix"].values()), SCALE_APPLICATION_COUNT)
        self.assertEqual(sum(agg["language_counts"].values()), SCALE_APPLICATION_COUNT)

        # Exact parity: average score matches raw mean
        raw_mean = round(sum(a["score"] for a in apps) / len(apps), 1)
        self.assertEqual(agg["avg_score"], raw_mean)

        # Exact parity: total recommended value matches raw sum
        raw_rec_sum = sum(a["amount"] for a in apps)
        self.assertEqual(agg["total_recommended_value"], raw_rec_sum)

        # Exact parity: HELD count matches raw status == HOLD
        raw_held = sum(1 for a in apps if a["status"] == "HOLD")
        self.assertEqual(agg["status_breakdown"]["HOLD"], raw_held)

    def test_admin_overview_10k_kpis_fast_under_2s(self) -> None:
        t0 = time.perf_counter()
        resp = self.client.get("/api/admin/overview?period=ytd", headers=self.hdr_admin)
        elapsed_ms = (time.perf_counter() - t0) * 1000.0
        self.assertEqual(resp.status_code, 200)
        self.assertLess(elapsed_ms, 2000.0, f"Overview took {elapsed_ms:.1f}ms, expected <2000ms")

        data = resp.json()
        self.assertGreaterEqual(data["kpis"]["total_users"], 10_000)
        self.assertGreaterEqual(data["kpis"]["total_applications"], 12_000)
        self.assertGreaterEqual(data["kpis"]["active_banks_count"], 25)
        self.assertEqual(data["kpis"]["languages_used_count"], 13)
        self.assertEqual(len(data["monthly_stacked"]), 12)
        self.assertEqual(len(data["radar_profile"]), 5)
        self.assertGreaterEqual(len(data["top_states"]), 5)

    def test_server_side_cursor_pagination_at_10k_scale(self) -> None:
        # Page 1 of 12,000+ applications (25/page)
        p1 = self.client.get("/api/admin/applications?limit=25", headers=self.hdr_admin).json()
        self.assertEqual(p1["count"], 25)
        self.assertGreaterEqual(p1["total"], 12_012)
        self.assertEqual(p1["page"], 1)
        self.assertIsNone(p1["prev_cursor"])
        self.assertEqual(p1["next_cursor"], "25")

        # Page 2 via cursor
        p2 = self.client.get(
            f"/api/admin/applications?limit=25&cursor={p1['next_cursor']}",
            headers=self.hdr_admin,
        ).json()
        self.assertEqual(p2["count"], 25)
        self.assertEqual(p2["page"], 2)
        self.assertEqual(p2["prev_cursor"], "0")
        p1_ids = {r["id"] for r in p1["applications"]}
        p2_ids = {r["id"] for r in p2["applications"]}
        self.assertEqual(len(p1_ids.intersection(p2_ids)), 0)

        # Server-side status & language filtering
        held_page = self.client.get(
            "/api/admin/applications?status=HOLD&limit=25", headers=self.hdr_admin
        ).json()
        self.assertGreaterEqual(held_page["total"], 1000)
        self.assertTrue(all(r["status"] == "HOLD" for r in held_page["applications"]))

        te_page = self.client.get(
            "/api/admin/applications?lang=te&limit=25", headers=self.hdr_admin
        ).json()
        self.assertGreater(te_page["total"], 1000)
        self.assertTrue(all(r["language"] == "te" for r in te_page["applications"]))

        # Owners pagination (8,500+)
        own_p1 = self.client.get("/api/admin/owners?limit=25", headers=self.hdr_admin).json()
        self.assertEqual(own_p1["count"], 25)
        self.assertGreaterEqual(own_p1["total"], 8_500)

        # Managers pagination (1,400+ across 25 banks)
        mgr_p1 = self.client.get("/api/admin/managers?limit=25", headers=self.hdr_admin).json()
        self.assertEqual(mgr_p1["count"], 25)
        self.assertGreaterEqual(mgr_p1["total"], 1_400)

        # Inspecting a 12K scale application returns deterministic detail + ADMIN_VIEWED audit
        sc_det = self.client.get("/api/admin/applications/sc-app-00001", headers=self.hdr_admin)
        self.assertEqual(sc_det.status_code, 200)
        self.assertEqual(sc_det.json()["admin_view_audit"]["decision"], "ADMIN_VIEWED")

    def test_global_cmdk_search_and_notifications(self) -> None:
        s = self.client.get("/api/search?q=Kirana", headers=self.hdr_admin)
        self.assertEqual(s.status_code, 200)
        d = s.json()
        self.assertTrue(any("Sri Lakshmi Kirana" in a["business_name"] for a in d["applications"]))

        n = self.client.get("/api/notifications", headers=self.hdr_admin)
        self.assertEqual(n.status_code, 200)
        self.assertGreaterEqual(len(n.json()["notifications"]), 2)

    def test_security_headers_upload_validation_and_rate_limiting(self) -> None:
        h = self.client.get("/health")
        self.assertEqual(h.status_code, 200)
        self.assertEqual(h.headers.get("x-content-type-options"), "nosniff")
        self.assertEqual(h.headers.get("x-frame-options"), "DENY")
        self.assertIn("strict-origin", h.headers.get("referrer-policy", ""))
        adm_h = self.client.get("/api/admin/health", headers=self.hdr_admin)
        self.assertEqual(adm_h.status_code, 200)
        self.assertEqual(adm_h.json()["scale"]["users_indexed"], 10_000)

        # Unsupported file extension rejected cleanly with error_code
        bad_up = self.client.post(
            "/api/extract",
            files=[("files", ("malware.exe", b"MZ...", "application/octet-stream"))],
        )
        self.assertEqual(bad_up.status_code, 400)
        self.assertEqual(bad_up.json()["detail"]["error_code"], "UNSUPPORTED_FILE_TYPE")

        # Rate limiter enforces 429 + Retry-After when limit exceeded
        orig_max = app_mod.rate_limiter.max_requests
        try:
            app_mod.rate_limiter.reset()
            app_mod.rate_limiter.max_requests = 3
            for _ in range(3):
                r = self.client.post("/api/auth/forgot-password", json={"identifier": "test@msme.in"})
                self.assertEqual(r.status_code, 200)
            r4 = self.client.post("/api/auth/forgot-password", json={"identifier": "test@msme.in"})
            self.assertEqual(r4.status_code, 429)
            self.assertEqual(r4.json()["error_code"], "RATE_LIMITED")
            self.assertIn("retry-after", r4.headers)
        finally:
            app_mod.rate_limiter.max_requests = orig_max
            app_mod.rate_limiter.reset()


if __name__ == "__main__":
    unittest.main()


class TestPhase6UIAndMotionSmoke(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app_mod.app)

    def test_seo_pwa_motion_cdn_and_reduced_motion(self) -> None:
        html = self.client.get("/").text
        self.assertIn("og:title", html)
        self.assertIn("manifest.json", html)
        self.assertIn("favicon.svg", html)
        self.assertIn("motion.js", html)
        self.assertIn("phase6_ui.js", html)

        mf = self.client.get("/manifest.json")
        self.assertEqual(mf.status_code, 200)
        self.assertEqual(mf.json()["short_name"], "EasyLoan AI")

        fav = self.client.get("/favicon.svg")
        self.assertEqual(fav.status_code, 200)
        self.assertIn("<svg", fav.text)

        css = self.client.get("/static/styles.css").text
        self.assertIn("prefers-reduced-motion: reduce", css)
        self.assertIn("@media print", css)
        self.assertIn("pastel-mint", css)
        self.assertIn("marquee-track", css)
        self.assertIn("bento-grid", css)
        self.assertIn("spotlight-card", css)

        tr = self.client.get("/static/translations.js").text
        self.assertIn("err_file_too_large", tr)
        self.assertIn("err_file_type", tr)
        self.assertIn("btn_print_memo", tr)


    def test_google_oauth_ux_clean_and_no_raw_setup_errors(self) -> None:
        h = self.client.get("/health").json()
        self.assertEqual(h, {"status": "ok"})
        adm_tok = self.client.post("/api/auth/login", json={"identifier": "admin@demo.easyloan.ai", "password": "demo1234"}).json()["token"]
        adm_h = self.client.get("/api/admin/health", headers={"Authorization": f"Bearer {adm_tok}"}).json()
        self.assertIn("firebase_configured", adm_h["auth"])
        self.assertIsNone(adm_h["auth"].get("firebase_setup_note"))

        js = self.client.get("/static/app.js").text
        self.assertNotIn("not yet registered", js.lower())
        self.assertNotIn("once Firebase Web App keys are configured", js)
        self.assertIn("signInWithPopup", js)
        self.assertIn("google_auth_unavailable", js)
        self.assertIn("google_auth_failed", js)
