"""Phase 5 tests: 3-role login/signup, seeded accounts, masking, role isolation, Super Admin oversight."""

from __future__ import annotations

import unittest
from fastapi.testclient import TestClient

import app as app_mod


class TestPhase5RolesSeededAndAdmin(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app_mod.app)

    def test_three_seeded_verification_accounts_login(self) -> None:
        cases = [
            ("owner@demo.easyloan.ai", "business_owner", "Sri Lakshmi Kirana"),
            ("manager@demo.easyloan.ai", "bank_manager", None),
            ("admin@demo.easyloan.ai", "super_admin", None),
        ]
        for email, expected_role, expected_biz in cases:
            r = self.client.post("/api/auth/login", json={"identifier": email, "password": "demo1234"})
            self.assertEqual(r.status_code, 200, email)
            data = r.json()
            self.assertEqual(data["user"]["role"], expected_role)
            self.assertTrue(data["user"]["is_synthetic"])
            if expected_biz:
                self.assertEqual(data["user"]["business_name"], expected_biz)
                # GSTIN & Udyam strictly masked to last 4 chars
                self.assertTrue(data["user"]["gstin_masked"].startswith("X"))
                self.assertEqual(data["user"]["gstin_masked"][-4:], "K1Z4")
                self.assertTrue(data["user"]["udyam_masked"].startswith("X"))
                self.assertEqual(data["user"]["udyam_masked"][-4:], "8192")

    def test_owner_signup_masks_gstin_and_udyam_and_requires_consent(self) -> None:
        bad = self.client.post(
            "/api/auth/signup/owner",
            json={
                "full_name": "Ramesh Gupta",
                "mobile": "9811223344",
                "email": "ramesh.noconsent@shop.in",
                "password": "password123",
                "business_name": "Gupta Provisions",
                "business_type": "kirana",
                "consent": False,
            },
        )
        self.assertEqual(bad.status_code, 400)

        ok = self.client.post(
            "/api/auth/signup/owner",
            json={
                "full_name": "Ramesh Gupta",
                "mobile": "9811223344",
                "email": "ramesh.owner@shop.in",
                "password": "password123",
                "business_name": "Gupta Provisions",
                "business_type": "kirana",
                "gstin": "36AABCG1234F1Z7",
                "udyam": "UDYAM-TS-01-0098765",
                "city": "Hyderabad",
                "state": "Telangana",
                "preferred_language": "hi",
                "consent": True,
            },
        )
        self.assertEqual(ok.status_code, 200)
        u = ok.json()["user"]
        self.assertEqual(u["role"], "business_owner")
        self.assertEqual(u["gstin_masked"], "XXXXXXXXXXXF1Z7")
        self.assertEqual(u["udyam_masked"], "XXXXXXXXXXXXXXX8765")
        self.assertNotIn("AABCG", str(u))

        # Mobile login works too
        mob_login = self.client.post("/api/auth/login", json={"identifier": "9811223344", "password": "password123"})
        self.assertEqual(mob_login.status_code, 200)
        self.assertEqual(mob_login.json()["user"]["email"], "ramesh.owner@shop.in")

    def test_manager_signup_and_super_admin_no_public_signup(self) -> None:
        mgr = self.client.post(
            "/api/auth/signup/manager",
            json={
                "full_name": "Meera Nair",
                "email": "meera.nair@keralabank.in",
                "password": "password123",
                "bank_name": "Malabar MSME Bank",
                "branch": "MG Road, Kochi",
                "city": "Kochi",
                "employee_id": "MMB-KOC-410",
                "manager_role": "branch_manager",
                "mobile": "9847011223",
            },
        )
        self.assertEqual(mgr.status_code, 200)
        self.assertEqual(mgr.json()["user"]["role"], "bank_manager")
        self.assertEqual(mgr.json()["user"]["bank_name"], "Malabar MSME Bank")

        # Super Admin public signup must be rejected
        bad_admin = self.client.post(
            "/api/auth/email",
            json={"email": "hacker@evil.com", "password": "password123", "role": "super_admin"},
        )
        self.assertEqual(bad_admin.status_code, 403)

    def test_strict_role_isolation_and_admin_read_only_audit(self) -> None:
        # Real signed-in owner
        own_reg = self.client.post(
            "/api/auth/signup/owner",
            json={
                "full_name": "Isolated Owner",
                "mobile": "9000111222",
                "email": "isolated.owner@msme.in",
                "password": "password123",
                "business_name": "Isolated Kirana",
                "business_type": "kirana",
                "consent": True,
            },
        ).json()
        hdr_owner = {"Authorization": f"Bearer {own_reg['token']}"}

        mgr_login = self.client.post(
            "/api/auth/login", json={"identifier": "manager@demo.easyloan.ai", "password": "demo1234"}
        ).json()
        hdr_mgr = {"Authorization": f"Bearer {mgr_login['token']}"}

        adm_login = self.client.post(
            "/api/auth/login", json={"identifier": "admin@demo.easyloan.ai", "password": "demo1234"}
        ).json()
        hdr_adm = {"Authorization": f"Bearer {adm_login['token']}"}

        # Owner cannot see manager/admin endpoints
        self.assertEqual(self.client.get("/api/admin/overview", headers=hdr_owner).status_code, 403)
        self.assertEqual(self.client.get("/api/admin/managers", headers=hdr_owner).status_code, 403)
        self.assertEqual(self.client.get("/api/analytics", headers=hdr_owner).status_code, 403)
        self.assertEqual(self.client.get("/api/decisions", headers=hdr_owner).status_code, 403)

        # Manager cannot see admin endpoints
        self.assertEqual(self.client.get("/api/admin/overview", headers=hdr_mgr).status_code, 403)
        self.assertEqual(self.client.get("/api/admin/owners", headers=hdr_mgr).status_code, 403)
        self.assertEqual(self.client.get("/api/admin/export.csv", headers=hdr_mgr).status_code, 403)

        # Super Admin sees BOTH owners and banks/managers + analytics + CSV export
        ov = self.client.get("/api/admin/overview?period=6m", headers=hdr_adm)
        self.assertEqual(ov.status_code, 200)
        ov_data = ov.json()
        self.assertGreaterEqual(len(ov_data["loan_requesting_people"]), 12)
        self.assertGreaterEqual(len(ov_data["banks_and_managers"]), 4)
        self.assertEqual(len(ov_data["monthly_stacked"]), 6)

        csv_resp = self.client.get("/api/admin/export.csv", headers=hdr_adm)
        self.assertEqual(csv_resp.status_code, 200)
        self.assertIn("sri-lakshmi-kirana", csv_resp.text)

        # Super Admin CANNOT approve/reject/alter scores (read + oversight only)
        forbid_dec = self.client.post(
            "/api/applications/sri-lakshmi-kirana/decision",
            headers=hdr_adm,
            json={"decision": "APPROVED", "reason": "Admin trying to override"},
        )
        self.assertEqual(forbid_dec.status_code, 403)

        # Every Super Admin application inspection writes an immutable ADMIN_VIEWED audit entry
        inspect = self.client.get("/api/admin/applications/quickdeals-wholesale", headers=hdr_adm)
        self.assertEqual(inspect.status_code, 200)
        insp_data = inspect.json()
        self.assertEqual(insp_data["admin_view_audit"]["decision"], "ADMIN_VIEWED")
        self.assertEqual(insp_data["engine_output"]["total_score"], 62)
        self.assertTrue(insp_data["engine_output"]["held"])
        self.assertTrue(any(e["action"] == "ADMIN_VIEWED" for e in insp_data["audit_trail"]))

    def test_demo_scores_still_100_percent_unchanged(self) -> None:
        demos = self.client.get("/api/demos").json()["demos"]
        by_name = {d["business_name"]: d["preview"] for d in demos}
        self.assertEqual(by_name["Sri Lakshmi Kirana"]["total_score"], 88)
        self.assertEqual(by_name["Ananya Textiles"]["total_score"], 68)
        self.assertEqual(by_name["City Mobile Accessories"]["total_score"], 64)
        self.assertEqual(by_name["Ravi Traders"]["total_score"], 41)
        self.assertEqual(by_name["QuickDeals Wholesale"]["total_score"], 62)
        self.assertTrue(by_name["QuickDeals Wholesale"]["held"])


if __name__ == "__main__":
    unittest.main()
