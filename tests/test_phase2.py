"""Unit tests for Phase 2: persistence store, audit trail, analytics, and doc masking."""

from __future__ import annotations

import os
import unittest
from unittest.mock import patch

from documents import build_document_checklist, mask_id
from store import SUPPORTED_LANGUAGES, ApplicationStore


class TestDocumentChecklistAndMasking(unittest.TestCase):
    def test_mask_id_shows_only_last_four_chars(self) -> None:
        self.assertEqual(mask_id("AAQPL4829K"), "XXXXXX829K")
        self.assertEqual(mask_id("36AAQPL4829K1Z4"), "XXXXXXXXXXXK1Z4")
        self.assertEqual(mask_id("1234"), "XXXX")
        self.assertEqual(mask_id(""), "")
        self.assertEqual(mask_id(None), "")

    def test_checklist_has_all_seven_gov_documents_masked(self) -> None:
        chk = build_document_checklist("sri-lakshmi-kirana")
        self.assertEqual(chk["total_documents"], 7)
        names = " ".join(i["name"] for i in chk["items"]).lower()
        for kw in ("pan", "gst", "udyam", "bank", "itr", "address", "shop"):
            self.assertIn(kw, names)
        for item in chk["items"]:
            mid = item["masked_id"]
            if mid:
                self.assertTrue(mid.startswith("X"))
                # Must never leak raw demo PAN/GST strings
                self.assertNotIn("AAQPL", mid)
                self.assertNotIn("36AAQ", mid)


class TestStoreAndAnalytics(unittest.TestCase):
    def test_in_memory_fallback_and_exact_demo_scores(self) -> None:
        with patch.dict(os.environ, {}, clear=True):
            st = ApplicationStore()
        self.assertEqual(st.get_info()["mode"], "in_memory")
        self.assertEqual(len(SUPPORTED_LANGUAGES), 13)

        expected = {
            "sri-lakshmi-kirana": (88, "APPROVED", False),
            "ananya-textiles": (68, "CONDITIONAL", False),
            "city-mobile-accessories": (64, "CONDITIONAL", False),
            "ravi-traders": (41, "CONDITIONAL", False),
            "quickdeals-wholesale": (62, "HOLD", True),
        }
        for biz_id, (score, status, held) in expected.items():
            rec = st.get_application(biz_id)
            assert rec is not None
            self.assertEqual(rec["engine_output"]["total_score"], score)
            self.assertEqual(rec["engine_output"]["status"], status)
            self.assertEqual(rec["engine_output"]["held"], held)

    def test_manager_decision_writes_timestamped_audit_entry(self) -> None:
        with patch.dict(os.environ, {}, clear=True):
            st = ApplicationStore()
        before = len(st.get_application("ananya-textiles")["audit_trail"])
        updated = st.record_decision(
            "ananya-textiles",
            "APPROVED",
            "Verified ITR and festive sales trend.",
            manager_name="A. Rao",
        )
        self.assertEqual(updated["queue_status"], "APPROVED")
        self.assertEqual(len(updated["audit_trail"]), before + 1)
        last = updated["audit_trail"][-1]
        self.assertEqual(last["action"], "MANAGER_APPROVED")
        self.assertEqual(last["actor"], "A. Rao")
        self.assertIn("T", last["timestamp"])
        self.assertTrue(last["timestamp"].endswith("Z"))

    def test_manager_decision_requires_reason(self) -> None:
        with patch.dict(os.environ, {}, clear=True):
            st = ApplicationStore()
        with self.assertRaises(ValueError):
            st.record_decision("ananya-textiles", "REJECTED", "   ")

    def test_analytics_returns_all_portfolio_views(self) -> None:
        with patch.dict(os.environ, {}, clear=True):
            st = ApplicationStore()
        an = st.get_analytics()
        self.assertGreaterEqual(an["total_received"], 12)
        self.assertGreaterEqual(an["held_count"], 1)
        self.assertGreater(an["total_recommended_loan_value"], 0)
        self.assertEqual(sum(an["score_distribution"].values()), an["total_received"])
        self.assertTrue(len(an["mismatch_flags"]) >= 1)
        self.assertIn("75-100", an["avg_amount_by_score_band"])


class TestPhase2APIsAndLanguages(unittest.TestCase):
    def test_memo_fallback_supports_all_13_languages_with_latin_digits(self) -> None:
        from demo_data import get_demo_by_id
        from gemini_client import SUPPORTED_LANGUAGE_NAMES, generate_credit_memo
        from risk_engine import score_business

        biz = get_demo_by_id("sri-lakshmi-kirana")
        assert biz is not None
        eo = score_business(biz)
        self.assertEqual(len(SUPPORTED_LANGUAGE_NAMES), 13)
        with patch.dict(os.environ, {}, clear=True):
            for code in SUPPORTED_LANGUAGE_NAMES:
                memo = generate_credit_memo(eo, language=code)
                self.assertEqual(memo["selected_language"], code)
                txt = memo["owner_explanation"]
                self.assertTrue(len(txt) > 30)
                # Ensure Latin digits present
                self.assertIn("88/100", txt)

    def test_fastapi_phase2_endpoints(self) -> None:
        from fastapi.testclient import TestClient
        import app as app_mod

        c = TestClient(app_mod.app)
        h = c.get("/health").json()
        self.assertEqual(h, {"status": "ok"})
        adm_tok = c.post("/api/auth/login", json={"identifier": "admin@demo.easyloan.ai", "password": "demo1234"}).json()["token"]
        adm_h = c.get("/api/admin/health", headers={"Authorization": f"Bearer {adm_tok}"}).json()
        self.assertIn("persistence", adm_h)
        self.assertEqual(len(adm_h["supported_languages"]), 13)

        langs = c.get("/api/languages").json()
        self.assertEqual(langs["count"], 13)

        chk = c.get("/api/documents/checklist/sri-lakshmi-kirana").json()
        self.assertEqual(chk["total_documents"], 7)

        an = c.get("/api/analytics").json()
        self.assertGreaterEqual(an["total_received"], 12)

        sub = c.post(
            "/api/applications",
            json={"demo_id": "ravi-traders", "language": "ta", "owner_notes": "Phase 2 test"},
        )
        self.assertEqual(sub.status_code, 200)
        new_id = sub.json()["id"]
        self.assertEqual(sub.json()["engine_output"]["total_score"], 41)

        dec = c.post(
            f"/api/applications/{new_id}/decision",
            json={"decision": "HOLD", "reason": "Verify shop licence copy", "manager_name": "Test Mgr"},
        )
        self.assertEqual(dec.status_code, 200)
        self.assertEqual(dec.json()["queue_status"], "HOLD")
        self.assertEqual(dec.json()["audit_trail"][-1]["action"], "MANAGER_HOLD")


if __name__ == "__main__":
    unittest.main()
