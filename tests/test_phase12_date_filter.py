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


if __name__ == "__main__":
    unittest.main()