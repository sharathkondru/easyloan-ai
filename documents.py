"""Government document checklist and ID masking for EasyLoan AI.

IMPORTANT:
- All displayed ID numbers MUST be masked to show only the last 4 characters.
- This checklist explains document completeness and its impact on the
  15-point Documentation & Fraud Integrity factor without altering risk_engine.py.
"""

from __future__ import annotations

from typing import Any, Dict, List, Optional


def mask_id(raw_value: Optional[str]) -> str:
    """Mask an identifier so only the last 4 characters are visible."""
    if not raw_value:
        return ""
    clean = str(raw_value).strip()
    if not clean:
        return ""
    if len(clean) <= 4:
        return "X" * len(clean)
    return ("X" * (len(clean) - 4)) + clean[-4:]


# Synthetic demo document metadata (all IDs are fictional and masked before return).
_DEMO_DOC_RECORDS: Dict[str, Dict[str, Dict[str, str]]] = {
    "sri-lakshmi-kirana": {
        "pan": {"status": "VERIFIED", "id": "AAQPL4829K"},
        "gst_registration": {"status": "VERIFIED", "id": "36AAQPL4829K1Z4"},
        "udyam": {"status": "VERIFIED", "id": "UDYAM-TS-02-0048192"},
        "bank_statement_6m": {"status": "VERIFIED", "id": "HDFC-502000192847"},
        "itr": {"status": "VERIFIED", "id": "ITR4-ACK-89304172"},
        "address_proof": {"status": "VERIFIED", "id": "TSSPDCL-88201943"},
        "shop_licence": {"status": "VERIFIED", "id": "GHMC-TL-2025-6109"},
    },
    "ananya-textiles": {
        "pan": {"status": "VERIFIED", "id": "BJKPA9032D"},
        "gst_registration": {"status": "VERIFIED", "id": "37BJKPA9032D1Z8"},
        "udyam": {"status": "UPLOADED", "id": "UDYAM-AP-04-0071285"},
        "bank_statement_6m": {"status": "VERIFIED", "id": "ICICI-004805013421"},
        "itr": {"status": "MISSING", "id": ""},
        "address_proof": {"status": "VERIFIED", "id": "APCPDCL-44190822"},
        "shop_licence": {"status": "UPLOADED", "id": "VMC-SHP-2024-3910"},
    },
    "city-mobile-accessories": {
        "pan": {"status": "VERIFIED", "id": "CHGPS6194M"},
        "gst_registration": {"status": "VERIFIED", "id": "36CHGPS6194M1Z2"},
        "udyam": {"status": "VERIFIED", "id": "UDYAM-TS-09-0033814"},
        "bank_statement_6m": {"status": "VERIFIED", "id": "SBI-0000003819274"},
        "itr": {"status": "UPLOADED", "id": "ITR4-ACK-77210945"},
        "address_proof": {"status": "VERIFIED", "id": "TSNPDCL-55102938"},
        "shop_licence": {"status": "MISSING", "id": ""},
    },
    "ravi-traders": {
        "pan": {"status": "VERIFIED", "id": "DKRPR2281F"},
        "gst_registration": {"status": "UPLOADED", "id": "37DKRPR2281F1Z9"},
        "udyam": {"status": "MISSING", "id": ""},
        "bank_statement_6m": {"status": "VERIFIED", "id": "AXIS-919020048312"},
        "itr": {"status": "MISSING", "id": ""},
        "address_proof": {"status": "UPLOADED", "id": "APCPDCL-99201451"},
        "shop_licence": {"status": "MISSING", "id": ""},
    },
    "quickdeals-wholesale": {
        "pan": {"status": "VERIFIED", "id": "ELNPQ7750C"},
        "gst_registration": {"status": "REVIEW", "id": "37ELNPQ7750C1Z1"},
        "udyam": {"status": "VERIFIED", "id": "UDYAM-AP-11-0092041"},
        "bank_statement_6m": {"status": "REVIEW", "id": "KOTAK-7213904811"},
        "itr": {"status": "UPLOADED", "id": "ITR3-ACK-61829034"},
        "address_proof": {"status": "VERIFIED", "id": "APEPDCL-33018492"},
        "shop_licence": {"status": "VERIFIED", "id": "GVMC-TL-2025-8274"},
    },
}

_CHECKLIST_TEMPLATE: List[Dict[str, Any]] = [
    {
        "id": "pan",
        "key": "doc_pan",
        "name": "PAN Card",
        "category": "Identity",
        "required": True,
        "missing_hint": "Upload clear PAN card of proprietor or business entity for KYC and credit bureau match.",
        "score_impact": "Core KYC prerequisite; missing PAN blocks sanction verification even if cashflow score passes.",
    },
    {
        "id": "gst_registration",
        "key": "doc_gst",
        "name": "GST Registration (REG-06)",
        "category": "Tax & Revenue",
        "required": True,
        "missing_hint": "Submit active GST registration certificate and latest GSTR-3B filings.",
        "score_impact": "Directly feeds the 9-pt GST vs bank reconciliation check (>25% gap triggers HOLD).",
    },
    {
        "id": "udyam",
        "key": "doc_udyam",
        "name": "Udyam Registration",
        "category": "MSME Status",
        "required": True,
        "missing_hint": "Register free at udyamregistration.gov.in to confirm MSME classification.",
        "score_impact": "Supports documentation completeness (up to +2 pts of the 6-pt completeness sub-score) and priority-sector eligibility.",
    },
    {
        "id": "bank_statement_6m",
        "key": "doc_bank",
        "name": "Bank Statement (6 Months)",
        "category": "Cashflow",
        "required": True,
        "missing_hint": "Upload original e-PDF statements (not scanned photos) for all active business accounts.",
        "score_impact": "Required for cashflow stability (25), repayment capacity (25), banking discipline (15), and GST cross-check.",
    },
    {
        "id": "itr",
        "key": "doc_itr",
        "name": "Income Tax Return (ITR)",
        "category": "Tax & Revenue",
        "required": False,
        "missing_hint": "Provide latest FY ITR-3 or ITR-4 acknowledgment to corroborate net business surplus.",
        "score_impact": "Strengthens lender confidence and speeds conditional approvals into final sanction.",
    },
    {
        "id": "address_proof",
        "key": "doc_address",
        "name": "Business Address Proof",
        "category": "Compliance",
        "required": True,
        "missing_hint": "Upload recent electricity bill, property tax receipt, or registered rent agreement.",
        "score_impact": "Confirms physical shop/warehouse existence during field verification.",
    },
    {
        "id": "shop_licence",
        "key": "doc_shop",
        "name": "Shop & Establishment / Trade Licence",
        "category": "Compliance",
        "required": True,
        "missing_hint": "Submit municipal trade licence or State Shop & Establishment registration.",
        "score_impact": "Verifies lawful operating continuity; missing licence adds a pre-disbursal condition.",
    },
]


def build_document_checklist(
    business_id: Optional[str] = None,
    docs_submitted_count: int = 2,
    held: bool = False,
    custom_statuses: Optional[Dict[str, Dict[str, str]]] = None,
) -> Dict[str, Any]:
    """Return the 7-item government document checklist with strictly masked IDs."""
    records = custom_statuses or _DEMO_DOC_RECORDS.get(business_id or "", {})
    items: List[Dict[str, Any]] = []
    verified = 0
    uploaded = 0
    missing = 0
    review = 0

    for idx, tpl in enumerate(_CHECKLIST_TEMPLATE):
        doc_id = tpl["id"]
        rec = records.get(doc_id)
        if rec:
            status = rec.get("status", "MISSING").upper()
            raw_id = rec.get("id", "")
        else:
            # Sensible default for newly uploaded / custom businesses
            if doc_id == "bank_statement_6m":
                status = "REVIEW" if held else "UPLOADED"
                raw_id = "ACCT-00001948"
            elif doc_id == "gst_registration" and docs_submitted_count >= 2:
                status = "REVIEW" if held else "UPLOADED"
                raw_id = "36DEMOO0000A1Z5"
            elif idx == 0:
                status = "UPLOADED"
                raw_id = "DEMOP0000A"
            else:
                status = "MISSING"
                raw_id = ""

        if status == "VERIFIED":
            verified += 1
        elif status == "UPLOADED":
            uploaded += 1
        elif status == "REVIEW":
            review += 1
        else:
            missing += 1

        items.append(
            {
                "id": doc_id,
                "key": tpl["key"],
                "name": tpl["name"],
                "category": tpl["category"],
                "required": tpl["required"],
                "status": status,
                "masked_id": mask_id(raw_id) if raw_id else "",
                "missing_hint": "" if status == "VERIFIED" else tpl["missing_hint"],
                "score_impact": tpl["score_impact"],
            }
        )

    total = len(items)
    readiness_pct = round(((verified + uploaded * 0.7 + review * 0.3) / max(total, 1)) * 100)
    return {
        "business_id": business_id,
        "total_documents": total,
        "verified_count": verified,
        "uploaded_count": uploaded,
        "review_count": review,
        "missing_count": missing,
        "readiness_pct": readiness_pct,
        "id_masking_policy": "Only last 4 characters displayed; raw IDs are never returned.",
        "items": items,
    }
