"""Phase 3 Milestone 1 tests: Auth (demo, email, roles, isolation) & 4-collection store."""

from __future__ import annotations

import os
import unittest
from unittest.mock import patch

import auth
from demo_data import get_demo_by_id
from store import ApplicationStore


class TestAuthAndRoleIsolation(unittest.TestCase):
    def setUp(self) -> None:
        self._env = patch.dict(os.environ, {}, clear=True)
        self._env.start()
        self.st = ApplicationStore()

    def tearDown(self) -> None:
        self._env.stop()

    def test_demo_login_instant_for_both_roles(self) -> None:
        owner = auth.login_demo("business_owner", self.st)
        self.assertEqual(owner["user"]["role"], "business_owner")
        self.assertTrue(owner["user"]["is_demo"])
        resolved = auth.resolve_user_from_header(f"Bearer {owner['token']}", self.st)
        self.assertEqual(resolved["uid"], "demo-owner")

        mgr = auth.login_demo("bank_manager", self.st)
        self.assertEqual(mgr["user"]["role"], "bank_manager")
        self.assertTrue(mgr["user"]["is_demo"])
        resolved_mgr = auth.resolve_user_from_header(f"Bearer {mgr['token']}", self.st)
        self.assertEqual(resolved_mgr["uid"], "demo-manager")

    def test_email_registration_role_selection_and_password_check(self) -> None:
        reg = auth.login_or_register_email("priya@shop.in", "secret123", self.st, display_name="Priya")
        self.assertTrue(reg["is_new_user"])
        self.assertTrue(reg["user"]["needs_role"])

        updated = auth.update_user_role(reg["user"]["uid"], "business_owner", self.st)
        self.assertEqual(updated["user"]["role"], "business_owner")
        self.assertFalse(updated["user"]["needs_role"])

        # Wrong password fails
        with self.assertRaises(ValueError):
            auth.login_or_register_email("priya@shop.in", "wrongpass", self.st)

        # Correct password succeeds
        again = auth.login_or_register_email("priya@shop.in", "secret123", self.st)
        self.assertFalse(again["is_new_user"])
        self.assertEqual(again["user"]["role"], "business_owner")

    def test_real_owner_sees_only_own_applications(self) -> None:
        u1 = auth.login_or_register_email("a@msme.in", "pass1234", self.st, role="business_owner")["user"]
        u2 = auth.login_or_register_email("b@msme.in", "pass1234", self.st, role="business_owner")["user"]

        biz = get_demo_by_id("sri-lakshmi-kirana")
        assert biz is not None
        real_biz = {**biz, "business_name": "Priya Spices", "is_synthetic": False}
        app1 = self.st.create_application(real_biz, language="en", owner_uid=u1["uid"], owner_email=u1["email"])

        u1_apps = self.st.list_applications(owner_uid=u1["uid"], include_synthetic=False)
        u2_apps = self.st.list_applications(owner_uid=u2["uid"], include_synthetic=False)
        self.assertEqual(len(u1_apps), 1)
        self.assertEqual(u1_apps[0]["id"], app1["id"])
        self.assertEqual(u1_apps[0]["queue_status"], "PENDING_REVIEW")
        self.assertEqual(len(u2_apps), 0)

        # Document record saved in documents collection
        doc_rec = self.st.get_document_record(app1["id"])
        self.assertIsNotNone(doc_rec)
        self.assertEqual(doc_rec["checklist"]["total_documents"], 7)

        # Manager decision writes to decisions audit collection
        self.st.record_decision(
            app1["id"],
            "APPROVED",
            "Clean cashflow and verified GST.",
            manager_name="Branch Head",
            manager_id="mgr-01",
        )
        decs = self.st.list_decisions(app_id=app1["id"])
        self.assertEqual(len(decs), 1)
        self.assertEqual(decs[0]["manager_id"], "mgr-01")
        self.assertEqual(decs[0]["decision"], "APPROVED")

    def test_auth_config_reports_fallback_honestly(self) -> None:
        cfg = auth.get_auth_config()
        self.assertEqual(cfg["mode"], "session_fallback")
        self.assertFalse(cfg["firebase_configured"])
        self.assertIn("demo", cfg["providers"])


class TestPhase3EndToEndHTTP(unittest.TestCase):
    def test_full_owner_and_manager_http_journey(self) -> None:
        from fastapi.testclient import TestClient
        import app as app_mod

        c = TestClient(app_mod.app)

        # Static assets & health
        self.assertEqual(c.get("/").status_code, 200)
        self.assertEqual(c.get("/static/styles.css").status_code, 200)
        self.assertEqual(c.get("/static/app.js").status_code, 200)
        h = c.get("/health").json()
        self.assertEqual(h, {"status": "ok"})
        adm_tok = c.post("/api/auth/login", json={"identifier": "admin@demo.easyloan.ai", "password": "demo1234"}).json()["token"]
        adm_h = c.get("/api/admin/health", headers={"Authorization": f"Bearer {adm_tok}"}).json()
        self.assertEqual(adm_h["version"], "3.0.0")
        self.assertIn("auth", adm_h)
        self.assertEqual(adm_h["sample_packs_count"], 6)

        # Samples list + download
        samples = c.get("/api/samples").json()
        self.assertEqual(samples["count"], 6)
        dl = c.get("/api/samples/sri_lakshmi_kirana_pack.pdf")
        self.assertEqual(dl.status_code, 200)
        self.assertTrue(dl.content.startswith(b"%PDF-1.4"))
        self.assertEqual(c.get("/api/samples/does_not_exist.pdf").status_code, 404)

        # Demo logins for both roles
        do = c.post("/api/auth/demo", json={"role": "business_owner"}).json()
        dm = c.post("/api/auth/demo", json={"role": "bank_manager"}).json()
        self.assertEqual(do["user"]["role"], "business_owner")
        self.assertEqual(dm["user"]["role"], "bank_manager")

        # Real owner registration -> submit -> isolated view -> manager approves -> decision logged
        email_u = c.post(
            "/api/auth/email",
            json={"email": "owner.e2e@kirana.in", "password": "password123", "role": "business_owner"},
        ).json()
        hdr_owner = {"Authorization": f"Bearer {email_u['token']}"}
        hdr_mgr = {"Authorization": f"Bearer {dm['token']}"}

        # Before submitting, real owner sees 0 private applications
        self.assertEqual(c.get("/api/applications", headers=hdr_owner).json()["count"], 0)

        # Upload sample PDF -> extract -> submit
        ext = c.post(
            "/api/extract",
            files=[("files", ("ravi_traders_pack.pdf", c.get("/api/samples/ravi_traders_pack.pdf").content, "application/pdf"))],
        ).json()
        self.assertEqual(ext["score_preview"]["total_score"], 41)

        sub = c.post(
            "/api/applications",
            headers=hdr_owner,
            json={"business_data": ext["extracted"], "language": "te", "owner_notes": "Festive inventory"},
        )
        self.assertEqual(sub.status_code, 200)
        app_id = sub.json()["id"]
        self.assertEqual(sub.json()["queue_status"], "PENDING_REVIEW")

        # Real owner now sees exactly their 1 application
        mine = c.get("/api/applications", headers=hdr_owner).json()
        self.assertEqual(mine["count"], 1)
        self.assertEqual(mine["applications"][0]["id"], app_id)

        # Owner cannot approve their own application
        forbid = c.post(
            f"/api/applications/{app_id}/decision",
            headers=hdr_owner,
            json={"decision": "APPROVED", "reason": "Self approve attempt"},
        )
        self.assertEqual(forbid.status_code, 403)

        # Manager approves -> writes audit entry to /api/decisions
        appr = c.post(
            f"/api/applications/{app_id}/decision",
            headers=hdr_mgr,
            json={"decision": "APPROVED", "reason": "Verified cashflow & masked KYC docs."},
        )
        self.assertEqual(appr.status_code, 200)
        self.assertEqual(appr.json()["queue_status"], "APPROVED")

        decs = c.get(f"/api/decisions?app_id={app_id}").json()
        self.assertEqual(decs["count"], 1)
        self.assertEqual(decs["decisions"][0]["manager_id"], "demo-manager")


if __name__ == "__main__":
    unittest.main()
