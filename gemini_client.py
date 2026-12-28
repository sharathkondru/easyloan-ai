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


def _format_inr_simple(amount: float) -> str:
    val = int(round(amount))
    if val >= 100_000:
        return f"Rs {val / 100_000:.1f} lakh"
    return f"Rs {val:,}"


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
        explanations = {
            "en": (
                f"Hello {name},\n\n"
                f"Your EasyLoan AI score is {score}/100, and your application is on HOLD for verification. "
                f"Our check found a {mismatch}% gap between your GST sales and bank deposits (above the 25% threshold). "
                "This is only a verification flag, NOT proof of fraud.\n\n"
                "No loan amount is recommended while held. Please share any other business bank statements or a GST-bank reconciliation note."
            ),
            "hi": (
                f"नमस्ते {name},\n\n"
                f"आपका EasyLoan AI स्कोर {score}/100 है और आपका आवेदन सत्यापन के लिए HOLD (रोका गया) है। "
                f"GST बिक्री और बैंक जमा में {mismatch}% का अंतर पाया गया है (25% सीमा से अधिक)। "
                "यह केवल सत्यापन का संकेत है, धोखाधड़ी का प्रमाण नहीं है।\n\n"
                "HOLD के दौरान कोई ऋण राशि सुझाई नहीं गई है। कृपया अन्य बैंक स्टेटमेंट या GST-बैंक मिलान विवरण साझा करें।"
            ),
            "te": (
                f"నమస్కారం {name},\n\n"
                f"మీ EasyLoan AI స్కోర్ {score}/100 మరియు మీ దరఖాస్తు పరిశీలన కోసం HOLD (నిలిపివేత) లో ఉంది. "
                f"GST అమ్మకాలు మరియు బ్యాంక్ డిపాజిట్ల మధ్య {mismatch}% తేడా ఉంది (25% పరిమితి కంటే ఎక్కువ). "
                "ఇది కేవలం పరిశీలన గుర్తు మాత్రమే, మోసానికి ఆధారం కాదు.\n\n"
                "పరిశీలన పూర్తయ్యే వరకు రుణ మొత్తం సూచించబడదు. దయచేసి ఇతర బ్యాంక్ స్టేట్‌మెంట్లు లేదా GST-బ్యాంక్ సరిపోలిక వివరాలు పంపండి."
            ),
            "ta": (
                f"வணக்கம் {name},\n\n"
                f"உங்கள் EasyLoan AI மதிப்பெண் {score}/100. உங்கள் விண்ணப்பம் சரிபார்ப்புக்காக HOLD நிலையில் உள்ளது. "
                f"GST விற்பனைக்கும் வங்கி வைப்புக்கும் இடையே {mismatch}% வித்தியாசம் உள்ளது (25% வரம்புக்கு மேல்). "
                "இது சரிபார்ப்புக் குறிப்பு மட்டுமே; மோசடிக்கான ஆதாரம் அல்ல.\n\n"
                "HOLD நிலையில் கடன் தொகை பரிந்துரைக்கப்படாது. மற்ற வங்கி அறிக்கைகளைப் பகிரவும்."
            ),
            "kn": (
                f"ನಮಸ್ಕಾರ {name},\n\n"
                f"ನಿಮ್ಮ EasyLoan AI ಸ್ಕೋರ್ {score}/100. ನಿಮ್ಮ ಅರ್ಜಿ ಪರಿಶೀಲನೆಗಾಗಿ HOLD ನಲ್ಲಿದೆ. "
                f"GST ಮಾರಾಟ ಮತ್ತು ಬ್ಯಾಂಕ್ ಠೇವಣಿಗಳ ನಡುವೆ {mismatch}% ವ್ಯತ್ಯಾಸವಿದೆ (25% ಮಿತಿಗಿಂತ ಹೆಚ್ಚು). "
                "ಇದು ಪರಿಶೀಲನಾ ಸೂಚನೆ ಮಾತ್ರ, ವಂಚನೆಯ ಪುರಾವೆಯಲ್ಲ.\n\n"
                "HOLD ಅವಧಿಯಲ್ಲಿ ಸಾಲದ ಮೊತ್ತವನ್ನು ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ. ದಯವಿಟ್ಟು ಇತರ ಬ್ಯಾಂಕ್ ಸ್ಟೇಟ್‌ಮೆಂಟ್‌ಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ."
            ),
            "ml": (
                f"നമസ്കാരം {name},\n\n"
                f"നിങ്ങളുടെ EasyLoan AI സ്കോർ {score}/100 ആണ്. അപേക്ഷ പരിശോധനയ്ക്കായി HOLD ചെയ്തിരിക്കുന്നു. "
                f"GST വിൽപ്പനയും ബാങ്ക് നിക്ഷേപവും തമ്മിൽ {mismatch}% വ്യത്യാസമുണ്ട് (25% പരിധിക്ക് മുകളിൽ). "
                "ഇത് ഒരു പരിശോധനാ സൂചന മാത്രമാണ്, തട്ടിപ്പിന്റെ തെളിവല്ല.\n\n"
                "HOLD സമയത്ത് വായ്പാ തുക നിർദ്ദേശിക്കുന്നില്ല. മറ്റ് ബാങ്ക് സ്റ്റേറ്റ്മെന്റുകൾ പങ്കിടുക."
            ),
            "mr": (
                f"नमस्कार {name},\n\n"
                f"तुमचा EasyLoan AI स्कोर {score}/100 आहे आणि अर्ज पडताळणीसाठी HOLD वर आहे. "
                f"GST विक्री आणि बँक ठेवींमध्ये {mismatch}% तफावत आहे (25% मर्यादेपेक्षा जास्त). "
                "हे फक्त पडताळणीचे चिन्ह आहे, फसवणुकीचा पुरावा नाही.\n\n"
                "HOLD दरम्यान कोणतीही कर्ज रक्कम सुचवली जाणार नाही. कृपया इतर बँक स्टेटमेंट शेअर करा."
            ),
            "bn": (
                f"নমস্কার {name},\n\n"
                f"আপনার EasyLoan AI স্কোর {score}/100 এবং আবেদনটি যাচাইয়ের জন্য HOLD অবস্থায় আছে। "
                f"GST বিক্রয় ও ব্যাংক জমার মধ্যে {mismatch}% পার্থক্য রয়েছে (25% সীমার বেশি)। "
                "এটি শুধুমাত্র যাচাইয়ের চিহ্ন, প্রতারণার প্রমাণ নয়।\n\n"
                "HOLD থাকাকালীন কোনো ঋণের পরিমাণ সুপারিশ করা হবে না। অনুগ্রহ করে অন্যান্য ব্যাংক স্টেটমেন্ট জমা দিন।"
            ),
            "gu": (
                f"નમસ્તે {name},\n\n"
                f"તમારો EasyLoan AI સ્કોર {score}/100 છે અને અરજી ચકાસણી માટે HOLD પર છે. "
                f"GST વેચાણ અને બેંક ડિપોઝિટ વચ્ચે {mismatch}% તફાવત છે (25% મર્યાદાથી વધુ). "
                "આ માત્ર ચકાસણીનું ચિહ્ન છે, છેતરપિંડીનો પુરાવો નથી.\n\n"
                "HOLD દરમિયાન કોઈ લોન રકમની ભલામણ કરવામાં આવતી નથી. કૃપા કરીને અન્ય બેંક સ્ટેટમેન્ટ શેર કરો."
            ),
            "pa": (
                f"ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name},\n\n"
                f"ਤੁਹਾਡਾ EasyLoan AI ਸਕੋਰ {score}/100 ਹੈ ਅਤੇ ਅਰਜ਼ੀ ਜਾਂਚ ਲਈ HOLD ਉੱਤੇ ਹੈ। "
                f"GST ਵਿਕਰੀ ਅਤੇ ਬੈਂਕ ਜਮ੍ਹਾਂ ਵਿੱਚ {mismatch}% ਅੰਤਰ ਹੈ (25% ਹੱਦ ਤੋਂ ਵੱਧ)। "
                "ਇਹ ਸਿਰਫ਼ ਜਾਂਚ ਦਾ ਸੰਕੇਤ ਹੈ, ਧੋਖਾਧੜੀ ਦਾ ਸਬੂਤ ਨਹੀਂ।\n\n"
                "HOLD ਦੌਰਾਨ ਕੋਈ ਲੋਨ ਰਕਮ ਸੁਝਾਈ ਨਹੀਂ ਜਾਂਦੀ। ਕਿਰਪਾ ਕਰਕੇ ਹੋਰ ਬੈਂਕ ਸਟੇਟਮੈਂਟਾਂ ਸਾਂਝੀਆਂ ਕਰੋ।"
            ),
            "or": (
                f"ନମସ୍କାର {name},\n\n"
                f"ଆପଣଙ୍କ EasyLoan AI ସ୍କୋର {score}/100 ଏବଂ ଆବେଦନ ଯାଞ୍ଚ ପାଇଁ HOLD ଅଛି। "
                f"GST ବିକ୍ରୟ ଏବଂ ବ୍ୟାଙ୍କ ଜମା ମଧ୍ୟରେ {mismatch}% ପାର୍ଥକ୍ୟ ଅଛି (25% ସୀମାରୁ ଅଧିକ)। "
                "ଏହା କେବଳ ଯାଞ୍ଚର ସଙ୍କେତ, ଠକେଇର ପ୍ରମାଣ ନୁହେଁ।\n\n"
                "HOLD ସମୟରେ କୌଣସି ଋଣ ପରିମାଣ ସୁପାରିଶ କରାଯାଏ ନାହିଁ। ଦୟାକରି ଅନ୍ୟ ବ୍ୟାଙ୍କ ଷ୍ଟେଟମେଣ୍ଟ ଦିଅନ୍ତୁ।"
            ),
            "as": (
                f"নমস্কাৰ {name},\n\n"
                f"আপোনাৰ EasyLoan AI স্ক'ৰ {score}/100 আৰু আবেদন পৰীক্ষাৰ বাবে HOLD ত আছে। "
                f"GST বিক্ৰী আৰু বেংক জমাৰ মাজত {mismatch}% পাৰ্থক্য আছে (25% সীমাৰ ওপৰত)। "
                "এইটো কেৱল পৰীক্ষাৰ সংকেত, প্ৰতাৰণাৰ প্ৰমাণ নহয়।\n\n"
                "HOLD অৱস্থাত কোনো ঋণৰ পৰিমাণ প্ৰস্তাৱ কৰা নহয়। অনুগ্ৰহ কৰি অন্যান্য বেংক ষ্টেটমেণ্ট শ্বেয়াৰ কৰক।"
            ),
            "ur": (
                f"السلام علیکم {name}،\n\n"
                f"آپ کا EasyLoan AI اسکور {score}/100 ہے اور آپ کی درخواست تصدیق کے لیے HOLD پر ہے۔ "
                f"GST فروخت اور بینک ڈپازٹس میں {mismatch}% فرق پایا گیا ہے (25% حد سے زیادہ)۔ "
                "یہ صرف تصدیق کا اشارہ ہے، دھوکہ دہی کا ثبوت نہیں ہے۔\n\n"
                "HOLD کے دوران کوئی قرض کی رقم تجویز نہیں کی جاتی۔ براہ کرم دیگر بینک اسٹیٹمنٹس فراہم کریں۔"
            ),
        }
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
        explanations = {
            "en": (
                f"Hello {name},\n\n"
                f"Your EasyLoan AI score is {score}/100 ({status}). "
                f"Based on your verified monthly surplus of {surplus}, you may be eligible for up to {amt} "
                f"for {tenure} months at illustrative {rate:g}% p.a. (estimated EMI {emi}/month).\n\n"
                "Next step: submit KYC documents and complete lender verification."
            ),
            "hi": (
                f"नमस्ते {name},\n\n"
                f"आपका EasyLoan AI स्कोर {score}/100 ({status}) है। "
                f"सत्यापित मासिक अधिशेष {surplus} के आधार पर आप {tenure} महीनों के लिए {amt} तक के ऋण के पात्र हो सकते हैं "
                f"(उदाहरण दर {rate:g}% प्रति वर्ष, अनुमानित EMI {emi}/माह)।\n\n"
                "अगला कदम: KYC दस्तावेज़ जमा करें और बैंक सत्यापन पूरा करें।"
            ),
            "te": (
                f"నమస్కారం {name},\n\n"
                f"మీ EasyLoan AI స్కోర్ {score}/100 ({status}). "
                f"మీ ధృవీకరించబడిన నెలవారీ మిగులు {surplus} ఆధారంగా, మీరు {tenure} నెలలకు {amt} వరకు రుణానికి అర్హులు కావచ్చు "
                f"(ఉదాహరణ వడ్డీ {rate:g}%, అంచనా EMI {emi}/నెల).\n\n"
                "తదుపరి దశ: KYC పత్రాలను సమర్పించి బ్యాంక్ ధృవీకరణ పూర్తి చేయండి."
            ),
            "ta": (
                f"வணக்கம் {name},\n\n"
                f"உங்கள் EasyLoan AI மதிப்பெண் {score}/100 ({status}). "
                f"மாதாந்திர உபரி {surplus} அடிப்படையில் {tenure} மாதங்களுக்கு {amt} வரை கடன் பெற தகுதியிருக்கலாம் "
                f"(உதாரண வட்டி {rate:g}%, மதிப்பிடப்பட்ட EMI {emi}/மாதம்).\n\n"
                "அடுத்த படி: KYC ஆவணங்களைச் சமர்ப்பித்து சரிபார்ப்பை முடிக்கவும்."
            ),
            "kn": (
                f"ನಮಸ್ಕಾರ {name},\n\n"
                f"ನಿಮ್ಮ EasyLoan AI ಸ್ಕೋರ್ {score}/100 ({status}). "
                f"ಮಾಸಿಕ ಹೆಚ್ಚುವರಿ {surplus} ಆಧಾರದ ಮೇಲೆ {tenure} ತಿಂಗಳಿಗೆ {amt} ವರೆಗೆ ಸಾಲ ಪಡೆಯಬಹುದು "
                f"(ಉದಾಹರಣೆ ಬಡ್ಡಿ {rate:g}%, ಅಂದಾಜು EMI {emi}/ತಿಂಗಳು).\n\n"
                "ಮುಂದಿನ ಹಂತ: KYC ದಾಖಲೆಗಳನ್ನು ಸಲ್ಲಿಸಿ ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಳಿಸಿ."
            ),
            "ml": (
                f"നമസ്കാരം {name},\n\n"
                f"നിങ്ങളുടെ EasyLoan AI സ്കോർ {score}/100 ({status}) ആണ്. "
                f"പ്രതിമാസ മിച്ചം {surplus} അടിസ്ഥാനമാക്കി {tenure} മാസത്തേക്ക് {amt} വരെ വായ്പയ്ക്ക് അർഹതയുണ്ടാകാം "
                f"(ഉദാഹരണ പലിശ {rate:g}%, EMI {emi}/മാസം).\n\n"
                "അടുത്ത ഘട്ടം: KYC രേഖകൾ സമർപ്പിച്ച് പരിശോധന പൂർത്തിയാക്കുക."
            ),
            "mr": (
                f"नमस्कार {name},\n\n"
                f"तुमचा EasyLoan AI स्कोर {score}/100 ({status}) आहे. "
                f"मासिक शिल्लक {surplus} च्या आधारे {tenure} महिन्यांसाठी {amt} पर्यंत कर्ज मिळू शकते "
                f"(उदाहरण व्याज {rate:g}%, अंदाजे EMI {emi}/महिना).\n\n"
                "पुढील पाऊल: KYC कागदपत्रे जमा करून पडताळणी पूर्ण करा."
            ),
            "bn": (
                f"নমস্কার {name},\n\n"
                f"আপনার EasyLoan AI স্কোর {score}/100 ({status})। "
                f"মাসিক উদ্বৃত্ত {surplus}-এর ভিত্তিতে {tenure} মাসের জন্য {amt} পর্যন্ত ঋণের যোগ্য হতে পারেন "
                f"(উদাহরণ সুদ {rate:g}%, আনুমানিক EMI {emi}/মাস)।\n\n"
                "পরবর্তী ধাপ: KYC নথি জমা দিয়ে যাচাই সম্পূর্ণ করুন।"
            ),
            "gu": (
                f"નમસ્તે {name},\n\n"
                f"તમારો EasyLoan AI સ્કોર {score}/100 ({status}) છે. "
                f"માસિક સરપ્લસ {surplus} ના આધારે {tenure} મહિના માટે {amt} સુધીની લોન માટે પાત્ર થઈ શકો છો "
                f"(ઉદાહરણ વ્યાજ {rate:g}%, અંદાજિત EMI {emi}/મહિનો).\n\n"
                "આગલું પગલું: KYC દસ્તાવેજો સબમિટ કરી ચકાસણી પૂર્ણ કરો."
            ),
            "pa": (
                f"ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name},\n\n"
                f"ਤੁਹਾਡਾ EasyLoan AI ਸਕੋਰ {score}/100 ({status}) ਹੈ। "
                f"ਮਾਸਿਕ ਬੱਚਤ {surplus} ਦੇ ਆਧਾਰ 'ਤੇ ਤੁਸੀਂ {tenure} ਮਹੀਨਿਆਂ ਲਈ {amt} ਤੱਕ ਦੇ ਲੋਨ ਦੇ ਯੋਗ ਹੋ ਸਕਦੇ ਹੋ "
                f"(ਉਦਾਹਰਨ ਵਿਆਜ {rate:g}%, ਅੰਦਾਜ਼ਨ EMI {emi}/ਮਹੀਨਾ)।\n\n"
                "ਅਗਲਾ ਕਦਮ: KYC ਦਸਤਾਵੇਜ਼ ਜਮ੍ਹਾਂ ਕਰਕੇ ਜਾਂਚ ਪੂਰੀ ਕਰੋ।"
            ),
            "or": (
                f"ନମସ୍କାର {name},\n\n"
                f"ଆପଣଙ୍କ EasyLoan AI ସ୍କୋର {score}/100 ({status})। "
                f"ମାସିକ ଉଦ୍ବୃତ୍ତ {surplus} ଆଧାରରେ {tenure} ମାସ ପାଇଁ {amt} ପର୍ଯ୍ୟନ୍ତ ଋଣ ପାଇପାରନ୍ତି "
                f"(ଉଦାହରଣ ସୁଧ {rate:g}%, ଆନୁମାନିକ EMI {emi}/ମାସ)।\n\n"
                "ପରବର୍ତ୍ତୀ ପଦକ୍ଷେପ: KYC ଦସ୍ତାବିଜ ଦାଖଲ କରି ଯାଞ୍ଚ ସମ୍ପୂର୍ଣ୍ଣ କରନ୍ତୁ।"
            ),
            "as": (
                f"নমস্কাৰ {name},\n\n"
                f"আপোনাৰ EasyLoan AI স্ক'ৰ {score}/100 ({status})। "
                f"মাহিলী অতিৰিক্ত ধন {surplus} ৰ ভিত্তিত {tenure} মাহৰ বাবে {amt} লৈকে ঋণৰ যোগ্য হ'ব পাৰে "
                f"(উদাহৰণ সুদ {rate:g}%, আনুমানিক EMI {emi}/মাহ)।\n\n"
                "পৰৱৰ্তী পদক্ষেপ: KYC নথি জমা দি পৰীক্ষা সম্পূৰ্ণ কৰক।"
            ),
            "ur": (
                f"السلام علیکم {name}،\n\n"
                f"آپ کا EasyLoan AI اسکور {score}/100 ({status}) ہے۔ "
                f"ماہانہ بچت {surplus} کی بنیاد پر آپ {tenure} ماہ کے لیے {amt} تک قرض کے اہل ہو سکتے ہیں "
                f"(مثالی شرح سود {rate:g}% سالانہ، اندازہ EMI {emi}/ماہ)۔\n\n"
                "اگلا قدم: KYC دستاویزات جمع کروا کر تصدیق مکمل کریں۔"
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
        f"Note: Scoring and loan sizing are 100% deterministic (risk_engine.py). "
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

    if not api_key:
        return _synthetic_memo_fallback(
            engine_output,
            warning="GEMINI_API_KEY not set — returned deterministic multilingual fallback memo.",
            language=lang,
        )

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)
        dynamic_schema = {
            "type": "object",
            "properties": {
                "officer_memo": {"type": "string"},
                "owner_explanation": {"type": "string"},
                "owner_explanations": {
                    "type": "object",
                    "properties": {
                        "en": {"type": "string"},
                        "hi": {"type": "string"},
                        "te": {"type": "string"},
                        lang: {"type": "string"},
                    },
                    "required": list(dict.fromkeys(["en", "hi", "te", lang])),
                },
            },
            "required": ["officer_memo", "owner_explanation", "owner_explanations"],
        }
        prompt = (
            f"{MEMO_SYSTEM_PROMPT}\n\n"
            f"PRIMARY SELECTED OWNER LANGUAGE: {lang_label} (code: {lang}).\n"
            "Always keep ALL digits in Latin script (0-9). Never use native Indic digits.\n\n"
            "DETERMINISTIC RISK ENGINE OUTPUT (SINGLE SOURCE OF TRUTH):\n"
            f"{json.dumps(engine_output, ensure_ascii=False, indent=2)}"
        )
        response = client.models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=dynamic_schema,
                temperature=0.2,
            ),
        )
        payload = json.loads(response.text)
        exps = payload.get("owner_explanations", {})
        selected_text = payload.get("owner_explanation") or exps.get(lang) or exps.get("en", "")
        exps[lang] = selected_text
        return {
            "mode": "live",
            "model": model,
            "selected_language": lang,
            "officer_memo": payload.get("officer_memo", ""),
            "owner_explanation": selected_text,
            "owner_explanations": exps,
        }
    except Exception as exc:  # pragma: no cover - live API error fallback
        return _synthetic_memo_fallback(
            engine_output,
            warning=f"Live Gemini memo generation unavailable ({type(exc).__name__}); used deterministic fallback.",
            language=lang,
        )
