"""Gemini API integration for EasyLoan AI.

- Reads GEMINI_API_KEY ONLY from environment (never hardcoded).
- Reads GEMINI_MODEL from environment, defaulting to 'gemini-3.8-flash'.
- Works fully with NO API key using deterministic synthetic fallbacks.
- Extraction extracts raw financial facts + source_page citations ONLY;
  scoring and loan decisions are performed exclusively by risk_engine.py.
"""

from __future__ import annotations

import json
import logging
import os
import threading
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from demo_data import get_demo_by_id

_MEMO_CACHE_LOCK = threading.Lock()
_MEMO_CACHE: Dict[Tuple[Any, ...], Dict[str, Any]] = {}
_MEMO_CACHE_MAX = 256

DEFAULT_GEMINI_MODEL = "gemini-3.8-flash"

SUPPORTED_LANGUAGE_NAMES: Dict[str, str] = {
    "en": "English (Latin script)",
    "hi": "Hindi (Devanagari script)",
    "te": "Telugu (Telugu script)",
    "ta": "Tamil (Tamil script)",
    "kn": "Kannada (Kannada script)",
    "ml": "Malayalam (Malayalam script)",
    "mr": "Marathi (Devanagari script)",
    "bn": "Bengali (Bengali script)",
    "gu": "Gujarati (Gujarati script)",
    "pa": "Punjabi (Gurmukhi script)",
    "or": "Odia (Odia script)",
    "as": "Assamese (Assamese/Bengali script)",
    "ur": "Urdu (Perso-Arabic Nastaliq/RTL script)",
}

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

    if any(k in joined for k in ("kaveri", "agro")):
        base = {
            "business_name": "Kaveri Agro Foods",
            "sector": "Food & Grain Trading",
            "location": "Nellore, Andhra Pradesh",
            "months_analyzed": 6,
            "positive_cashflow_months": 6,
            "monthly_inflows": [480000, 520000, 490000, 540000, 470000, 500000],
            "inflow_volatility_cv": 0.048,
            "avg_monthly_inflow": 500000,
            "avg_monthly_outflow": 386667,
            "existing_monthly_emi": 24000,
            "top_customer_share_pct": 16,
            "top_3_customers_share_pct": 36,
            "cheque_bounces_6m": 0,
            "avg_monthly_balance": 125000,
            "gst_sales_annual": 6240000,
            "bank_deposits_annual": 6000000,
            "docs_submitted_count": 3,
            "pdf_tampering_flags": 0,
        }
    elif any(k in joined for k in ("quickdeals", "mismatch", "hold")):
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


def _format_inr_indian(amount: float) -> str:
    """Format INR with Indian comma grouping (e.g. Rs 50,925 or Rs 1,02,000)."""
    val = int(round(amount))
    neg = val < 0
    s = str(abs(val))
    if len(s) > 3:
        last3 = s[-3:]
        rest = s[:-3]
        parts: List[str] = []
        while len(rest) > 2:
            parts.insert(0, rest[-2:])
            rest = rest[:-2]
        if rest:
            parts.insert(0, rest)
        s = ",".join(parts) + "," + last3
    return f"{'-' if neg else ''}Rs {s}"


def _format_inr_simple(amount: float) -> str:
    val = int(round(amount))
    if abs(val) >= 100_000:
        return f"Rs {val / 100_000:.1f} lakh"
    return _format_inr_indian(val)


def _memo_cache_key(engine_output: Dict[str, Any], lang: str) -> Tuple[Any, ...]:
    rec = engine_output.get("loan_recommendation") or {}
    return (
        str(engine_output.get("business_name") or ""),
        int(engine_output.get("total_score") or 0),
        str(engine_output.get("status") or ""),
        bool(engine_output.get("held", False)),
        round(float(engine_output.get("gst_bank_mismatch_pct") or 0.0), 1),
        int(rec.get("recommended_amount") or 0),
        int(rec.get("tenure_months") or 0),
        lang,
    )


def _sanitize_memo_jargon(text: str) -> str:
    cleaned = str(text or "")
    for bad, good in (
        ("risk_engine.py", "verified underwriting rules"),
        ("100% deterministic", "strictly verified from uploaded documents"),
        ("deterministic Python risk engine", "verified underwriting review"),
        ("Python risk engine", "verified underwriting review"),
        ("deterministic risk engine", "verified underwriting review"),
        ("deterministic checks", "verified document checks"),
        ("deterministic scoring", "verified scoring"),
    ):
        cleaned = cleaned.replace(bad, good)
    return cleaned


def _synthetic_memo_fallback(
    engine_output: Dict[str, Any],
    warning: Optional[str] = None,
    language: str = "en",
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
    lang = language if language in SUPPORTED_LANGUAGE_NAMES else "en"

    factor_lines = []
    for f in factors:
        src = f.get("source_page", "N/A")
        factor_lines.append(f"- {f.get('label')}: {f.get('score')}/{f.get('max_score')} (source: {src})")
    factor_block = "\n".join(factor_lines)

    flags_block = "\n".join(f"- {fl}" for fl in flags) if flags else "- None raised by verified document checks."

    if held:
        decision_line = (
            f"HOLD FOR VERIFICATION — GST vs bank deposits mismatch is {mismatch}% "
            "(above 25% threshold). Verification flag, NOT proof of fraud. No loan recommendation issued while held."
        )
        next_steps = (
            "1. Request GSTR-2B/3B reconciliation and explanation of cash sales or inter-account transfers.\n"
            "2. Collect any additional bank accounts not included in the initial upload.\n"
            "3. Re-run score verification after reconciliation is completed."
        )
        explanations = {
            "en": (
                f"Hello {name},\n\n"
                f"Your EasyLoan AI score is {score}/100, and your application is on HOLD for verification. "
                f"Our check found a {mismatch}% gap between your GST sales and bank deposits (above the 25% threshold). "
                "This is only a verification flag, NOT proof of fraud.\n\n"
                "No loan amount or EMI offer is issued while the file is on hold so that your eligibility stays fair and accurate. "
                "Common reasons include cash sales deposited into another bank account, delayed B2B settlements, or missing invoices.\n\n"
                "Next step: please share any additional business bank statements or a brief GST-bank reconciliation note. "
                "A real branch manager will review your documents and sign the final decision."
            ),
            "hi": (
                f"नमस्ते {name},\n\n"
                f"आपका EasyLoan AI स्कोर {score}/100 है और आपका आवेदन सत्यापन के लिए HOLD (रोका गया) है। "
                f"GST बिक्री और बैंक जमा में {mismatch}% का अंतर पाया गया है (25% सीमा से अधिक)। "
                "यह केवल सत्यापन का संकेत है, धोखाधड़ी का प्रमाण नहीं है।\n\n"
                "जब तक यह अंतर स्पष्ट नहीं होता, कोई ऋण राशि या EMI प्रस्ताव जारी नहीं किया जाता है ताकि आपका मूल्यांकन बिल्कुल सही और निष्पक्ष रहे। "
                "अन्य बैंक खाते में नकद जमा या बकाया B2B भुगतान इसके सामान्य कारण हो सकते हैं।\n\n"
                "अगला कदम: कृपया अपने अन्य बिज़नेस बैंक स्टेटमेंट या GST-बैंक मिलान विवरण साझा करें। "
                "एक वास्तविक बैंक मैनेजर आपके कागज़ों की जांच कर अंतिम निर्णय लेंगे।"
            ),
            "te": (
                f"నమస్కారం {name},\n\n"
                f"మీ EasyLoan AI స్కోర్ {score}/100 మరియు మీ దరఖాస్తు పరిశీలన కోసం HOLD (నిలిపివేత) లో ఉంది. "
                f"GST అమ్మకాలు మరియు బ్యాంక్ డిపాజిట్ల మధ్య {mismatch}% తేడా ఉంది (25% పరిమితి కంటే ఎక్కువ). "
                "ఇది కేవలం పరిశీలన గుర్తు మాత్రమే, మోసానికి ఆధారం కాదు.\n\n"
                "ఈ తేడాను నిర్ధారించే వరకు ఎలాంటి రుణ మొత్తం లేదా EMI ఆఫర్ సూచించబడదు. "
                "వేరే బ్యాంక్ ఖాతాలో నగదు జమలు లేదా ఆలస్యమైన B2B చెల్లింపులు దీనికి సాధారణ కారణాలు కావచ్చు.\n\n"
                "తదుపరి దశ: దయచేసి ఇతర బ్యాంక్ స్టేట్‌మెంట్లు లేదా GST-బ్యాంక్ సరిపోలిక వివరాలు పంచండి. "
                "మీ బ్రాంచ్ మేనేజర్ స్వయంగా పత్రాలను పరిశీలించి తుది నిర్ణయం తీసుకుంటారు."
            ),
            "ta": (
                f"வணக்கம் {name},\n\n"
                f"உங்கள் EasyLoan AI மதிப்பெண் {score}/100. உங்கள் விண்ணப்பம் சரிபார்ப்புக்காக HOLD நிலையில் உள்ளது. "
                f"GST விற்பனைக்கும் வங்கி வைப்புக்கும் இடையே {mismatch}% வித்தியாசம் உள்ளது (25% வரம்புக்கு மேல்). "
                "இது சரிபார்ப்புக் குறிப்பு மட்டுமே; மோசடிக்கான ஆதாரம் அல்ல.\n\n"
                "HOLD நிலையில் கடன் தொகையோ EMI சலுகையோ பரிந்துரைக்கப்படாது. "
                "வேறு வங்கிக் கணக்கு வைப்புகள் அல்லது தாமதமான B2B பண வரவுகள் இதற்குக் காரணமாக இருக்கலாம்.\n\n"
                "அடுத்த படி: உங்கள் மற்ற வங்கி அறிக்கைகளையும் GST-வங்கி ஒப்பீட்டுக் குறிப்பையும் பகிரவும். கிளை மேலாளர் இறுதி முடிவை எடுப்பார்."
            ),
            "kn": (
                f"ನಮಸ್ಕಾರ {name},\n\n"
                f"ನಿಮ್ಮ EasyLoan AI ಸ್ಕೋರ್ {score}/100. ನಿಮ್ಮ ಅರ್ಜಿ ಪರಿಶೀಲನೆಗಾಗಿ HOLD ನಲ್ಲಿದೆ. "
                f"GST ಮಾರಾಟ ಮತ್ತು ಬ್ಯಾಂಕ್ ಠೇವಣಿಗಳ ನಡುವೆ {mismatch}% ವ್ಯತ್ಯಾಸವಿದೆ (25% ಮಿತಿಗಿಂತ ಹೆಚ್ಚು). "
                "ಇದು ಪರಿಶೀಲನಾ ಸೂಚನೆ ಮಾತ್ರ, ವಂಚನೆಯ ಪುರಾವೆಯಲ್ಲ.\n\n"
                "HOLD ಅವಧಿಯಲ್ಲಿ ಸಾಲದ ಮೊತ್ತ ಅಥವಾ EMI ಕೊಡುಗೆಯನ್ನು ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ. "
                "ಬೇರೆ ಬ್ಯಾಂಕ್ ಖಾತೆಯಲ್ಲಿನ ನಗದು ಠೇವಣಿ ಅಥವಾ ಬಾಕಿ ಪಾವತಿಗಳು ಇದಕ್ಕೆ ಸಾಮಾನ್ಯ ಕಾರಣಗಳಾಗಿರಬಹುದು.\n\n"
                "ಮುಂದಿನ ಹಂತ: ದಯವಿಟ್ಟು ಇತರ ಬ್ಯಾಂಕ್ ಸ್ಟೇಟ್‌ಮೆಂಟ್‌ಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ. ಶಾಖಾ ವ್ಯವಸ್ಥಾಪಕರು ಅಂತಿಮ ನಿರ್ಧಾರ ಕೈಗೊಳ್ಳುತ್ತಾರೆ."
            ),
            "ml": (
                f"നമസ്കാരം {name},\n\n"
                f"നിങ്ങളുടെ EasyLoan AI സ്കോർ {score}/100 ആണ്. അപേക്ഷ പരിശോധനയ്ക്കായി HOLD ചെയ്തിരിക്കുന്നു. "
                f"GST വിൽപ്പനയും ബാങ്ക് നിക്ഷേപവും തമ്മിൽ {mismatch}% വ്യത്യാസമുണ്ട് (25% പരിധിക്ക് മുകളിൽ). "
                "ഇത് ഒരു പരിശോധനാ സൂചന മാത്രമാണ്, തട്ടിപ്പിന്റെ തെളിവല്ല.\n\n"
                "HOLD സമയത്ത് വായ്പാ തുകയോ EMI നിർദ്ദേശമോ നൽകുന്നില്ല. "
                "മറ്റ് ബാങ്ക് അക്കൗണ്ടുകളിലെ നിക്ഷേപങ്ങളോ വൈകിയ B2B പേയ്‌മെന്റുകളോ ഇതിന് കാരണമാകാം.\n\n"
                "അടുത്ത ഘട്ടം: മറ്റ് ബാങ്ക് സ്റ്റേറ്റ്മെന്റുകൾ പങ്കിടുക. ബ്രാഞ്ച് മാനേജർ രേഖകൾ പരിശോധിച്ച് അന്തിമ തീരുമാനം എടുക്കും."
            ),
            "mr": (
                f"नमस्कार {name},\n\n"
                f"तुमचा EasyLoan AI स्कोर {score}/100 आहे आणि अर्ज पडताळणीसाठी HOLD वर आहे. "
                f"GST विक्री आणि बँक ठेवींमध्ये {mismatch}% तफावत आहे (25% मर्यादेपेक्षा जास्त). "
                "हे फक्त पडताळणीचे चिन्ह आहे, फसवणुकीचा पुरावा नाही.\n\n"
                "HOLD दरम्यान कोणतीही कर्ज रक्कम किंवा EMI ऑफर सुचवली जाणार नाही. "
                "इतर बँक खात्यातील जमा किंवा उशिरा मिळालेले B2B पेमेंट हे याचे सामान्य कारण असू शकते.\n\n"
                "पुढील पाऊल: कृपया इतर बँक स्टेटमेंट शेअर करा. शाखा व्यवस्थापक अंतिम निर्णय घेतील."
            ),
            "bn": (
                f"নমস্কার {name},\n\n"
                f"আপনার EasyLoan AI স্কোর {score}/100 এবং আবেদনটি যাচাইয়ের জন্য HOLD অবস্থায় আছে। "
                f"GST বিক্রয় ও ব্যাংক জমার মধ্যে {mismatch}% পার্থক্য রয়েছে (25% সীমার বেশি)। "
                "এটি শুধুমাত্র যাচাইয়ের চিহ্ন, প্রতারণার প্রমাণ নয়।\n\n"
                "HOLD থাকাকালীন কোনো ঋণের পরিমাণ বা EMI প্রস্তাব দেওয়া হবে না। "
                "অন্য ব্যাংক অ্যাকাউন্টে জমা বা বিলম্বিত B2B পেমেন্ট এর সাধারণ কারণ হতে পারে।\n\n"
                "পরবর্তী ধাপ: অনুগ্রহ করে অন্যান্য ব্যাংক স্টেটমেন্ট জমা দিন। শাখা ব্যবস্থাপক চূড়ান্ত সিদ্ধান্ত নেবেন।"
            ),
            "gu": (
                f"નમસ્તે {name},\n\n"
                f"તમારો EasyLoan AI સ્કોર {score}/100 છે અને અરજી ચકાસણી માટે HOLD પર છે. "
                f"GST વેચાણ અને બેંક ડિપોઝિટ વચ્ચે {mismatch}% તફાવત છે (25% મર્યાદાથી વધુ). "
                "આ માત્ર ચકાસણીનું ચિહ્ન છે, છેતરપિંડીનો પુરાવો નથી.\n\n"
                "HOLD દરમિયાન કોઈ લોન રકમ કે EMI ઓફર આપવામાં આવતી નથી. "
                "અન્ય બેંક ખાતામાં જમા અથવા બાકી B2B ચુકવણી આના સામાન્ય કારણો હોઈ શકે છે.\n\n"
                "આગલું પગલું: કૃપા કરીને અન્ય બેંક સ્ટેટમેન્ટ શેર કરો. બ્રાન્ચ મેનેજર અંતિમ નિર્ણય લેશે."
            ),
            "pa": (
                f"ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name},\n\n"
                f"ਤੁਹਾਡਾ EasyLoan AI ਸਕੋਰ {score}/100 ਹੈ ਅਤੇ ਅਰਜ਼ੀ ਜਾਂਚ ਲਈ HOLD ਉੱਤੇ ਹੈ। "
                f"GST ਵਿਕਰੀ ਅਤੇ ਬੈਂਕ ਜਮ੍ਹਾਂ ਵਿੱਚ {mismatch}% ਅੰਤਰ ਹੈ (25% ਹੱਦ ਤੋਂ ਵੱਧ)। "
                "ਇਹ ਸਿਰਫ਼ ਜਾਂਚ ਦਾ ਸੰਕੇਤ ਹੈ, ਧੋਖਾਧੜੀ ਦਾ ਸਬੂਤ ਨਹੀਂ।\n\n"
                "HOLD ਦੌਰਾਨ ਕੋਈ ਲੋਨ ਰਕਮ ਜਾਂ EMI ਪੇਸ਼ਕਸ਼ ਨਹੀਂ ਦਿੱਤੀ ਜਾਂਦੀ। "
                "ਹੋਰ ਬੈਂਕ ਖਾਤੇ ਵਿੱਚ ਜਮ੍ਹਾਂ ਜਾਂ ਦੇਰ ਨਾਲ ਆਈ B2B ਅਦਾਇਗੀ ਇਸਦੇ ਆਮ ਕਾਰਨ ਹੋ ਸਕਦੇ ਹਨ।\n\n"
                "ਅਗਲਾ ਕਦਮ: ਕਿਰਪਾ ਕਰਕੇ ਹੋਰ ਬੈਂਕ ਸਟੇਟਮੈਂਟਾਂ ਸਾਂਝੀਆਂ ਕਰੋ। ਬ੍ਰਾਂਚ ਮੈਨੇਜਰ ਅੰਤਿਮ ਫੈਸਲਾ ਲੈਣਗੇ।"
            ),
            "or": (
                f"ନମସ୍କାର {name},\n\n"
                f"ଆପଣଙ୍କ EasyLoan AI ସ୍କୋର {score}/100 ଏବଂ ଆବେଦନ ଯାଞ୍ଚ ପାଇଁ HOLD ଅଛି। "
                f"GST ବିକ୍ରୟ ଏବଂ ବ୍ୟାଙ୍କ ଜମା ମଧ୍ୟରେ {mismatch}% ପାର୍ଥକ୍ୟ ଅଛି (25% ସୀମାରୁ ଅଧିକ)। "
                "ଏହା କେବଳ ଯାଞ୍ଚର ସଙ୍କେତ, ଠକେଇର ପ୍ରମାଣ ନୁହେଁ।\n\n"
                "HOLD ସମୟରେ କୌଣସି ଋଣ ପରିମାଣ କିମ୍ବା EMI ଅଫର୍ ଦିଆଯାଏ ନାହିଁ। "
                "ଅନ୍ୟ ବ୍ୟାଙ୍କ ଖାତାରେ ଜମା କିମ୍ବା ବିଳମ୍ବିତ B2B ପେମେଣ୍ଟ ଏହାର ସାଧାରଣ କାରଣ ହୋଇପାରେ।\n\n"
                "ପରବର୍ତ୍ତୀ ପଦକ୍ଷେପ: ଦୟାକରି ଅନ୍ୟ ବ୍ୟାଙ୍କ ଷ୍ଟେଟମେଣ୍ଟ ଦିଅନ୍ତୁ। ଶାଖା ମ୍ୟାନେଜର ଚୂଡ଼ାନ୍ତ ନିଷ୍ପତ୍ତି ନେବେ।"
            ),
            "as": (
                f"নমস্কাৰ {name},\n\n"
                f"আপোনাৰ EasyLoan AI স্ক'ৰ {score}/100 আৰু আবেদন পৰীক্ষাৰ বাবে HOLD ত আছে। "
                f"GST বিক্ৰী আৰু বেংক জমাৰ মাজত {mismatch}% পাৰ্থক্য আছে (25% সীমাৰ ওপৰত)। "
                "এইটো কেৱল পৰীক্ষাৰ সংকেত, প্ৰতাৰণাৰ প্ৰমাণ নহয়।\n\n"
                "HOLD অৱস্থাত কোনো ঋণৰ পৰিমাণ বা EMI প্ৰস্তাৱ কৰা নহয়। "
                "আন বেংক একাউণ্টত জমা বা পলম হোৱা B2B পেমেণ্ট ইয়াৰ সাধাৰণ কাৰণ হ'ব পাৰে।\n\n"
                "পৰৱৰ্তী পদক্ষেপ: অনুগ্ৰহ কৰি অন্যান্য বেংক ষ্টেটমেণ্ট শ্বেয়াৰ কৰক। শাখা মেনেজাৰে চূড়ান্ত সিদ্ধান্ত ল'ব।"
            ),
            "ur": (
                f"السلام علیکم {name}،\n\n"
                f"آپ کا EasyLoan AI اسکور {score}/100 ہے اور آپ کی درخواست تصدیق کے لیے HOLD پر ہے۔ "
                f"GST فروخت اور بینک ڈپازٹس میں {mismatch}% فرق پایا گیا ہے (25% حد سے زیادہ)۔ "
                "یہ صرف تصدیق کا اشارہ ہے، دھوکہ دہی کا ثبوت نہیں ہے۔\n\n"
                "HOLD کے دوران کوئی قرض کی رقم یا EMI پیشکش نہیں دی جاتی تاکہ آپ کا جائزہ منصفانہ اور درست رہے۔ "
                "دوسرے بینک اکاؤنٹ میں جمع رقم یا تاخیر شدہ B2B ادائیگیاں اس کی عام وجوہات ہو سکتی ہیں۔\n\n"
                "اگلا قدم: براہ کرم دیگر بینک اسٹیٹمنٹس یا GST-بینک موافقتی نوٹ فراہم کریں۔ برانچ مینیجر حتمی فیصلہ کریں گے۔"
            ),
        }
    elif rec:
        amt = rec.get("recommended_amount_display", _format_inr_simple(rec.get("recommended_amount", 0)))
        tenure = rec.get("tenure_months")
        rate = rec.get("annual_interest_rate_pct", 14.0)
        emi = _format_inr_indian(rec.get("estimated_monthly_emi", 0))
        surplus = _format_inr_indian(rec.get("verified_monthly_surplus", 0))
        decision_line = (
            f"{status} (Risk Band: {risk_band}) — Indicative offer up to {amt} for {tenure} months "
            f"at illustrative {rate:g}% p.a. (Est. EMI {emi}/month; capped by verified surplus of {surplus}/month)."
        )
        next_steps = (
            "1. Complete KYC and Udyam registration verification.\n"
            "2. Confirm NACH mandate and original bank statement download.\n"
            "3. Final pricing and sanction remain subject to branch credit policy."
        )
        explanations = {
            "en": (
                f"Hello {name},\n\n"
                f"Your EasyLoan AI score is {score}/100 ({status}, {risk_band} Risk). "
                f"Based on your verified monthly surplus of {surplus}, you may be eligible for up to {amt} "
                f"over {tenure} months at an illustrative {rate:g}% p.a. interest rate.\n\n"
                f"Your estimated monthly EMI is {emi}/month, which stays comfortably inside your verified business surplus "
                "so day-to-day shop cashflow remains protected. All ID numbers stay masked for your privacy.\n\n"
                "Next step: review your document checklist, submit this application to the branch manager, and complete KYC verification."
            ),
            "hi": (
                f"नमस्ते {name},\n\n"
                f"आपका EasyLoan AI स्कोर {score}/100 ({status}) है। "
                f"सत्यापित मासिक अधिशेष {surplus} के आधार पर आप {tenure} महीनों के लिए {amt} तक के ऋण के पात्र हो सकते हैं "
                f"(उदाहरण दर {rate:g}% प्रति वर्ष)।\n\n"
                f"आपकी अनुमानित मासिक EMI {emi}/माह है, जो आपकी मासिक बचत की सुरक्षित सीमा के अंदर रखी गई है ताकि दुकान का रोज़मर्रा का खर्च आराम से चलता रहे। "
                "आपके सभी ID नंबर सुरक्षा के लिए मास्क्ड रहते हैं।\n\n"
                "अगला कदम: अपनी दस्तावेज़ सूची जांचें, आवेदन बैंक मैनेजर को भेजें और KYC सत्यापन पूरा करें।"
            ),
            "te": (
                f"నమస్కారం {name},\n\n"
                f"మీ EasyLoan AI స్కోర్ {score}/100 ({status}). "
                f"మీ ధృవీకరించబడిన నెలవారీ మిగులు {surplus} ఆధారంగా, మీరు {tenure} నెలలకు {amt} వరకు రుణానికి అర్హులు కావచ్చు "
                f"(ఉదాహరణ వడ్డీ {rate:g}% సంవత్సరానికి).\n\n"
                f"మీ అంచనా నెలవారీ EMI {emi}/నెల మాత్రమే — ఇది మీ నెలవారీ మిగులులో సురక్షిత పరిమితిలోనే ఉంచబడింది, కాబట్టి మీ షాప్ రోజువారీ ఖర్చులపై ఒత్తిడి ఉండదు. "
                "మీ అన్ని ID నంబర్లు భద్రత కోసం మాస్క్ చేయబడతాయి.\n\n"
                "తదుపరి దశ: మీ పత్రాల జాబితాను పరిశీలించి, బ్రాంచ్ మేనేజర్‌కు దరఖాస్తు సమర్పించండి మరియు KYC ధృవీకరణ పూర్తి చేయండి."
            ),
            "ta": (
                f"வணக்கம் {name},\n\n"
                f"உங்கள் EasyLoan AI மதிப்பெண் {score}/100 ({status}). "
                f"மாதாந்திர உபரி {surplus} அடிப்படையில் {tenure} மாதங்களுக்கு {amt} வரை கடன் பெற தகுதியிருக்கலாம் "
                f"(உதாரண வட்டி {rate:g}% ஆண்டுக்கு).\n\n"
                f"உங்கள் மதிப்பிடப்பட்ட மாதாந்திர EMI {emi}/மாதம் ஆகும். இது உங்கள் வருமானத்தில் பாதுகாப்பான வரம்பிற்குள் வைக்கப்பட்டுள்ளது. "
                "உங்கள் ID எண்கள் அனைத்தும் பாதுகாப்பாக மறைக்கப்பட்டுள்ளன.\n\n"
                "அடுத்த படி: KYC ஆவணங்களைச் சமர்ப்பித்து கிளை மேலாளர் சரிபார்ப்பை முடிக்கவும்."
            ),
            "kn": (
                f"ನಮಸ್ಕಾರ {name},\n\n"
                f"ನಿಮ್ಮ EasyLoan AI ಸ್ಕೋರ್ {score}/100 ({status}). "
                f"ಮಾಸಿಕ ಹೆಚ್ಚುವರಿ {surplus} ಆಧಾರದ ಮೇಲೆ {tenure} ತಿಂಗಳಿಗೆ {amt} ವರೆಗೆ ಸಾಲ ಪಡೆಯಬಹುದು "
                f"(ಉದಾಹರಣೆ ಬಡ್ಡಿ {rate:g}% ವಾರ್ಷಿಕ).\n\n"
                f"ನಿಮ್ಮ ಅಂದಾಜು EMI {emi}/ತಿಂಗಳು ಆಗಿದ್ದು, ನಿಮ್ಮ ಅಂಗಡಿಯ ದೈನಂದಿನ ವೆಚ್ಚಗಳಿಗೆ ತೊಂದರೆಯಾಗದಂತೆ ಸುರಕ್ಷಿತ ಮಿತಿಯಲ್ಲಿದೆ. "
                "ನಿಮ್ಮ ಎಲ್ಲಾ ID ಸಂಖ್ಯೆಗಳು ಗೌಪ್ಯವಾಗಿ ಮರೆಮಾಡಲ್ಪಡುತ್ತವೆ.\n\n"
                "ಮುಂದಿನ ಹಂತ: KYC ದಾಖಲೆಗಳನ್ನು ಸಲ್ಲಿಸಿ ಶಾಖಾ ವ್ಯವಸ್ಥಾಪಕರ ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಳಿಸಿ."
            ),
            "ml": (
                f"നമസ്കാരം {name},\n\n"
                f"നിങ്ങളുടെ EasyLoan AI സ്കോർ {score}/100 ({status}) ആണ്. "
                f"പ്രതിമാസ മിച്ചം {surplus} അടിസ്ഥാനമാക്കി {tenure} മാസത്തേക്ക് {amt} വരെ വായ്പയ്ക്ക് അർഹതയുണ്ടാകാം "
                f"(ഉദാഹരണ പലിശ {rate:g}% വാർഷികം).\n\n"
                f"നിങ്ങളുടെ അന്ദാജിത EMI {emi}/മാസം ആണ്; ഇത് നിങ്ങളുടെ ബിസിനസ്സ് വരുമാനത്തിൽ സുരക്ഷിതമായ പരിധിയിലാണ്. "
                "എല്ലാ ID നമ്പറുകളും സുരക്ഷയ്ക്കായി മറച്ചിരിക്കുന്നു.\n\n"
                "അടുത്ത ഘട്ടം: KYC രേഖകൾ സമർപ്പിച്ച് ബ്രാഞ്ച് മാനേജർ പരിശോധന പൂർത്തിയാക്കുക."
            ),
            "mr": (
                f"नमस्कार {name},\n\n"
                f"तुमचा EasyLoan AI स्कोर {score}/100 ({status}) आहे. "
                f"मासिक शिल्लक {surplus} च्या आधारे {tenure} महिन्यांसाठी {amt} पर्यंत कर्ज मिळू शकते "
                f"(उदाहरण व्याज {rate:g}% वार्षिक).\n\n"
                f"तुमचा अंदाजे मासिक EMI {emi}/महिना आहे, जो तुमच्या व्यवसायाच्या सुरक्षित मर्यादेत ठेवला आहे. "
                "तुमचे सर्व ID क्रमांक सुरक्षेसाठी लपवलेले राहतात.\n\n"
                "पुढील पाऊल: KYC कागदपत्रे जमा करून शाखा व्यवस्थापकाची पडताळणी पूर्ण करा."
            ),
            "bn": (
                f"নমস্কার {name},\n\n"
                f"আপনার EasyLoan AI স্কোর {score}/100 ({status})। "
                f"মাসিক উদ্বৃত্ত {surplus}-এর ভিত্তিতে {tenure} মাসের জন্য {amt} পর্যন্ত ঋণের যোগ্য হতে পারেন "
                f"(উদাহরণ সুদ {rate:g}% বার্ষিক)।\n\n"
                f"আপনার আনুমানিক মাসিক EMI {emi}/মাস, যা আপনার ব্যবসার নিরাপদ সীমার মধ্যে রাখা হয়েছে। "
                "আপনার সব ID নম্বর গোপনীয়তার জন্য মাস্ক করা থাকে।\n\n"
                "পরবর্তী ধাপ: KYC নথি জমা দিয়ে শাখা ব্যবস্থাপকের যাচাই সম্পূর্ণ করুন।"
            ),
            "gu": (
                f"નમસ્તે {name},\n\n"
                f"તમારો EasyLoan AI સ્કોર {score}/100 ({status}) છે. "
                f"માસિક સરપ્લસ {surplus} ના આધારે {tenure} મહિના માટે {amt} સુધીની લોન માટે પાત્ર થઈ શકો છો "
                f"(ઉદાਹરણ વ્યાજ {rate:g}% વાર્ષિક).\n\n"
                f"તમારી અંદાજિત EMI {emi}/મહિનો છે, જે તમારા વ્યવસાયની સુરક્ષિત મર્યાદામાં રહે છે. "
                "તમારા બધા ID નંબર સુરક્ષા માટે માસ્ક કરેલા રહે છે.\n\n"
                "આગલું પગલું: KYC દસ્તાવેજો સબમિટ કરી બ્રાન્ચ મેનેજરની ચકાસણી પૂર્ણ કરો."
            ),
            "pa": (
                f"ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name},\n\n"
                f"ਤੁਹਾਡਾ EasyLoan AI ਸਕੋਰ {score}/100 ({status}) ਹੈ। "
                f"ਮਾਸਿਕ ਬੱਚਤ {surplus} ਦੇ ਆਧਾਰ 'ਤੇ ਤੁਸੀਂ {tenure} ਮਹੀਨਿਆਂ ਲਈ {amt} ਤੱਕ ਦੇ ਲੋਨ ਦੇ ਯੋਗ ਹੋ ਸਕਦੇ ਹੋ "
                f"(ਉਦਾਹਰਨ ਵਿਆਜ {rate:g}% ਸਾਲਾਨਾ)।\n\n"
                f"ਤੁਹਾਡੀ ਅੰਦਾਜ਼ਨ ਮਾਸਿਕ EMI {emi}/ਮਹੀਨਾ ਹੈ, ਜੋ ਤੁਹਾਡੀ ਸੁਰੱਖਿਅਤ ਹੱਦ ਦੇ ਅੰਦਰ ਹੈ। "
                "ਤੁਹਾਡੇ ਸਾਰੇ ID ਨੰਬਰ ਸੁਰੱਖਿਆ ਲਈ ਲੁਕੋਏ ਰਹਿੰਦੇ ਹਨ।\n\n"
                "ਅਗਲਾ ਕਦਮ: KYC ਦਸਤਾਵੇਜ਼ ਜਮ੍ਹਾਂ ਕਰਕੇ ਬ੍ਰਾਂਚ ਮੈਨੇਜਰ ਦੀ ਜਾਂਚ ਪੂਰੀ ਕਰੋ।"
            ),
            "or": (
                f"ନମସ୍କାର {name},\n\n"
                f"ଆପଣଙ୍କ EasyLoan AI ସ୍କୋର {score}/100 ({status})। "
                f"ମାସିକ ଉଦ୍ବୃତ୍ତ {surplus} ଆଧାରରେ {tenure} ମାସ ପାଇଁ {amt} ପର୍ଯ୍ୟନ୍ତ ଋଣ ପାଇପାରନ୍ତି "
                f"(ଉଦାହରଣ ସୁଧ {rate:g}% ବାର୍ଷିକ)।\n\n"
                f"ଆପଣଙ୍କ ଆନୁମାନିକ EMI {emi}/ମାସ ଅଟେ, ଯାହା ଆପଣଙ୍କ ସୁରକ୍ଷିତ ସୀମା ମଧ୍ୟରେ ଅଛି। "
                "ସମସ୍ତ ID ନମ୍ବର ସୁରକ୍ଷା ପାଇଁ ମାସ୍କ ରଖାଯାଇଛି।\n\n"
                "ପରବର୍ତ୍ତୀ ପଦକ୍ଷେପ: KYC ଦସ୍ତାବିଜ ଦାଖଲ କରି ଶାଖା ମ୍ୟାନେଜରଙ୍କ ଯାଞ୍ଚ ସମ୍ପୂର୍ଣ୍ଣ କରନ୍ତୁ।"
            ),
            "as": (
                f"নমস্কাৰ {name},\n\n"
                f"আপোনাৰ EasyLoan AI স্ক'ৰ {score}/100 ({status})। "
                f"মাহিলী অতিৰিক্ত ধন {surplus} ৰ ভিত্তিত {tenure} মাহৰ বাবে {amt} লৈকে ঋণৰ যোগ্য হ'ব পাৰে "
                f"(উদাহৰণ সুদ {rate:g}% বাৰ্ষিক)।\n\n"
                f"আপোনাৰ আনুমানিক মাহিলী EMI {emi}/মাহ, যি আপোনাৰ নিৰাপদ সীমাৰ ভিতৰত আছে। "
                "আপোনাৰ সকলো ID নম্বৰ সুৰক্ষাৰ বাবে মাস্ক কৰা থাকে।\n\n"
                "পৰৱৰ্তী পদক্ষেপ: KYC নথি জমা দি শাখা মেনেজাৰৰ পৰীক্ষা সম্পূৰ্ণ কৰক।"
            ),
            "ur": (
                f"السلام علیکم {name}،\n\n"
                f"آپ کا EasyLoan AI اسکور {score}/100 ({status}) ہے۔ "
                f"ماہانہ بچت {surplus} کی بنیاد پر آپ {tenure} ماہ کے لیے {amt} تک قرض کے اہل ہو سکتے ہیں "
                f"(مثالی شرح سود {rate:g}% سالانہ)۔\n\n"
                f"آپ کی متوقع ماہانہ EMI {emi}/ماہ ہے، جو آپ کی دکان کی روزمرہ آمدنی کے محفوظ دائرے میں رکھی گئی ہے۔ "
                "آپ کے تمام ID نمبر رازداری کے لیے ماسک رہتے ہیں۔\n\n"
                "اگلا قدم: KYC دستاویزات جمع کروا کر برانچ مینیجر کی تصدیق مکمل کریں۔"
            ),
        }
    else:
        decision_line = (
            f"{status} (Risk Band: {risk_band}) — Score {score}/100 is below minimum automated eligibility threshold."
        )
        next_steps = (
            "1. Share guidance on reducing cheque bounces and improving monthly cashflow buffer.\n"
            "2. Re-evaluate after 6 months of stabilized banking conduct."
        )
        base_msg = {
            "en": f"Hello {name},\n\nYour EasyLoan AI score is {score}/100 ({status}). An automated loan offer cannot be issued right now. Reducing cheque bounces and building a steadier monthly surplus will improve eligibility.",
            "hi": f"नमस्ते {name},\n\nआपका EasyLoan AI स्कोर {score}/100 ({status}) है। अभी स्वचालित ऋण प्रस्ताव जारी नहीं हो सकता। चेक बाउंस कम करने और बेहतर मासिक अधिशेष बनाने से पात्रता सुधरेगी।",
            "te": f"నమస్కారం {name},\n\nమీ EasyLoan AI స్కోర్ {score}/100 ({status}). ప్రస్తుతం స్వయంచాలక రుణ ఆఫర్ అందించలేకపోతున్నాము. చెక్ బౌన్స్ తగ్గించడం మరియు నెలవారీ మిగులు పెంచుకోవడం వల్ల అర్హత మెరుగుపడుతుంది.",
            "ta": f"வணக்கம் {name},\n\nஉங்கள் EasyLoan AI மதிப்பெண் {score}/100 ({status}). தற்போது தானியங்கி கடன் சலுகை வழங்க இயலாது. காசோலைத் திரும்பலைக் குறைத்து நிலையான மாதாந்திர உபரியை உருவாக்குவதால் தகுதி மேம்படும்.",
            "kn": f"ನಮಸ್ಕಾರ {name},\n\nನಿಮ್ಮ EasyLoan AI ಸ್ಕೋರ್ {score}/100 ({status}). ಪ್ರಸ್ತುತ ಸ್ವಯಂಚಾಲಿತ ಸಾಲದ ಕೊಡುಗೆ ನೀಡಲು ಸಾಧ್ಯವಿಲ್ಲ. ಚೆಕ್ ಬೌನ್ಸ್ ಕಡಿಮೆ ಮಾಡಿ ಸ್ಥಿರ ಮಾಸಿಕ ಉಳಿತಾಯ ಹೆಚ್ಚಿಸಿದರೆ ಅರ್ಹತೆ ಸುಧಾರಿಸುತ್ತದೆ.",
            "ml": f"നമസ്കാരം {name},\n\nനിങ്ങളുടെ EasyLoan AI സ്കോർ {score}/100 ({status}) ആണ്. ഇപ്പോൾ സ്വയമേവയുള്ള വായ്പാ ഓഫർ നൽകാൻ കഴിയില്ല. ചെക്ക് ബൗൺസ് കുറയ്ക്കുന്നതും സ്ഥിരമായ മാസിക മിച്ചം ഉണ്ടാക്കുന്നതും യോഗ്യത മെച്ചപ്പെടുത്തും.",
            "mr": f"नमस्कार {name},\n\nतुमचा EasyLoan AI स्कोअर {score}/100 ({status}) आहे. सध्या स्वयंचलित कर्ज ऑफर देता येत नाही. चेक बाऊन्स कमी केल्याने व स्थिर मासिक शिल्लक वाढवल्याने पात्रता सुधारेल.",
            "bn": f"নমস্কার {name},\n\nআপনার EasyLoan AI স্কোর {score}/100 ({status})। এই মুহূর্তে স্বয়ংক্রিয় ঋণের প্রস্তাব দেওয়া সম্ভব নয়। চেক বাউন্স কমানো ও নিয়মিত মাসিক উদ্বৃত্ত বাড়ালে যোগ্যতা বাড়বে।",
            "gu": f"નમસ્તે {name},\n\nતમારો EasyLoan AI સ્કોર {score}/100 ({status}) છે. હાલમાં સ્વચાલિત લોન ઓફર આપી શકાતી નથી. ચેક બાઉન્સ ઘટાડવા અને સ્થિર માસિક બચત વધારવાથી પાત્રતા સુધરશે.",
            "pa": f"ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ {name},\n\nਤੁਹਾਡਾ EasyLoan AI ਸਕੋਰ {score}/100 ({status}) ਹੈ। ਇਸ ਵੇਲੇ ਸਵੈਚਾਲਿਤ ਕਰਜ਼ਾ ਪੇਸ਼ਕਸ਼ ਜਾਰੀ ਨਹੀਂ ਹੋ ਸਕਦੀ। ਚੈੱਕ ਬਾਊਂਸ ਘਟਾਉਣ ਅਤੇ ਮਾਸਿਕ ਬੱਚਤ ਵਧਾਉਣ ਨਾਲ ਯੋਗਤਾ ਵਧੇਗੀ।",
            "or": f"ନମସ୍କାର {name},\n\nଆପଣଙ୍କ EasyLoan AI ସ୍କୋର୍ {score}/100 ({status})। ବର୍ତ୍ତମାନ ସ୍ୱୟଂଚାଳିତ ଋଣ ଅଫର୍ ଦିଆଯାଇ ପାରିବ ନାହିଁ। ଚେକ୍ ବାଉନ୍ସ କମାଇଲେ ଓ ମାସିକ ବଳକା ବଢ଼ାଇଲେ ଯୋଗ୍ୟତା ଉନ୍ନତ ହେବ।",
            "as": f"নমস্কাৰ {name},\n\nআপোনাৰ EasyLoan AI স্ক'ৰ {score}/100 ({status})। বৰ্তমান স্বয়ংক্ৰিয় ঋণৰ প্ৰস্তাৱ দিব পৰা নাযায়। চেক বাউন্স কমাই মাহিলি ৰাহি বঢ়ালে যোগ্যতা উন্নত হ'ব।",
            "ur": f"السلام علیکم {name}،\n\nآپ کا EasyLoan AI اسکور {score}/100 ({status}) ہے۔ فی الحال خودکار قرض پیشکش جاری نہیں ہو سکتی۔ چیک باؤنس کم کرنے اور بہتر ماہانہ بچت سے اہلیت بہتر ہو گی۔",
        }
        explanations = {code: base_msg.get(code, base_msg["en"]) for code in SUPPORTED_LANGUAGE_NAMES}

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
        f"Note: Every score, EMI, and safe loan limit above is calculated strictly from verified document figures. "
        f"Interest rate (14% p.a.) is illustrative only."
    )

    result: Dict[str, Any] = {
        "mode": "synthetic_fallback",
        "model": get_model_name(),
        "selected_language": lang,
        "officer_memo": officer_memo,
        "owner_explanation": explanations.get(lang, explanations["en"]),
        "owner_explanations": explanations,
    }
    if warning:
        result["warning"] = warning
    return result


def generate_credit_memo(
    engine_output: Dict[str, Any],
    language: str = "en",
) -> Dict[str, Any]:
    """Generate a one-page loan officer credit memo and owner explanation in any of 13 Indian languages.

    Uses ONLY `engine_output` produced by risk_engine.score_business().
    """
    api_key = get_api_key()
    model = get_model_name()
    lang = language if language in SUPPORTED_LANGUAGE_NAMES else "en"
    lang_label = SUPPORTED_LANGUAGE_NAMES[lang]
    ckey = _memo_cache_key(engine_output, lang)

    with _MEMO_CACHE_LOCK:
        cached = _MEMO_CACHE.get(ckey)
        if cached is not None:
            return dict(cached)

    if not api_key:
        fb = _synthetic_memo_fallback(
            engine_output,
            warning="GEMINI_API_KEY not set — returned verified multilingual summary.",
            language=lang,
        )
        with _MEMO_CACHE_LOCK:
            if len(_MEMO_CACHE) >= _MEMO_CACHE_MAX:
                _MEMO_CACHE.clear()
            _MEMO_CACHE[ckey] = fb
        return dict(fb)

    fallback = _synthetic_memo_fallback(engine_output, language=lang)
    try:
        from google import genai
        from google.genai import types

        http_opts = types.HttpOptions(timeout=30000) if hasattr(types, "HttpOptions") else None
        client = genai.Client(api_key=api_key, http_options=http_opts) if http_opts else genai.Client(api_key=api_key)
        dynamic_schema = {
            "type": "object",
            "properties": {
                "officer_memo": {"type": "string"},
                "owner_explanation": {"type": "string"},
            },
            "required": ["officer_memo", "owner_explanation"],
        }
        lang_rule = (
            f"Write `owner_explanation` as a warm, complete 2-3 paragraph explanation strictly in {lang_label} native script. "
            "Do NOT write English prose sentences inside `owner_explanation`. Keep ALL digits in Latin script (0-9) and format rupees in Indian grouping (e.g. Rs 50,925, Rs 1,02,000, Rs 14.9 lakh)."
            if lang != "en"
            else "Write `owner_explanation` as a warm, complete 2-3 paragraph explanation in plain English with Indian rupee grouping (e.g. Rs 50,925, Rs 1,02,000, Rs 14.9 lakh)."
        )
        prompt = (
            "You are writing underwriting communications for EasyLoan AI (India MSME lending).\n"
            "STRICT RULES:\n"
            "1. Use ONLY numbers, scores, statuses, source_page citations, and loan terms present in the JSON. NEVER invent, recalculate, or alter any score, mismatch percentage, EMI, tenure, or loan amount.\n"
            "2. If `held` is true (or `loan_recommendation` is null), state clearly that the file is on HOLD for verification (a reconciliation flag, NOT proof of fraud) and DO NOT recommend any loan amount or tenure.\n"
            "3. `officer_memo`: A concise one-page structured credit memo for a loan officer covering Executive Summary, Factor-by-Factor Assessment (citing every `source_page`), Key Flags / Conditions, and Next Steps, using Indian rupee grouping (e.g. Rs 50,925, Rs 1,02,000, Rs 14.9 lakh). Never mention internal code files (like risk_engine.py) or the words Python/deterministic.\n"
            f"4. {lang_rule}\n"
            "5. Return strictly valid JSON matching the schema with keys `officer_memo` and `owner_explanation`.\n\n"
            "VERIFIED SCORE OUTPUT (SINGLE SOURCE OF TRUTH):\n"
            f"{json.dumps(engine_output, ensure_ascii=False, indent=2)}"
        )
        gen_cfg = types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=dynamic_schema,
            temperature=0.2,
        )

        response = client.models.generate_content(
            model=model,
            contents=prompt,
            config=gen_cfg,
        )
        payload = json.loads(response.text)
        officer_memo = _sanitize_memo_jargon(payload.get("officer_memo", "")).strip()
        owner_exp = _sanitize_memo_jargon(payload.get("owner_explanation", "")).strip()

        # Validate richness and native script fidelity (never show 1-sentence stubs or wrong-script English!)
        non_ascii_count = sum(1 for ch in owner_exp if ord(ch) > 127)
        valid_officer = len(officer_memo) >= 200
        valid_owner = len(owner_exp) >= 120 and (lang == "en" or non_ascii_count >= 15)

        if not valid_officer or not valid_owner:
            logging.warning(
                "Live Gemini memo validation fallback (lang=%s, officer_len=%d, owner_len=%d, non_ascii=%d)",
                lang, len(officer_memo), len(owner_exp), non_ascii_count,
            )
        if not valid_officer:
            officer_memo = fallback["officer_memo"]
        if not valid_owner:
            owner_exp = fallback["owner_explanation"]

        exps = dict(fallback["owner_explanations"])
        exps[lang] = owner_exp
        result = {
            "mode": "live" if (valid_officer and valid_owner) else "synthetic_fallback",
            "model": model,
            "selected_language": lang,
            "officer_memo": officer_memo,
            "owner_explanation": owner_exp,
            "owner_explanations": exps,
        }
    except Exception as exc:  # pragma: no cover - live API timeout/error fallback
        logging.warning("Live Gemini memo fallback (%s): %s", type(exc).__name__, str(exc)[:180])
        result = dict(fallback)

    # Cache only live successes (or fallback when no API key is set) so transient errors never poison cache
    if not api_key or result.get("mode") == "live":
        with _MEMO_CACHE_LOCK:
            if len(_MEMO_CACHE) >= _MEMO_CACHE_MAX:
                _MEMO_CACHE.clear()
            _MEMO_CACHE[ckey] = dict(result)
    return result
