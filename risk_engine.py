"""Deterministic Python risk engine for EasyLoan AI.

IMPORTANT:
- All scoring, HOLD decisions, and loan recommendations MUST run here in pure Python.
- An LLM is never allowed to compute, modify, or override scores or loan eligibility.
"""

from __future__ import annotations

import math
import statistics
from typing import Any, Dict, List, Optional

ANNUAL_INTEREST_RATE = 0.14  # Illustrative 14% p.a.
HOLD_MISMATCH_THRESHOLD_PCT = 25.0
SAFE_SURPLUS_UTILIZATION = 0.50  # Max EMI = 50% of verified monthly surplus
LOAN_ROUNDING_STEP = 10_000  # Round down to nearest Rs 10,000

WEIGHTS = {
    "cashflow_stability": 25,
    "repayment_capacity": 25,
    "customer_concentration": 20,
    "banking_discipline": 15,
    "documentation_integrity": 15,
}


def _compute_cv(values: List[float]) -> float:
    clean = [float(v) for v in values if v is not None]
    if len(clean) < 2:
        return 0.0
    mean = statistics.mean(clean)
    if mean <= 0:
        return 1.0
    return statistics.pstdev(clean) / mean


def _score_cashflow_stability(data: Dict[str, Any]) -> Dict[str, Any]:
    monthly_inflows = data.get("monthly_inflows") or []
    months_analyzed = int(data.get("months_analyzed") or len(monthly_inflows) or 6)
    positive_months = int(data.get("positive_cashflow_months", months_analyzed))

    if monthly_inflows and "inflow_volatility_cv" not in data:
        cv = _compute_cv(monthly_inflows)
    else:
        cv = float(data.get("inflow_volatility_cv", 0.25))

    if cv <= 0.12:
        cv_pts = 15
    elif cv <= 0.20:
        cv_pts = 13
    elif cv <= 0.28:
        cv_pts = 10
    elif cv <= 0.36:
        cv_pts = 7
    elif cv <= 0.45:
        cv_pts = 4
    else:
        cv_pts = 2

    reg_ratio = max(0.0, min(1.0, positive_months / max(months_analyzed, 1)))
    reg_pts = round(reg_ratio * 10)
    score = max(0, min(WEIGHTS["cashflow_stability"], cv_pts + reg_pts))

    return {
        "key": "cashflow_stability",
        "label": "Cashflow Stability",
        "score": score,
        "max_score": WEIGHTS["cashflow_stability"],
        "metrics": {
            "inflow_volatility_cv": round(cv, 3),
            "positive_cashflow_months": positive_months,
            "months_analyzed": months_analyzed,
        },
        "source_page": data.get("sources", {}).get("cashflow_stability", "Bank Statement p.1"),
    }


def _score_repayment_capacity(data: Dict[str, Any]) -> Dict[str, Any]:
    avg_inflow = float(data.get("avg_monthly_inflow", 0.0))
    avg_outflow = float(data.get("avg_monthly_outflow", 0.0))
    existing_emi = float(data.get("existing_monthly_emi", 0.0))

    raw_surplus = avg_inflow - avg_outflow - existing_emi
    verified_surplus = max(0.0, raw_surplus)

    if avg_inflow <= 0 or avg_inflow <= avg_outflow:
        score = 0
        surplus_margin_pct = 0.0
        emi_ratio_pct = 100.0 if existing_emi > 0 else 0.0
    else:
        surplus_margin_pct = (verified_surplus / avg_inflow) * 100.0
        emi_ratio_pct = (existing_emi / avg_inflow) * 100.0

        if surplus_margin_pct >= 18.0:
            surplus_pts = 15
        elif surplus_margin_pct >= 14.0:
            surplus_pts = 12
        elif surplus_margin_pct >= 10.0:
            surplus_pts = 9
        elif surplus_margin_pct >= 6.0:
            surplus_pts = 6
        elif surplus_margin_pct >= 3.0:
            surplus_pts = 3
        else:
            surplus_pts = 1

        if emi_ratio_pct <= 10.0:
            emi_pts = 10
        elif emi_ratio_pct <= 18.0:
            emi_pts = 8
        elif emi_ratio_pct <= 25.0:
            emi_pts = 6
        elif emi_ratio_pct <= 35.0:
            emi_pts = 3
        else:
            emi_pts = 1

        score = max(0, min(WEIGHTS["repayment_capacity"], surplus_pts + emi_pts))

    return {
        "key": "repayment_capacity",
        "label": "Repayment Capacity",
        "score": score,
        "max_score": WEIGHTS["repayment_capacity"],
        "metrics": {
            "avg_monthly_inflow": round(avg_inflow, 2),
            "avg_monthly_outflow": round(avg_outflow, 2),
            "existing_monthly_emi": round(existing_emi, 2),
            "verified_monthly_surplus": round(verified_surplus, 2),
            "surplus_margin_pct": round(surplus_margin_pct, 2),
            "existing_emi_ratio_pct": round(emi_ratio_pct, 2),
        },
        "source_page": data.get("sources", {}).get("repayment_capacity", "Bank Statement p.2"),
    }


def _score_customer_concentration(data: Dict[str, Any]) -> Dict[str, Any]:
    top_1 = float(data.get("top_customer_share_pct", 30.0))
    top_3 = float(data.get("top_3_customers_share_pct", max(top_1, 55.0)))

    if top_1 <= 15.0:
        t1_pts = 12
    elif top_1 <= 25.0:
        t1_pts = 10
    elif top_1 <= 35.0:
        t1_pts = 8
    elif top_1 <= 45.0:
        t1_pts = 6
    elif top_1 <= 60.0:
        t1_pts = 3
    else:
        t1_pts = 1

    if top_3 <= 35.0:
        t3_pts = 8
    elif top_3 <= 50.0:
        t3_pts = 6
    elif top_3 <= 65.0:
        t3_pts = 4
    elif top_3 <= 80.0:
        t3_pts = 2
    else:
        t3_pts = 1

    score = max(0, min(WEIGHTS["customer_concentration"], t1_pts + t3_pts))

    return {
        "key": "customer_concentration",
        "label": "Customer Concentration",
        "score": score,
        "max_score": WEIGHTS["customer_concentration"],
        "metrics": {
            "top_customer_share_pct": round(top_1, 2),
            "top_3_customers_share_pct": round(top_3, 2),
        },
        "source_page": data.get("sources", {}).get("customer_concentration", "UPI Export p.1"),
    }


def _score_banking_discipline(data: Dict[str, Any]) -> Dict[str, Any]:
    bounces = int(data.get("cheque_bounces_6m", 0))
    avg_balance = float(data.get("avg_monthly_balance", 0.0))
    avg_outflow = float(data.get("avg_monthly_outflow", 1.0))

    if bounces <= 0:
        bounce_pts = 10
    elif bounces == 1:
        bounce_pts = 7
    elif bounces == 2:
        bounce_pts = 4
    elif bounces == 3:
        bounce_pts = 2
    else:
        bounce_pts = 0

    balance_coverage = avg_balance / max(avg_outflow, 1.0)
    if balance_coverage >= 0.35:
        bal_pts = 5
    elif balance_coverage >= 0.20:
        bal_pts = 4
    elif balance_coverage >= 0.12:
        bal_pts = 3
    elif balance_coverage >= 0.06:
        bal_pts = 2
    elif avg_balance > 0:
        bal_pts = 1
    else:
        bal_pts = 0

    score = max(0, min(WEIGHTS["banking_discipline"], bounce_pts + bal_pts))

    return {
        "key": "banking_discipline",
        "label": "Banking Discipline",
        "score": score,
        "max_score": WEIGHTS["banking_discipline"],
        "metrics": {
            "cheque_bounces_6m": bounces,
            "avg_monthly_balance": round(avg_balance, 2),
            "balance_coverage_ratio": round(balance_coverage, 3),
        },
        "source_page": data.get("sources", {}).get("banking_discipline", "Bank Statement p.3"),
    }


def _score_documentation_integrity(data: Dict[str, Any]) -> Dict[str, Any]:
    gst_sales = float(data.get("gst_sales_annual", 0.0))
    bank_deposits = float(data.get("bank_deposits_annual", 0.0))
    docs_submitted = int(data.get("docs_submitted_count", 0))
    tampering_flags = int(data.get("pdf_tampering_flags", 0))

    if gst_sales > 0 and bank_deposits > 0:
        mismatch_pct = (abs(gst_sales - bank_deposits) / max(gst_sales, bank_deposits)) * 100.0
    elif gst_sales > 0 or bank_deposits > 0:
        mismatch_pct = 100.0
    else:
        mismatch_pct = 0.0

    if mismatch_pct <= 5.0:
        recon_pts = 9
    elif mismatch_pct <= 10.0:
        recon_pts = 7
    elif mismatch_pct <= 15.0:
        recon_pts = 5
    elif mismatch_pct <= 25.0:
        recon_pts = 3
    else:
        recon_pts = 1

    if docs_submitted >= 3:
        doc_pts = 6
    elif docs_submitted == 2:
        doc_pts = 4
    elif docs_submitted == 1:
        doc_pts = 2
    else:
        doc_pts = 0

    raw_score = recon_pts + doc_pts - (tampering_flags * 4)
    score = max(0, min(WEIGHTS["documentation_integrity"], raw_score))

    hold_triggered = gst_sales > 0 and bank_deposits > 0 and mismatch_pct > HOLD_MISMATCH_THRESHOLD_PCT

    return {
        "key": "documentation_integrity",
        "label": "Documentation & Fraud Check",
        "score": score,
        "max_score": WEIGHTS["documentation_integrity"],
        "hold_triggered": hold_triggered,
        "metrics": {
            "gst_sales_annual": round(gst_sales, 2),
            "bank_deposits_annual": round(bank_deposits, 2),
            "gst_bank_mismatch_pct": round(mismatch_pct, 1),
            "docs_submitted_count": docs_submitted,
            "pdf_tampering_flags": tampering_flags,
        },
        "source_page": data.get("sources", {}).get("documentation_integrity", "GST Return p.1 & Bank Statement p.1"),
    }


def _tenure_for_score(total_score: int) -> Optional[int]:
    if total_score >= 75:
        return 36
    if total_score >= 55:
        return 24
    if total_score >= 40:
        return 18
    return None


def _risk_band_for_score(total_score: int) -> str:
    if total_score >= 75:
        return "LOW"
    if total_score >= 55:
        return "MEDIUM"
    if total_score >= 40:
        return "HIGH"
    return "VERY_HIGH"


def _compute_emi(principal: float, annual_rate: float, tenure_months: int) -> float:
    if principal <= 0 or tenure_months <= 0:
        return 0.0
    r = annual_rate / 12.0
    factor = math.pow(1.0 + r, tenure_months)
    return principal * (r * factor) / (factor - 1.0)


def _max_principal_from_emi(safe_emi: float, annual_rate: float, tenure_months: int) -> float:
    if safe_emi <= 0 or tenure_months <= 0:
        return 0.0
    r = annual_rate / 12.0
    pv = safe_emi * (1.0 - math.pow(1.0 + r, -tenure_months)) / r
    return float(math.floor(pv / LOAN_ROUNDING_STEP) * LOAN_ROUNDING_STEP)


def format_inr(amount: float) -> str:
    """Format a number in Indian rupee style (e.g. Rs 14.9 lakh or Rs 80,000)."""
    val = int(round(amount))
    if val >= 100_000:
        lakhs = val / 100_000.0
        return f"Rs {lakhs:.1f} lakh"
    s = str(val)
    if len(s) > 3:
        last3 = s[-3:]
        rest = s[:-3]
        parts = []
        while len(rest) > 2:
            parts.append(rest[-2:])
            rest = rest[:-2]
        if rest:
            parts.append(rest)
        s = ",".join(reversed(parts)) + "," + last3
    return f"Rs {s}"


def score_business(data: Dict[str, Any]) -> Dict[str, Any]:
    """Score a small business application deterministically (0-100).

    Returns factor breakdown, total score, status (APPROVED / CONDITIONAL / DECLINED / HOLD),
    and loan recommendation (None/ineligible whenever HOLD or score < 40).
    """
    factors = [
        _score_cashflow_stability(data),
        _score_repayment_capacity(data),
        _score_customer_concentration(data),
        _score_banking_discipline(data),
        _score_documentation_integrity(data),
    ]

    total_score = sum(f["score"] for f in factors)
    doc_factor = factors[-1]
    mismatch_pct = doc_factor["metrics"]["gst_bank_mismatch_pct"]
    hold_triggered = bool(doc_factor.pop("hold_triggered", False))
    verified_surplus = factors[1]["metrics"]["verified_monthly_surplus"]
    tenure_months = _tenure_for_score(total_score)
    risk_band = _risk_band_for_score(total_score)

    flags: List[str] = []
    if hold_triggered:
        flags.append(
            f"GST sales vs bank deposits mismatch is {round(mismatch_pct)}% "
            f"(above {int(HOLD_MISMATCH_THRESHOLD_PCT)}% threshold). "
            "Flagged for verification — NOT proof of fraud."
        )
    if doc_factor["metrics"]["pdf_tampering_flags"] > 0:
        flags.append(
            f"{doc_factor['metrics']['pdf_tampering_flags']} document metadata/tampering "
            "alert(s) detected; manual review advised."
        )
    if factors[3]["metrics"]["cheque_bounces_6m"] >= 2:
        flags.append(
            f"{factors[3]['metrics']['cheque_bounces_6m']} cheque/NACH bounce(s) in the last 6 months."
        )

    if hold_triggered:
        status = "HOLD"
        decision_summary = (
            f"HOLD for verification: GST sales ({format_inr(doc_factor['metrics']['gst_sales_annual'])}) "
            f"vs bank deposits ({format_inr(doc_factor['metrics']['bank_deposits_annual'])}) show a "
            f"{round(mismatch_pct)}% mismatch (above {int(HOLD_MISMATCH_THRESHOLD_PCT)}%). "
            "This is a verification flag, not proof of fraud. No loan recommendation is issued while held."
        )
        loan_recommendation: Optional[Dict[str, Any]] = None
    elif tenure_months is None:
        status = "DECLINED"
        decision_summary = (
            f"Score {total_score}/100 is below the minimum threshold (40) for an automated offer."
        )
        loan_recommendation = None
    else:
        safe_emi = verified_surplus * SAFE_SURPLUS_UTILIZATION
        recommended_amount = _max_principal_from_emi(safe_emi, ANNUAL_INTEREST_RATE, tenure_months)
        if recommended_amount <= 0:
            status = "DECLINED"
            decision_summary = "Verified monthly surplus is insufficient to support an affordable EMI."
            loan_recommendation = None
        else:
            emi = round(_compute_emi(recommended_amount, ANNUAL_INTEREST_RATE, tenure_months))
            status = "APPROVED" if total_score >= 75 else "CONDITIONAL"
            decision_summary = (
                f"{status}: Eligible for up to {format_inr(recommended_amount)} over "
                f"{tenure_months} months at illustrative {int(ANNUAL_INTEREST_RATE * 100)}% p.a. "
                f"(estimated EMI {format_inr(emi)}/month)."
            )
            loan_recommendation = {
                "eligible": True,
                "recommended_amount": int(recommended_amount),
                "recommended_amount_display": format_inr(recommended_amount),
                "tenure_months": tenure_months,
                "annual_interest_rate_pct": round(ANNUAL_INTEREST_RATE * 100.0, 2),
                "interest_rate_note": "Illustrative 14% p.a. reducing balance",
                "safe_emi_cap": round(safe_emi),
                "estimated_monthly_emi": int(emi),
                "verified_monthly_surplus": round(verified_surplus),
            }

    return {
        "business_name": data.get("business_name", "Unnamed Business"),
        "sector": data.get("sector", "General MSME"),
        "location": data.get("location", "India"),
        "is_synthetic": bool(data.get("is_synthetic", False)),
        "total_score": total_score,
        "max_score": 100,
        "risk_band": risk_band,
        "status": status,
        "held": hold_triggered,
        "gst_bank_mismatch_pct": round(mismatch_pct, 1),
        "decision_summary": decision_summary,
        "flags": flags,
        "factors": factors,
        "loan_recommendation": loan_recommendation,
        "weights": WEIGHTS,
    }
