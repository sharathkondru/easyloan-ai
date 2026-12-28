"""Unit tests for the deterministic EasyLoan AI risk engine."""

from __future__ import annotations

import unittest

from demo_data import get_demo_by_id, list_demos
from risk_engine import WEIGHTS, score_business


class TestRiskEngine(unittest.TestCase):
    def test_weights_sum_to_100(self) -> None:
        self.assertEqual(sum(WEIGHTS.values()), 100)
        self.assertEqual(WEIGHTS["cashflow_stability"], 25)
        self.assertEqual(WEIGHTS["repayment_capacity"], 25)
        self.assertEqual(WEIGHTS["customer_concentration"], 20)
        self.assertEqual(WEIGHTS["banking_discipline"], 15)
        self.assertEqual(WEIGHTS["documentation_integrity"], 15)

    def test_all_five_demos_present_and_synthetic(self) -> None:
        demos = list_demos()
        self.assertEqual(len(demos), 5)
        for d in demos:
            self.assertTrue(d["is_synthetic"])

    def test_sri_lakshmi_kirana_score_and_offer(self) -> None:
        biz = get_demo_by_id("sri-lakshmi-kirana")
        assert biz is not None
        res = score_business(biz)
        self.assertEqual(res["total_score"], 88)
        self.assertEqual(res["status"], "APPROVED")
        self.assertFalse(res["held"])
        rec = res["loan_recommendation"]
        self.assertIsNotNone(rec)
        self.assertEqual(rec["recommended_amount"], 1_490_000)
        self.assertEqual(rec["recommended_amount_display"], "Rs 14.9 lakh")
        self.assertEqual(rec["tenure_months"], 36)
        self.assertEqual(rec["annual_interest_rate_pct"], 14.0)

    def test_ananya_textiles_score_and_tenure(self) -> None:
        biz = get_demo_by_id("ananya-textiles")
        assert biz is not None
        res = score_business(biz)
        self.assertEqual(res["total_score"], 68)
        self.assertEqual(res["status"], "CONDITIONAL")
        self.assertFalse(res["held"])
        self.assertEqual(res["loan_recommendation"]["tenure_months"], 24)

    def test_city_mobile_accessories_score_and_tenure(self) -> None:
        biz = get_demo_by_id("city-mobile-accessories")
        assert biz is not None
        res = score_business(biz)
        self.assertEqual(res["total_score"], 64)
        self.assertEqual(res["status"], "CONDITIONAL")
        self.assertFalse(res["held"])
        self.assertEqual(res["loan_recommendation"]["tenure_months"], 24)

    def test_ravi_traders_score_and_offer(self) -> None:
        biz = get_demo_by_id("ravi-traders")
        assert biz is not None
        res = score_business(biz)
        self.assertEqual(res["total_score"], 41)
        self.assertEqual(res["status"], "CONDITIONAL")
        self.assertFalse(res["held"])
        rec = res["loan_recommendation"]
        self.assertIsNotNone(rec)
        self.assertEqual(rec["recommended_amount"], 80_000)
        self.assertEqual(rec["recommended_amount_display"], "Rs 80,000")
        self.assertEqual(rec["tenure_months"], 18)

    def test_quickdeals_wholesale_held_with_44_pct_mismatch(self) -> None:
        biz = get_demo_by_id("quickdeals-wholesale")
        assert biz is not None
        res = score_business(biz)
        self.assertEqual(res["total_score"], 62)
        self.assertTrue(res["held"])
        self.assertEqual(res["status"], "HOLD")
        self.assertEqual(round(res["gst_bank_mismatch_pct"]), 44)
        self.assertIsNone(res["loan_recommendation"])
        self.assertIn("not proof of fraud", res["decision_summary"].lower())

    def test_score_below_40_is_declined(self) -> None:
        biz = {
            "business_name": "Test Low Score",
            "inflow_volatility_cv": 0.60,
            "positive_cashflow_months": 1,
            "months_analyzed": 6,
            "avg_monthly_inflow": 100_000,
            "avg_monthly_outflow": 95_000,
            "existing_monthly_emi": 20_000,
            "top_customer_share_pct": 85,
            "top_3_customers_share_pct": 98,
            "cheque_bounces_6m": 5,
            "avg_monthly_balance": 1_000,
            "gst_sales_annual": 1_200_000,
            "bank_deposits_annual": 1_180_000,
            "docs_submitted_count": 1,
            "pdf_tampering_flags": 1,
        }
        res = score_business(biz)
        self.assertLess(res["total_score"], 40)
        self.assertEqual(res["status"], "DECLINED")
        self.assertIsNone(res["loan_recommendation"])

    def test_mismatch_at_exactly_25_pct_is_not_held(self) -> None:
        biz = get_demo_by_id("sri-lakshmi-kirana")
        assert biz is not None
        biz["gst_sales_annual"] = 10_000_000
        biz["bank_deposits_annual"] = 7_500_000  # exactly 25.0%
        res = score_business(biz)
        self.assertFalse(res["held"])
        self.assertIsNotNone(res["loan_recommendation"])

    def test_mismatch_just_above_25_pct_is_held(self) -> None:
        biz = get_demo_by_id("sri-lakshmi-kirana")
        assert biz is not None
        biz["gst_sales_annual"] = 10_000_000
        biz["bank_deposits_annual"] = 7_490_000  # 25.1%
        res = score_business(biz)
        self.assertTrue(res["held"])
        self.assertEqual(res["status"], "HOLD")
        self.assertIsNone(res["loan_recommendation"])

    def test_every_factor_includes_source_page(self) -> None:
        for biz in list_demos():
            res = score_business(biz)
            self.assertEqual(len(res["factors"]), 5)
            for factor in res["factors"]:
                self.assertIn("source_page", factor)
                self.assertTrue(bool(factor["source_page"]))


if __name__ == "__main__":
    unittest.main()
