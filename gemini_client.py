"""Gemini API integration for EasyLoan AI.

- Reads GEMINI_API_KEY ONLY from environment (never hardcoded).
- Reads GEMINI_MODEL from environment, defaulting to 'gemini-3.8-flash'.
- Works fully with NO API key using deterministic synthetic fallbacks.
- Extraction extracts raw financial facts + source_page citations ONLY;
  scoring and loan decisions are performed exclusively by risk_engine.py.
"""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from demo_data import get_demo_by_id

DEFAULT_GEMINI_MODEL = "gemini-3.8-flash"

# Strict JSON Schema for structured document extraction with page citations
EXTRACTION_JSON_SCHEMA: Dict[str, Any] = {
    "type": "object",
    "properties": {
        "business_name": {"type": "string"},
        "sector": {"type": "string"},
        "location": {"type": "string"},
        "months_analyzed": {"type": "integer"},
        "positive_cashflow_months": {"type": "integer"},
        "monthly_inflows": {
            "type": "array",
            "items": {"type": "number"},
        },
        "inflow_volatility_cv": {"type": "number"},
        "avg_monthly_inflow": {"type": "number"},
        "avg_monthly_outflow": {"type": "number"},
        "existing_monthly_emi": {"type": "number"},
        "top_customer_share_pct": {"type": "number"},
        "top_3_customers_share_pct": {"type": "number"},
        "cheque_bounces_6m": {"type": "integer"},
        "avg_monthly_balance": {"type": "number"},
        "gst_sales_annual": {"type": "number"},
        "bank_deposits_annual": {"type": "number"},
        "docs_submitted_count": {"type": "integer"},
        "pdf_tampering_flags": {"type": "integer"},
        "sources": {
            "type": "object",
            "properties": {
                "cashflow_stability": {"type": "string"},
                "repayment_capacity": {"type": "string"},
                "customer_concentration": {"type": "string"},
                "banking_discipline": {"type": "string"},
                "documentation_integrity": {"type": "string"},
            },
            "required": [
                "cashflow_stability",
                "repayment_capacity",
                "customer_concentration",
                "banking_discipline",
                "documentation_integrity",
            ],
        },
    },
    "required": [
        "business_name",
        "months_analyzed",
        "positive_cashflow_months",
        "avg_monthly_inflow",
        "avg_monthly_outflow",
        "existing_monthly_emi",
        "top_customer_share_pct",
        "top_3_customers_share_pct",
        "cheque_bounces_6m",
        "avg_monthly_balance",
        "gst_sales_annual",
        "bank_deposits_annual",
        "docs_submitted_count",
        "sources",
    ],
}

EXTRACTION_SYSTEM_PROMPT = """You are a financial document extraction assistant for Indian MSME underwriting.
Extract ONLY factual figures observed in the uploaded bank statement PDF(s), GST return(s), and/or UPI export(s).
Rules:
1. Return strictly valid JSON matching the provided schema.
2. NEVER assign a credit score, risk band, approval, rejection, or loan amount.
3. For EVERY key in `sources`, provide an exact citation string containing filename and page number (e.g. "bank_statement.pdf, p.2").
4. Extract cash flows (monthly inflows/outflows), cheque/NACH bounces (last 6 months), existing EMIs, GST annual sales, and annual bank deposits.
5. Set `docs_submitted_count` to the count of distinct document types present (max 3: bank statement, GST return, UPI export).
6. If a field is not explicitly present in the uploaded files, estimate conservatively only from visible data and note it in the citation.
"""


def get_model_name() -> str:
    return os.getenv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip() or DEFAULT_GEMINI_MODEL


def get_api_key() -> str:
    return os.getenv("GEMINI_API_KEY", "").strip()


def _safe_filename(name: str) -> str:
    return Path(name or "document.pdf").name or "document.pdf"


def _synthetic_extraction_fallback(
    files: List[Tuple[str, str, bytes]],
    warning: Optional[str] = None,
) -> Dict[str, Any]:
    names = [_safe_filename(f[0]) for f in files]
    joined = " ".join(names).lower()

    if any(k in joined for k in ("quickdeals", "mismatch", "hold")):
        base = get_demo_by_id("quickdeals-wholesale") or {}
    elif "ravi" in joined:
        base = get_demo_by_id("ravi-traders") or {}
    elif "ananya" in joined:
        base = get_demo_by_id("ananya-textiles") or {}
    elif "mobile" in joined or "city" in joined:
        base = get_demo_by_id("city-mobile-accessories") or {}
    else:
        base = get_demo_by_id("sri-lakshmi-kirana") or {}

    primary = names[0] if names else "uploaded_statement.pdf"
    gst_doc = next((n for n in names if "gst" in n.lower()), primary)
    upi_doc = next((n for n in names if "upi" in n.lower() or n.lower().endswith(".csv")), primary)

    extracted = {
        "business_name": base.get("business_name", "Uploaded MSME (Synthetic Fallback)"),
        "sector": base.get("sector", "General MSME"),
        "location": base.get("location", "India"),
        "is_synthetic": True,
        "months_analyzed": base.get("months_analyzed", 6),
        "positive_cashflow_months": base.get("positive_cashflow_months", 6),
        "monthly_inflows": base.get("monthly_inflows", []),
        "inflow_volatility_cv": base.get("inflow_volatility_cv", 0.13),
        "avg_monthly_inflow": base.get("avg_monthly_inflow", 580000),
        "avg_monthly_outflow": base.get("avg_monthly_outflow", 460000),
        "existing_monthly_emi": base.get("existing_monthly_emi", 18000),
        "top_customer_share_pct": base.get("top_customer_share_pct", 18),
        "top_3_customers_share_pct": base.get("top_3_customers_share_pct", 38),
        "cheque_bounces_6m": base.get("cheque_bounces_6m", 0),
        "avg_monthly_balance": base.get("avg_monthly_balance", 140000),
        "gst_sales_annual": base.get("gst_sales_annual", 7450000),
        "bank_deposits_annual": base.get("bank_deposits_annual", 6960000),
        "docs_submitted_count": base.get("docs_submitted_count", min(3, max(1, len(names)))),
        "pdf_tampering_flags": base.get("pdf_tampering_flags", 0),
        "documents": names,
        "sources": {
            "cashflow_stability": f"{primary}, p.1-2",
            "repayment_capacity": f"{primary}, p.2-3",
            "customer_concentration": f"{upi_doc}, p.1",
            "banking_discipline": f"{primary}, p.4",
            "documentation_integrity": f"{gst_doc}, p.1 & {primary}, p.1",
        },
    }

    result: Dict[str, Any] = {
        "mode": "synthetic_fallback",
        "model": get_model_name(),
        "is_synthetic": True,
        "files_received": names,
        "extracted": extracted,
    }
    if warning:
        result["warning"] = warning
    return result


def extract_financials(files: List[Tuple[str, str, bytes]]) -> Dict[str, Any]:
    """Extract structured MSME financial JSON from uploaded documents.

    Args:
        files: List of (filename, content_type, raw_bytes).

    Returns:
        Dict with `mode`, `model`, `files_received`, and `extracted` dict ready for risk_engine.score_business().
    """
    api_key = get_api_key()
    model = get_model_name()

    if not api_key:
        return _synthetic_extraction_fallback(
            files,
            warning="GEMINI_API_KEY not set — returned labelled synthetic fallback extraction.",
        )

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)
        parts: List[Any] = [EXTRACTION_SYSTEM_PROMPT]
        names: List[str] = []

        for filename, mime_type, content in files:
            safe_name = _safe_filename(filename)
            names.append(safe_name)
            resolved_mime = mime_type or (
                "application/pdf" if safe_name.lower().endswith(".pdf") else "text/plain"
            )
            parts.append(f"\n--- File: {safe_name} ---\n")
            parts.append(types.Part.from_bytes(data=content, mime_type=resolved_mime))

        response = client.models.generate_content(
            model=model,
            contents=parts,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=EXTRACTION_JSON_SCHEMA,
                temperature=0.0,
            ),
        )
        extracted = json.loads(response.text)
        extracted["is_synthetic"] = False
        extracted["documents"] = names

        return {
            "mode": "live",
            "model": model,
            "is_synthetic": False,
            "files_received": names,
            "extracted": extracted,
        }
    except Exception as exc:  # pragma: no cover - live API error fallback
        return _synthetic_extraction_fallback(
            files,
            warning=f"Live Gemini extraction unavailable ({type(exc).__name__}); used synthetic fallback.",
        )


MEMO_JSON_SCHEMA: Dict[str, Any] = {
    "type": "object",
    "properties": {
        "officer_memo": {"type": "string"},
        "owner_explanations": {
            "type": "object",
            "properties": {
                "en": {"type": "string"},
                "hi": {"type": "string"},
                "te": {"type": "string"},
            },
            "required": ["en", "hi", "te"],
        },
    },
    "required": ["officer_memo", "owner_explanations"],
}

MEMO_SYSTEM_PROMPT = """You are writing underwriting communications for EasyLoan AI (India MSME lending).
You will receive ONLY the JSON output of our deterministic Python risk engine.

STRICT RULES:
1. Use ONLY numbers, scores, statuses, source_page citations, and loan terms present in the JSON. NEVER invent, recalculate, or alter any score, mismatch percentage, EMI, tenure, or loan amount.
2. If `held` is true (or `loan_recommendation` is null), state clearly that the file is on HOLD for verification (a reconciliation flag, NOT proof of fraud) and DO NOT recommend any loan amount or tenure.
3. `officer_memo`: A concise one-page structured credit memo for a loan officer covering: Executive Summary, Factor-by-Factor Assessment (citing every `source_page`), Key Flags / Conditions, and Next Steps.
4. `owner_explanations`: Warm, plain-language explanations for the small business owner in THREE languages:
   - `en`: English
   - `hi`: Hindi (Devanagari script)
   - `te`: Telugu (Telugu script)
   Each explanation must state the score, the decision (approved/conditional/held/declined), the exact loan offer if eligible (noting illustrative 14% p.a.), or the respectful verification step if held.
5. Return strictly valid JSON matching the schema.
"""


def _format_inr_simple(amount: float) -> str:
    val = int(round(amount))
    if val >= 100_000:
        return f"Rs {val / 100_000:.1f} lakh"
    return f"Rs {val:,}"


def _synthetic_memo_fallback(
    engine_output: Dict[str, Any],
    warning: Optional[str] = None,
) -> Dict[str, Any]:
    name = engine_output.get("business_name", "Business")
    sector = engine_output.get("sector", "MSME")
    location = engine_output.get("location", "India")
    score = engine_output.get("total_score", 0)
    status = engine_output.get("status", "UNKNOWN")
    risk_band = engine_output.get("risk_band", "UNKNOWN")
    held = bool(engine_output.get("held", False))
    mismatch = round(float(engine_output.get("gst_bank_mismatch_pct", 0.0)))
    factors = engine_output.get("factors", [])
    flags = engine_output.get("flags", [])
    rec = engine_output.get("loan_recommendation")
    synthetic_note = " [SYNTHETIC DEMO]" if engine_output.get("is_synthetic") else ""

    factor_lines = []
    for f in factors:
        src = f.get("source_page", "N/A")
        factor_lines.append(f"- {f.get('label')}: {f.get('score')}/{f.get('max_score')} (source: {src})")
    factor_block = "\n".join(factor_lines)

    flags_block = "\n".join(f"- {fl}" for fl in flags) if flags else "- None raised by deterministic checks."

    if held:
        decision_line = (
            f"HOLD FOR VERIFICATION — GST vs bank deposits mismatch is {mismatch}% "
            "(above 25% threshold). Verification flag, NOT proof of fraud. No loan recommendation issued while held."
        )
        next_steps = (
            "1. Request GSTR-2B/3B reconciliation and explanation of cash sales or inter-account transfers.\n"
            "2. Collect any additional bank accounts not included in the initial upload.\n"
            "3. Re-run deterministic scoring after reconciliation is verified."
        )
        en_owner = (
            f"Hello {name} team,\n\n"
            f"Your EasyLoan AI assessment score is {score}/100, and your application is currently on HOLD for verification. "
            f"Our system noticed a {mismatch}% difference between your GST sales and bank deposits (above our 25% check limit). "
            "Please note: this is only a verification check, NOT proof of fraud.\n\n"
            "Because the file is on hold, no loan amount is recommended right now. "
            "To move forward, please share any other business bank account statements or a brief GST-to-bank reconciliation note."
        )
        hi_owner = (
            f"नमस्ते {name},\n\n"
            f"आपका EasyLoan AI स्कोर {score}/100 है और आपका आवेदन अभी सत्यापन के लिए HOLD (रोका गया) है। "
            f"आपके GST बिक्री और बैंक जमा में {mismatch}% का अंतर पाया गया है (जो हमारी 25% सीमा से अधिक है)। "
            "कृपया ध्यान दें: यह केवल सत्यापन का संकेत है, धोखाधड़ी का प्रमाण नहीं है।\n\n"
            "जांच पूरी होने तक कोई ऋण राशि की सिफारिश नहीं की गई है। "
            "कृपया अपने अन्य बैंक खाते के स्टेटमेंट या GST-बैंक मिलान का विवरण साझा करें ताकि हम आगे बढ़ सकें।"
        )
        te_owner = (
            f"నమస్కారం {name},\n\n"
            f"మీ EasyLoan AI స్కోర్ {score}/100 మరియు మీ దరఖాస్తు ప్రస్తుతం పరిశీలన కోసం HOLD (నిలిపివేత) లో ఉంది. "
            f"మీ GST అమ్మకాలు మరియు బ్యాంక్ డిపాజిట్ల మధ్య {mismatch}% తేడా కనిపించింది (మా 25% పరిమితి కంటే ఎక్కువ). "
            "దయచేసి గమనించండి: ఇది కేవలం పరిశీలన కోసం వేసిన గుర్తు మాత్రమే, మోసానికి ఆధారం కాదు.\n\n"
            "పరిశీలన పూర్తయ్యే వరకు ఎలాంటి రుణ మొత్తం సూచించబడదు. "
            "దయచేసి మీ ఇతర వ్యాపార బ్యాంక్ స్టేట్‌మెంట్లు లేదా GST-బ్యాంక్ సరిపోలిక వివరాలు అందించండి."
        )
    elif rec:
        amt = rec.get("recommended_amount_display", _format_inr_simple(rec.get("recommended_amount", 0)))
        tenure = rec.get("tenure_months")
        rate = rec.get("annual_interest_rate_pct", 14.0)
        emi = _format_inr_simple(rec.get("estimated_monthly_emi", 0))
        surplus = _format_inr_simple(rec.get("verified_monthly_surplus", 0))
        decision_line = (
            f"{status} (Risk Band: {risk_band}) — Indicative offer up to {amt} for {tenure} months "
            f"at illustrative {rate:g}% p.a. (Est. EMI {emi}/month; capped by verified surplus of {surplus}/month)."
        )
        next_steps = (
            "1. Complete KYC and Udyam registration verification.\n"
            "2. Confirm NACH mandate and original bank statement download.\n"
            "3. Final pricing and sanction remain subject to lender credit policy."
        )
        en_owner = (
            f"Hello {name} team,\n\n"
            f"Good news! Your EasyLoan AI underwriting score is {score}/100 ({status}). "
            f"Based on your verified monthly surplus of {surplus}, you may be eligible for up to {amt} "
            f"for {tenure} months at an illustrative {rate:g}% p.a. (estimated EMI {emi}/month).\n\n"
            "Next step: share KYC documents and complete lender verification to confirm your final offer."
        )
        hi_owner = (
            f"नमस्ते {name},\n\n"
            f"आपका EasyLoan AI स्कोर {score}/100 ({status}) है। "
            f"आपके सत्यापित मासिक अधिशेष ({surplus}) के आधार पर, आप {tenure} महीनों के लिए {amt} तक के ऋण के पात्र हो सकते हैं "
            f"(उदाहरण ब्याज दर {rate:g}% प्रति वर्ष, अनुमानित EMI {emi}/माह)।\n\n"
            "अगला कदम: अंतिम प्रस्ताव की पुष्टि के लिए कृपया KYC दस्तावेज़ साझा करें और बैंक सत्यापन पूरा करें।"
        )
        te_owner = (
            f"నమస్కారం {name},\n\n"
            f"మీ EasyLoan AI స్కోర్ {score}/100 ({status}). "
            f"మీ ధృవీకరించబడిన నెలవారీ మిగులు ({surplus}) ఆధారంగా, మీరు {tenure} నెలలకు {amt} వరకు రుణానికి అర్హులు కావచ్చు "
            f"(ఉదాహరణ వడ్డీ రేటు సంవత్సరానికి {rate:g}%, అంచనా EMI నెలకి {emi}).\n\n"
            "తదుపరి దశ: తుది ఆఫర్ నిర్ధారణ కోసం మీ KYC పత్రాలను సమర్పించి ధృవీకరణ పూర్తి చేయండి."
        )
    else:
        decision_line = (
            f"{status} (Risk Band: {risk_band}) — Score {score}/100 is below minimum automated eligibility threshold."
        )
        next_steps = (
            "1. Share guidance on reducing cheque bounces and improving monthly cashflow buffer.\n"
            "2. Re-evaluate after 6 months of stabilized banking conduct."
        )
        en_owner = (
            f"Hello {name} team,\n\n"
            f"Your EasyLoan AI score is {score}/100 ({status}). At this time, we cannot issue an automated loan offer. "
            "Maintaining regular bank balances, avoiding cheque bounces, and lowering existing EMI burden can improve eligibility over time."
        )
        hi_owner = (
            f"नमस्ते {name},\n\n"
            f"आपका EasyLoan AI स्कोर {score}/100 ({status}) है। अभी हम स्वचालित ऋण प्रस्ताव जारी नहीं कर सकते। "
            "नियमित बैंक बैलेंस बनाए रखने, चेक बाउंस से बचने और मौजूदा EMI का बोझ कम करने से आपकी पात्रता बेहतर होगी।"
        )
        te_owner = (
            f"నమస్కారం {name},\n\n"
            f"మీ EasyLoan AI స్కోర్ {score}/100 ({status}). ప్రస్తుతం స్వయంచాలక రుణ ఆఫర్ అందించలేకపోతున్నాము. "
            "స్థిరమైన బ్యాంక్ బ్యాలెన్స్ నిర్వహించడం, చెక్ బౌన్స్ కాకుండా చూసుకోవడం మరియు ప్రస్తుత EMI భారం తగ్గించుకోవడం ద్వారా అర్హత మెరుగుపడుతుంది."
        )

    officer_memo = (
        f"EASYLOAN AI — ONE-PAGE CREDIT MEMO{synthetic_note}\n"
        f"==================================================\n"
        f"Borrower      : {name}\n"
        f"Sector / City : {sector} | {location}\n"
        f"Engine Score  : {score}/100 ({risk_band} Risk)\n"
        f"Decision      : {decision_line}\n"
        f"GST–Bank Gap  : {mismatch}%\n\n"
        f"1. FACTOR BREAKDOWN (WITH SOURCE CITATIONS)\n"
        f"{factor_block}\n\n"
        f"2. FLAGS & EXCEPTIONS\n"
        f"{flags_block}\n\n"
        f"3. RECOMMENDED NEXT STEPS\n"
        f"{next_steps}\n\n"
        f"Note: Scoring and loan sizing are 100% deterministic (risk_engine.py). "
        f"Interest rate (14% p.a.) is illustrative only."
    )

    result: Dict[str, Any] = {
        "mode": "synthetic_fallback",
        "model": get_model_name(),
        "officer_memo": officer_memo,
        "owner_explanations": {
            "en": en_owner,
            "hi": hi_owner,
            "te": te_owner,
        },
    }
    if warning:
        result["warning"] = warning
    return result


def generate_credit_memo(engine_output: Dict[str, Any]) -> Dict[str, Any]:
    """Generate a one-page loan officer credit memo and owner explanations (en/hi/te).

    Uses ONLY `engine_output` produced by risk_engine.score_business().
    """
    api_key = get_api_key()
    model = get_model_name()

    if not api_key:
        return _synthetic_memo_fallback(
            engine_output,
            warning="GEMINI_API_KEY not set — returned deterministic multilingual fallback memo.",
        )

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)
        prompt = (
            f"{MEMO_SYSTEM_PROMPT}\n\n"
            "DETERMINISTIC RISK ENGINE OUTPUT (SINGLE SOURCE OF TRUTH):\n"
            f"{json.dumps(engine_output, ensure_ascii=False, indent=2)}"
        )
        response = client.models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=MEMO_JSON_SCHEMA,
                temperature=0.2,
            ),
        )
        payload = json.loads(response.text)
        return {
            "mode": "live",
            "model": model,
            "officer_memo": payload.get("officer_memo", ""),
            "owner_explanations": payload.get("owner_explanations", {}),
        }
    except Exception as exc:  # pragma: no cover - live API error fallback
        return _synthetic_memo_fallback(
            engine_output,
            warning=f"Live Gemini memo generation unavailable ({type(exc).__name__}); used deterministic fallback.",
        )
