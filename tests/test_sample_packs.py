"""Verification tests for all 6 downloadable synthetic sample PDF packs."""

from __future__ import annotations

import os
import unittest
from unittest.mock import patch

from gemini_client import extract_financials
from generate_samples import FOOTER_TEXT, SAMPLE_DIR, SAMPLE_PACK_CATALOG
from risk_engine import score_business


class TestSampleDocumentPacks(unittest.TestCase):
    def test_all_six_sample_pdfs_exist_and_carry_footer(self) -> None:
        self.assertEqual(len(SAMPLE_PACK_CATALOG), 6)
        for entry in SAMPLE_PACK_CATALOG:
            path = SAMPLE_DIR / entry["filename"]
            self.assertTrue(path.exists(), f"Missing sample PDF: {path}")
            raw = path.read_bytes()
            self.assertTrue(raw.startswith(b"%PDF-1.4"))
            # 3 pages -> footer must appear 3 times
            self.assertEqual(raw.count(FOOTER_TEXT.encode("latin-1")), 3, entry["filename"])

    def test_every_sample_pack_reproduces_exact_score_in_fallback_mode(self) -> None:
        expected = {
            "sri_lakshmi_kirana_pack.pdf": (88, "APPROVED", False, "Rs 14.9 lakh", 36),
            "ananya_textiles_pack.pdf": (68, "CONDITIONAL", False, "Rs 5.4 lakh", 24),
            "city_mobile_accessories_pack.pdf": (64, "CONDITIONAL", False, "Rs 3.9 lakh", 24),
            "ravi_traders_pack.pdf": (41, "CONDITIONAL", False, "Rs 80,000", 18),
            "quickdeals_wholesale_pack.pdf": (62, "HOLD", True, None, None),
            "kaveri_agro_pack.pdf": (92, "APPROVED", False, "Rs 13.0 lakh", 36),
        }
        with patch.dict(os.environ, {}, clear=True):
            for fname, (score, status, held, offer_disp, tenure) in expected.items():
                raw = (SAMPLE_DIR / fname).read_bytes()
                ext = extract_financials([(fname, "application/pdf", raw)])
                self.assertEqual(ext["mode"], "synthetic_fallback")
                scored = score_business(ext["extracted"])
                self.assertEqual(scored["total_score"], score, fname)
                self.assertEqual(scored["status"], status, fname)
                self.assertEqual(scored["held"], held, fname)
                if held:
                    self.assertIsNone(scored["loan_recommendation"], fname)
                else:
                    self.assertEqual(scored["loan_recommendation"]["recommended_amount_display"], offer_disp, fname)
                    self.assertEqual(scored["loan_recommendation"]["tenure_months"], tenure, fname)


if __name__ == "__main__":
    unittest.main()
