"""Phase 11 tests: sequence-token race elimination, instant counters, fixed sidebar, CLS-0 swaps, stable totals & audit dedupe."""

from __future__ import annotations

import unittest
from fastapi.testclient import TestClient

import app as app_mod


class TestPhase11NoJerkAndRaceSafety(unittest.TestCase):
    def setUp(self) -> None:
        app_mod.rate_limiter.reset()
        self.client = TestClient(app_mod.app)

    def test_race_guard_sequence_token_and_abort_wired(self) -> None:
        js = self.client.get("/static/app.js").text
        self.assertIn("switchSeq", js)
        self.assertIn("AbortController", js)
        self.assertIn("abortInFlightSwitch", js)
        self.assertIn("commitBusinessState", js)
        self.assertIn("oaMatchesRes", js)
        self.assertIn("clearToasts", js)
        self.assertIn("selectedFiles", js)

    def test_no_dashboard_counter_lag_or_ring_countup(self) -> None:
        p6 = self.client.get("/static/phase6_ui.js").text
        app_js = self.client.get("/static/app.js").text
        icons_js = self.client.get("/static/icons.js").text
        css = self.client.get("/static/styles.css").text
        # All 3 roles animate smoothly with prefix/suffix/decimals support and rAF cancellation
        self.assertIn("data-prefix=", p6)
        self.assertIn("data-suffix=", p6)
        self.assertIn("__elCountRafs", p6)
        self.assertIn("prefix: 'Rs ', suffix: ' Cr', decimals: 1", app_js)
        self.assertIn("suffix: ' hrs', decimals: 1", app_js)
        self.assertIn("suffix: '%', decimals: 0", app_js)
        # Liquid money-bag extraction overlay wired
        self.assertIn("ELMoneyBagLiquidSVG", icons_js)
        self.assertIn("extract-overlay", css)
        self.assertIn("setExtractOverlayState", app_js)
        # Avatar/notif dropdowns toggle in place & close on outside click / Escape
        self.assertIn("syncTopbarDropdowns", app_js)
        self.assertIn("avatarDropdown", app_js)
        self.assertIn("closest('#notifDropdown')", app_js)

    def test_routed_manager_admin_views_no_anchor_scroll(self) -> None:
        js = self.client.get("/static/app.js").text
        self.assertNotIn("scrollIntoView", js)
        self.assertNotIn('<div style="margin-top:18px;">${renderManagerQueue()}</div>', js)
        self.assertIn("history.replaceState", js)

    def test_fixed_sidebar_sticky_topbar_and_opacity_only_swap(self) -> None:
        css = self.client.get("/static/styles.css").text
        self.assertIn("overflow-x: clip;", css)
        self.assertIn("position: fixed;", css)
        self.assertIn("margin-inline-start: var(--sidebar-w);", css)
        self.assertIn("@keyframes p8SwapIn { from { opacity: 0.85; } to { opacity: 1; } }", css)
        self.assertIn(".dash-content > *:first-child { margin-top: 0 !important; }", css)

    def test_totals_stable_between_visits(self) -> None:
        admin_tok = self.client.post(
            "/api/auth/login",
            json={"identifier": "admin@demo.easyloan.ai", "password": "demo1234"},
        ).json()["token"]
        hdr = {"Authorization": f"Bearer {admin_tok}"}
        ov1 = self.client.get("/api/admin/overview?period=6m", headers=hdr).json()["kpis"]
        ov2 = self.client.get("/api/admin/overview?period=6m", headers=hdr).json()["kpis"]
        self.assertEqual(ov1, ov2)

        mgr_tok = self.client.post(
            "/api/auth/login",
            json={"identifier": "manager@demo.easyloan.ai", "password": "demo1234"},
        ).json()["token"]
        mhdr = {"Authorization": f"Bearer {mgr_tok}"}
        m1 = self.client.get("/api/manager/analytics?period=6m", headers=mhdr).json()["kpis"]
        m2 = self.client.get("/api/manager/analytics?period=6m", headers=mhdr).json()["kpis"]
        self.assertEqual(m1, m2)

    def test_audit_log_dedupes_repeated_admin_views_and_honors_idempotency(self) -> None:
        admin_tok = self.client.post(
            "/api/auth/login",
            json={"identifier": "admin@demo.easyloan.ai", "password": "demo1234"},
        ).json()["token"]
        ahdr = {"Authorization": f"Bearer {admin_tok}"}

        r1 = self.client.get("/api/admin/applications/sri-lakshmi-kirana", headers=ahdr).json()
        r2 = self.client.get("/api/admin/applications/sri-lakshmi-kirana", headers=ahdr).json()
        # Same admin inspecting same app twice within 60s reuses single audit row
        self.assertEqual(r1["admin_view_audit"]["id"], r2["admin_view_audit"]["id"])

        decs = self.client.get("/api/decisions?app_id=sri-lakshmi-kirana", headers=ahdr).json()["decisions"]
        admin_views = [d for d in decs if d["decision"] == "ADMIN_VIEWED"]
        self.assertEqual(len(admin_views), 1)

        # Idempotency-Key returns identical decision without duplicate audit row
        mgr_tok = self.client.post(
            "/api/auth/login",
            json={"identifier": "manager@demo.easyloan.ai", "password": "demo1234"},
        ).json()["token"]
        mhdr = {"Authorization": f"Bearer {mgr_tok}", "Idempotency-Key": "p11-idem-test-001"}
        d1 = self.client.post(
            "/api/applications/ananya-textiles/decision",
            headers=mhdr,
            json={"decision": "HOLD", "reason": "Phase 11 idempotency verification test"},
        )
        d2 = self.client.post(
            "/api/applications/ananya-textiles/decision",
            headers=mhdr,
            json={"decision": "HOLD", "reason": "Phase 11 idempotency verification test"},
        )
        self.assertEqual(d1.status_code, 200)
        self.assertEqual(d2.status_code, 200)
        self.assertEqual(
            d1.json()["manager_decision"]["decision_id"],
            d2.json()["manager_decision"]["decision_id"],
        )

    def test_owner_demo_scores_unchanged(self) -> None:
        expected = {
            "sri-lakshmi-kirana": 88,
            "ananya-textiles": 68,
            "city-mobile-accessories": 64,
            "ravi-traders": 41,
            "quickdeals-wholesale": 62,
        }
        for did, score in expected.items():
            oa = self.client.get(f"/api/owner/analytics?demo_id={did}").json()
            self.assertEqual(oa["kpis"]["total_score"], score)

    def test_cache_first_demo_switch_no_prefetch_storm(self) -> None:
        js = self.client.get("/static/app.js").text
        self.assertIn("ownerMemoCache", js)
        self.assertIn("renderMountedOrFull", js)
        self.assertIn("updateOwnerShellIdentity", js)
        # Ensure selectDemo does not trigger a 10-request prefetchAllDemos storm
        self.assertNotIn("selectedFiles: [],\n    });\n    prefetchAllDemos();", js)
        # Ensure hover does not fire redundant un-deduped API calls
        self.assertNotIn("el.onmouseenter = () => {", js)

    def test_extract_offloaded_to_threadpool(self) -> None:
        import inspect
        src = inspect.getsource(app_mod.api_extract)
        self.assertIn("asyncio.to_thread(extract_financials", src)


if __name__ == "__main__":
    unittest.main()