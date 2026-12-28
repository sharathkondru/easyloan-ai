"""Unit tests for Gemini extraction schema, env config, and no-key fallback."""

from __future__ import annotations

import os
import unittest
from unittest.mock import patch

from demo_data import get_demo_by_id
from gemini_client import (
    DEFAULT_GEMINI_MODEL,
    EXTRACTION_JSON_SCHEMA,
    MEMO_JSON_SCHEMA,
    extract_financials,
    generate_credit_memo,
    get_model_name,
)
from risk_engine import score_business


class TestGeminiExtraction(unittest.TestCase):
    def test_default_model_and_env_override(self) -> None:
        with patch.dict(os.environ, {}, clear=True):
            self.assertEqual(get_model_name(), "gemini-3.8-flash")
            self.assertEqual(DEFAULT_GEMINI_MODEL, "gemini-3.8-flash")
        with patch.dict(os.environ, {"GEMINI_MODEL": "gemini-3.8-pro"}, clear=True):
            self.assertEqual(get_model_name(), "gemini-3.8-pro")

    def test_extraction_schema_requires_source_pages(self) -> None:
        required = EXTRACTION_JSON_SCHEMA["required"]
        for field in (
            "avg_monthly_inflow",
            "avg_monthly_outflow",
            "existing_monthly_emi",
            "cheque_bounces_6m",
            "gst_sales_annual",
            "bank_deposits_annual",
            "sources",
        ):
            self.assertIn(field, required)
        source_req = EXTRACTION_JSON_SCHEMA["properties"]["sources"]["required"]
        self.assertEqual(len(source_req), 5)

    def test_no_api_key_uses_synthetic_fallback_and_scores_cleanly(self) -> None:
        files = [
            ("bank_statement.pdf", "application/pdf", b"%PDF-1.4 fake"),
            ("gstr3b_2026.pdf", "application/pdf", b"%PDF-1.4 fake"),
            ("upi_export.csv", "text/csv", b"date,amount\n2026-01-01,1000"),
        ]
        with patch.dict(os.environ, {}, clear=True):
            res = extract_financials(files)
        self.assertEqual(res["mode"], "synthetic_fallback")
        self.assertTrue(res["is_synthetic"])
        extracted = res["extracted"]
        self.assertIn("sources", extracted)
        for v in extracted["sources"].values():
            self.assertIn("p.", v)
        scored = score_business(extracted)
        self.assertEqual(scored["total_score"], 88)

    def test_fallback_detects_hold_demo_filename(self) -> None:
        files = [("quickdeals_gst_mismatch.pdf", "application/pdf", b"%PDF-1.4 fake")]
        with patch.dict(os.environ, {}, clear=True):
            res = extract_financials(files)
        scored = score_business(res["extracted"])
        self.assertEqual(scored["total_score"], 62)
        self.assertTrue(scored["held"])
        self.assertIsNone(scored["loan_recommendation"])


class TestGeminiMemo(unittest.TestCase):
    def test_memo_schema_has_all_three_languages(self) -> None:
        langs = MEMO_JSON_SCHEMA["properties"]["owner_explanations"]["required"]
        self.assertEqual(set(langs), {"en", "hi", "te"})

    def test_kirana_memo_uses_exact_engine_output(self) -> None:
        biz = get_demo_by_id("sri-lakshmi-kirana")
        assert biz is not None
        engine_out = score_business(biz)
        with patch.dict(os.environ, {}, clear=True):
            memo = generate_credit_memo(engine_out)
        self.assertEqual(memo["mode"], "synthetic_fallback")
        self.assertIn("88/100", memo["officer_memo"])
        self.assertIn("Rs 14.9 lakh", memo["officer_memo"])
        self.assertIn("36 months", memo["officer_memo"])
        self.assertIn("14%", memo["officer_memo"])
        exp = memo["owner_explanations"]
        self.assertTrue(any("\u0900" <= ch <= "\u097f" for ch in exp["hi"]))
        self.assertTrue(any("\u0c00" <= ch <= "\u0c7f" for ch in exp["te"]))
        self.assertIn("Rs 14.9 lakh", exp["en"])

    def test_quickdeals_held_memo_has_no_loan_offer_and_flag_disclaimer(self) -> None:
        biz = get_demo_by_id("quickdeals-wholesale")
        assert biz is not None
        engine_out = score_business(biz)
        with patch.dict(os.environ, {}, clear=True):
            memo = generate_credit_memo(engine_out)
        self.assertIn("HOLD", memo["officer_memo"])
        self.assertIn("44%", memo["officer_memo"])
        self.assertIn("NOT proof of fraud", memo["officer_memo"])
        self.assertIn("No loan recommendation", memo["officer_memo"])
        exp = memo["owner_explanations"]
        self.assertIn("HOLD", exp["en"])
        self.assertIn("HOLD", exp["hi"])
        self.assertIn("HOLD", exp["te"])


if __name__ == "__main__":
    unittest.main()
