"""Phase 12 tests: deterministic date fields & date-range filtering across Admin, Manager & Decisions APIs."""

from __future__ import annotations

import unittest
from fastapi.testclient import TestClient

import app as app_mod


class TestPhase12DateFiltering(unittest.TestCase):
    def setUp(self) -> None:
        app_mod.rate_limiter.reset()
        self.client = TestClient(app_mod.app)

    def _login(self, email: str) -> dict:
        tok = self.client.post(
            "/api/auth/login",
            json={"identifier": email, "password": "demo1234"},
        ).json()["token"]
        return {"Authorization": f"Bearer {tok}"}

    def test_admin_applications_date_filter_and_row_dates(self) -> None:
        hdr = self._login("admin@demo.easyloan.ai")
        all_r = self.client.get("/api/admin/applications?limit=25", headers=hdr).json()
        dec_r = self.client.get(
            "/api/admin/applications?limit=25&date_from=2026-12-01&date_to=2026-12-28",
            headers=hdr,
        ).json()
        q1_r = self.client.get(
            "/api/admin/applications?limit=25&date_from=2026-01-01&date_to=2026-03-31",
            headers=hdr,
        ).json()
        self.assertGreater(dec_r["total"], 0)
        self.assertGreater(q1_r["total"], 0)
        self.assertLess(dec_r["total"], all_r["total"])
        self.assertLess(q1_r["total"], all_r["total"])
        for row in dec_r["applications"]:
            self.assertIn("submitted_date", row)
            self.assertGreaterEqual(row["submitted_date"], "2026-12-01")
            self.assertLessEqual(row["submitted_date"], "2026-12-28")

    def test_manager_queue_date_filter(self) -> None:
        hdr = self._login("manager@demo.easyloan.ai")
        res = self.client.get(
            "/api/manager/queue?limit=25&date_from=2026-11-01&date_to=2026-11-30",
            headers=hdr,
        ).json()
        self.assertGreater(res["total"], 0)
        for row in res["applications"]:
            self.assertGreaterEqual(row["submitted_date"], "2026-11-01")
            self.assertLessEqual(row["submitted_date"], "2026-11-30")

    def test_decisions_date_filter(self) -> None:
        hdr = self._login("admin@demo.easyloan.ai")
        empty = self.client.get(
            "/api/decisions?date_from=2020-01-01&date_to=2020-01-31",
            headers=hdr,
        ).json()
        self.assertEqual(empty["count"], 0)

    def test_date_filter_ui_wired(self) -> None:
        js = self.client.get("/static/app.js").text
        css = self.client.get("/static/styles.css").text
        self.assertIn("dateFilterBarHTML", js)
        self.assertIn("datePresetRange", js)
        self.assertIn("date_from", js)
        self.assertIn("date_to", js)
        self.assertIn(".date-filter-bar", css)
        self.assertIn(".date-range-pill", css)
        self.assertIn("date-preset-thumb", js)
        self.assertIn("date-preset-thumb", css)
        self.assertIn("swapResultsPane", js)
        self.assertNotIn('id="adminAppsFilterBtn"', js)
        self.assertNotIn('id="mqApplyBtn"', js)

    def test_card_hints_module_served_and_wired(self) -> None:
        hints_r = self.client.get("/static/hints.js")
        self.assertEqual(hints_r.status_code, 200)
        self.assertIn("ELHints", hints_r.text)
        self.assertIn("Credit Readiness Score", hints_r.text)
        self.assertIn("Recommended Portfolio Value", hints_r.text)
        idx = self.client.get("/").text
        self.assertIn("/static/hints.js", idx)
        p6 = self.client.get("/static/phase6_ui.js").text
        self.assertIn("ELHints.attachHints()", p6)

    def test_gold_coins_burst_and_sidebar_role_badge(self) -> None:
        js = self.client.get("/static/app.js").text
        css = self.client.get("/static/styles.css").text
        self.assertIn("buildGoldCoinsHTML", js)
        self.assertIn("coins-burst", js)
        self.assertIn("coin-blast-layer", js)
        self.assertIn("sidebarRoleBadgeHTML", js)
        self.assertIn(".coin-3d-wrap", css)
        self.assertIn("@keyframes coinBlastFly", css)
        self.assertIn("@keyframes coinSpin3D", css)
        self.assertIn(".sidebar-role-badge", css)

    def test_a4_pdf_report_module_served_and_wired(self) -> None:
        rpt_r = self.client.get("/static/pdf_report.js")
        self.assertEqual(rpt_r.status_code, 200)
        self.assertIn("ELPdfReport", rpt_r.text)
        self.assertIn("buildReportHTML", rpt_r.text)
        self.assertIn("A4 portrait", rpt_r.text)
        idx = self.client.get("/").text
        self.assertIn("/static/pdf_report.js", idx)
        js = self.client.get("/static/app.js").text
        self.assertIn("ELPdfReport.openReport", js)
        css = self.client.get("/static/styles.css").text
        self.assertIn(".pdf-preview-backdrop", css)

    def test_qa_release_blocker_fixes(self) -> None:
        # 1. Manager Queue Inspect drawer works for synthetic sc-app-* rows
        hdr = self._login("manager@demo.easyloan.ai")
        r = self.client.get("/api/applications/sc-app-000001", headers=hdr)
        self.assertEqual(r.status_code, 200)
        self.assertIn("engine_output", r.json())
        # 2. Public /health must not expose password_hint or seeded_demo_accounts
        h = self.client.get("/health").text
        self.assertNotIn("password_hint", h)
        self.assertNotIn("seeded_demo_accounts", h)
        # 3. Admin overview status_breakdown sums exactly to total_applications & active_banks == 25
        ahdr = self._login("admin@demo.easyloan.ai")
        ov = self.client.get("/api/admin/overview?period=ytd", headers=ahdr).json()
        self.assertEqual(sum(ov["status_breakdown"].values()), ov["kpis"]["total_applications"])
        self.assertEqual(ov["kpis"]["active_banks_count"], 25)
        self.assertEqual(len(ov["monthly_stacked"]), 12)

    def test_phase11_26_qa_cleanup(self) -> None:
        # 1. Manager analytics status donut sums match total_applications
        mhdr = self._login("manager@demo.easyloan.ai")
        man = self.client.get("/api/manager/analytics?period=ytd", headers=mhdr).json()
        self.assertEqual(sum(man["status_breakdown"].values()), man["kpis"]["total_applications"])
        self.assertEqual(len(man["monthly_series"]), 12)
        # 2. Mismatch-only filter returns only >25% gap applications
        mq = self.client.get("/api/manager/queue?mismatch_only=true&limit=25", headers=mhdr).json()
        self.assertGreater(mq["total"], 0)
        for row in mq["applications"]:
            self.assertGreater(float(row["mismatch_pct"]), 25.0)
        # 3. Clean UI copy, masked IDs, privacy email masking, IST greeting, Help/Portfolio nav
        js = self.client.get("/static/app.js").text
        self.assertIn("istGreeting", js)
        self.assertIn("maskEmail", js)
        self.assertIn("scoreChipClass", js)
        self.assertIn("•••• ${last4}", js)
        self.assertIn("nav_help", js)
        self.assertIn("nav_portfolio", js)
        self.assertIn("fmtDecisionTime(ev.timestamp)", js)
        self.assertNotIn("Server-side cursor pagination", js)
        self.assertNotIn("O(1) precomputed aggregates active", js)
        self.assertNotIn("SYNTHETIC 10K", open("store.py").read())
        self.assertNotIn("Deterministic Python engine", open("store.py").read())
        # 4. Hints free of internal jargon
        hints = self.client.get("/static/hints.js").text
        self.assertNotIn("Firestore", hints)
        self.assertNotIn("PENDING_REVIEW", hints)
        # 5. Homepage navigation, footer links, and reconciled stats
        hp = self.client.get("/static/phase8_home.js").text
        self.assertIn('id="how-it-works"', hp)
        self.assertIn('id="samples"', hp)
        self.assertIn('id="faq"', hp)
        self.assertIn("pub-nav-links", hp)
        self.assertIn("pub-footer-links", hp)
        self.assertIn("66,869+", hp)
        # 6. Translations cover nav_help & nav_portfolio across all 13 languages
        tr = self.client.get("/static/translations.js").text
        for code in ("en", "hi", "te", "ta", "kn", "ml", "mr", "bn", "gu", "pa", "or", "as", "ur"):
            self.assertIn(f"{code}: {{ nav_help:", tr)


if __name__ == "__main__":
    unittest.main()