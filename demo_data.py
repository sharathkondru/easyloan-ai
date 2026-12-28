"""Five labelled SYNTHETIC demo businesses for EasyLoan AI.

All figures are completely fictional and generated for demonstration only.
Exact expected scores from risk_engine.score_business():
  1. Sri Lakshmi Kirana      -> 88 (Rs 14.9 lakh / 36m)
  2. Ananya Textiles         -> 68 (24m)
  3. City Mobile Accessories -> 64 (24m)
  4. Ravi Traders            -> 41 (Rs 80,000 / 18m)
  5. QuickDeals Wholesale    -> 62 but HELD (GST Rs 55L vs bank Rs 31L, 44% mismatch)
"""

from __future__ import annotations

from copy import deepcopy
from typing import Dict, List, Optional

DEMO_BUSINESSES: List[Dict] = [
    {
        "id": "sri-lakshmi-kirana",
        "business_name": "Sri Lakshmi Kirana",
        "owner_name": "Lakshmi Narayana Rao",
        "sector": "Grocery & FMCG Retail",
        "location": "Hyderabad, Telangana",
        "is_synthetic": True,
        "label": "SYNTHETIC DEMO",
        "short_note": "Strong cashflows, zero cheque bounces, clean GST-to-bank match.",
        "months_analyzed": 6,
        "positive_cashflow_months": 6,
        "inflow_volatility_cv": 0.13,
        "monthly_inflows": [510000, 620000, 560000, 690000, 520000, 580000],
        "avg_monthly_inflow": 580000,
        "avg_monthly_outflow": 460000,
        "existing_monthly_emi": 18000,
        "top_customer_share_pct": 18,
        "top_3_customers_share_pct": 38,
        "cheque_bounces_6m": 0,
        "avg_monthly_balance": 140000,
        "gst_sales_annual": 7450000,
        "bank_deposits_annual": 6960000,
        "docs_submitted_count": 3,
        "documents": ["bank_statement.pdf", "gstr3b_fy26.pdf", "upi_settlements.csv"],
        "pdf_tampering_flags": 0,
        "sources": {
            "cashflow_stability": "bank_statement.pdf, p.1-2",
            "repayment_capacity": "bank_statement.pdf, p.2-3",
            "customer_concentration": "upi_settlements.csv, p.1",
            "banking_discipline": "bank_statement.pdf, p.4",
            "documentation_integrity": "gstr3b_fy26.pdf, p.1 & bank_statement.pdf, p.1",
        },
    },
    {
        "id": "ananya-textiles",
        "business_name": "Ananya Textiles",
        "owner_name": "Ananya Reddy",
        "sector": "Apparel & Saree Boutique",
        "location": "Vijayawada, Andhra Pradesh",
        "is_synthetic": True,
        "label": "SYNTHETIC DEMO",
        "short_note": "Healthy festive sales with moderate seasonality; UPI export pending.",
        "months_analyzed": 6,
        "positive_cashflow_months": 5,
        "inflow_volatility_cv": 0.24,
        "monthly_inflows": [320000, 540000, 390000, 480000, 310000, 480000],
        "avg_monthly_inflow": 420000,
        "avg_monthly_outflow": 320000,
        "existing_monthly_emi": 48000,
        "top_customer_share_pct": 28,
        "top_3_customers_share_pct": 58,
        "cheque_bounces_6m": 1,
        "avg_monthly_balance": 45000,
        "gst_sales_annual": 5400000,
        "bank_deposits_annual": 5040000,
        "docs_submitted_count": 2,
        "documents": ["bank_statement.pdf", "gstr3b_fy26.pdf"],
        "pdf_tampering_flags": 0,
        "sources": {
            "cashflow_stability": "bank_statement.pdf, p.1-2",
            "repayment_capacity": "bank_statement.pdf, p.3",
            "customer_concentration": "bank_statement.pdf, p.4",
            "banking_discipline": "bank_statement.pdf, p.5",
            "documentation_integrity": "gstr3b_fy26.pdf, p.1 & bank_statement.pdf, p.1",
        },
    },
    {
        "id": "city-mobile-accessories",
        "business_name": "City Mobile Accessories",
        "owner_name": "Imran Shaik",
        "sector": "Electronics Retail & Wholesale",
        "location": "Warangal, Telangana",
        "is_synthetic": True,
        "label": "SYNTHETIC DEMO",
        "short_note": "Steady demand but concentrated around top 3 sub-dealers.",
        "months_analyzed": 6,
        "positive_cashflow_months": 5,
        "inflow_volatility_cv": 0.22,
        "monthly_inflows": [290000, 420000, 350000, 410000, 280000, 410000],
        "avg_monthly_inflow": 360000,
        "avg_monthly_outflow": 280000,
        "existing_monthly_emi": 42000,
        "top_customer_share_pct": 38,
        "top_3_customers_share_pct": 68,
        "cheque_bounces_6m": 1,
        "avg_monthly_balance": 40000,
        "gst_sales_annual": 4850000,
        "bank_deposits_annual": 4320000,
        "docs_submitted_count": 3,
        "documents": ["bank_statement.pdf", "gstr3b_fy26.pdf", "upi_settlements.csv"],
        "pdf_tampering_flags": 0,
        "sources": {
            "cashflow_stability": "bank_statement.pdf, p.1-2",
            "repayment_capacity": "bank_statement.pdf, p.2",
            "customer_concentration": "upi_settlements.csv, p.1",
            "banking_discipline": "bank_statement.pdf, p.3",
            "documentation_integrity": "gstr3b_fy26.pdf, p.2 & bank_statement.pdf, p.1",
        },
    },
    {
        "id": "ravi-traders",
        "business_name": "Ravi Traders",
        "owner_name": "Ravi Kumar",
        "sector": "Hardware & Building Supplies",
        "location": "Guntur, Andhra Pradesh",
        "is_synthetic": True,
        "label": "SYNTHETIC DEMO",
        "short_note": "Thin monthly surplus after existing EMIs; 2 cheque bounces.",
        "months_analyzed": 6,
        "positive_cashflow_months": 4,
        "inflow_volatility_cv": 0.34,
        "monthly_inflows": [140000, 290000, 180000, 310000, 150000, 280000],
        "avg_monthly_inflow": 225000,
        "avg_monthly_outflow": 155000,
        "existing_monthly_emi": 60000,
        "top_customer_share_pct": 48,
        "top_3_customers_share_pct": 76,
        "cheque_bounces_6m": 2,
        "avg_monthly_balance": 20000,
        "gst_sales_annual": 3080000,
        "bank_deposits_annual": 2700000,
        "docs_submitted_count": 2,
        "documents": ["bank_statement.pdf", "gstr3b_fy26.pdf"],
        "pdf_tampering_flags": 0,
        "sources": {
            "cashflow_stability": "bank_statement.pdf, p.1-2",
            "repayment_capacity": "bank_statement.pdf, p.2-3",
            "customer_concentration": "bank_statement.pdf, p.4",
            "banking_discipline": "bank_statement.pdf, p.5",
            "documentation_integrity": "gstr3b_fy26.pdf, p.1 & bank_statement.pdf, p.1",
        },
    },
    {
        "id": "quickdeals-wholesale",
        "business_name": "QuickDeals Wholesale",
        "owner_name": "Srinivas Prasad",
        "sector": "FMCG Distribution",
        "location": "Visakhapatnam, Andhra Pradesh",
        "is_synthetic": True,
        "label": "SYNTHETIC DEMO",
        "short_note": "HELD: GST Rs 55L vs bank Rs 31L (44% mismatch). Verification required.",
        "months_analyzed": 6,
        "positive_cashflow_months": 5,
        "inflow_volatility_cv": 0.21,
        "monthly_inflows": [210000, 315000, 240000, 310000, 205000, 270000],
        "avg_monthly_inflow": 258333,
        "avg_monthly_outflow": 192000,
        "existing_monthly_emi": 24000,
        "top_customer_share_pct": 40,
        "top_3_customers_share_pct": 70,
        "cheque_bounces_6m": 1,
        "avg_monthly_balance": 20000,
        "gst_sales_annual": 5500000,
        "bank_deposits_annual": 3100000,
        "docs_submitted_count": 2,
        "documents": ["bank_statement.pdf", "gstr3b_fy26.pdf"],
        "pdf_tampering_flags": 0,
        "sources": {
            "cashflow_stability": "bank_statement.pdf, p.1-2",
            "repayment_capacity": "bank_statement.pdf, p.2",
            "customer_concentration": "bank_statement.pdf, p.3",
            "banking_discipline": "bank_statement.pdf, p.4",
            "documentation_integrity": "gstr3b_fy26.pdf, p.1 & bank_statement.pdf, p.1",
        },
    },
]


def list_demos() -> List[Dict]:
    """Return deep copies of all synthetic demo businesses."""
    return deepcopy(DEMO_BUSINESSES)


def get_demo_by_id(demo_id: str) -> Optional[Dict]:
    """Look up a synthetic demo business by slug id."""
    for biz in DEMO_BUSINESSES:
        if biz["id"] == demo_id:
            return deepcopy(biz)
    return None
