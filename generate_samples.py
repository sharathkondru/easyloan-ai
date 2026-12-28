"""Generate realistic Indian synthetic sample PDF packs for EasyLoan AI.

Generates 6 multi-page PDF files in sample_docs/:
  1. sri_lakshmi_kirana_pack.pdf      -> 88  | APPROVED    | Rs 14.9 lakh / 36m
  2. ananya_textiles_pack.pdf         -> 68  | CONDITIONAL | Rs 5.4 lakh / 24m
  3. city_mobile_accessories_pack.pdf -> 64  | CONDITIONAL | Rs 3.9 lakh / 24m
  4. ravi_traders_pack.pdf            -> 41  | CONDITIONAL | Rs 80,000 / 18m
  5. quickdeals_wholesale_pack.pdf    -> 62  | HOLD (44%)  | None while held
  6. kaveri_agro_pack.pdf             -> 92  | APPROVED    | Rs 13.0 lakh / 36m

Every page carries the footer: "SYNTHETIC SAMPLE - EasyLoan AI Demo"
"""

from __future__ import annotations

from pathlib import Path
from typing import Any, Dict, List

from demo_data import list_demos
from risk_engine import format_inr, score_business

FOOTER_TEXT = "SYNTHETIC SAMPLE - EasyLoan AI Demo"
SAMPLE_DIR = Path(__file__).resolve().parent / "sample_docs"

KAVERI_AGRO_DATA: Dict[str, Any] = {
    "id": "kaveri-agro-foods",
    "business_name": "Kaveri Agro Foods",
    "owner_name": "Kaveri Subba Rao",
    "sector": "Food & Grain Trading",
    "location": "Nellore, Andhra Pradesh",
    "is_synthetic": True,
    "months_analyzed": 6,
    "positive_cashflow_months": 6,
    "inflow_volatility_cv": 0.048,
    "monthly_inflows": [480000, 520000, 490000, 540000, 470000, 500000],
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

SAMPLE_PACK_CATALOG: List[Dict[str, Any]] = [
    {
        "filename": "sri_lakshmi_kirana_pack.pdf",
        "business_id": "sri-lakshmi-kirana",
        "title": "Sri Lakshmi Kirana — Full 3-Doc Pack",
        "expected_score": 88,
        "expected_status": "APPROVED",
        "expected_offer": "Rs 14.9 lakh / 36m",
        "is_live_sample": False,
    },
    {
        "filename": "ananya_textiles_pack.pdf",
        "business_id": "ananya-textiles",
        "title": "Ananya Textiles — Bank + GST Pack",
        "expected_score": 68,
        "expected_status": "CONDITIONAL",
        "expected_offer": "Rs 5.4 lakh / 24m",
        "is_live_sample": False,
    },
    {
        "filename": "city_mobile_accessories_pack.pdf",
        "business_id": "city-mobile-accessories",
        "title": "City Mobile Accessories — Full 3-Doc Pack",
        "expected_score": 64,
        "expected_status": "CONDITIONAL",
        "expected_offer": "Rs 3.9 lakh / 24m",
        "is_live_sample": False,
    },
    {
        "filename": "ravi_traders_pack.pdf",
        "business_id": "ravi-traders",
        "title": "Ravi Traders — Bank + GST Pack",
        "expected_score": 41,
        "expected_status": "CONDITIONAL",
        "expected_offer": "Rs 80,000 / 18m",
        "is_live_sample": False,
    },
    {
        "filename": "quickdeals_wholesale_pack.pdf",
        "business_id": "quickdeals-wholesale",
        "title": "QuickDeals Wholesale — GST Mismatch HOLD Pack",
        "expected_score": 62,
        "expected_status": "HOLD",
        "expected_offer": "None (HELD · 44% mismatch)",
        "is_live_sample": False,
    },
    {
        "filename": "kaveri_agro_pack.pdf",
        "business_id": "kaveri-agro-foods",
        "title": "Kaveri Agro Foods — Live Extraction Sample",
        "expected_score": 92,
        "expected_status": "APPROVED",
        "expected_offer": "Rs 13.0 lakh / 36m",
        "is_live_sample": True,
    },
]

_MONTHS = ["Jul 2026", "Aug 2026", "Sep 2026", "Oct 2026", "Nov 2026", "Dec 2026"]


def _fmt_indian_comma(amount: float) -> str:
    val = int(round(amount))
    s = str(val)
    if len(s) <= 3:
        return f"Rs {s}"
    last3 = s[-3:]
    rest = s[:-3]
    parts = []
    while len(rest) > 2:
        parts.append(rest[-2:])
        rest = rest[:-2]
    if rest:
        parts.append(rest)
    return "Rs " + ",".join(reversed(parts)) + "," + last3


def _escape_pdf_text(text: str) -> str:
    safe = text.encode("latin-1", errors="replace").decode("latin-1")
    return safe.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def _render_pdf_pages(pages: List[List[str]], out_path: Path) -> None:
    objs: List[bytes] = []

    def add_obj(body: bytes) -> int:
        objs.append(body)
        return len(objs)

    font_reg = add_obj(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
    font_bold = add_obj(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>")
    catalog_slot = add_obj(b"")
    pages_slot = add_obj(b"")
    page_ids: List[int] = []

    total_pages = len(pages)
    for page_idx, lines in enumerate(pages, start=1):
        ops: List[str] = []
        # Header red accent bar
        ops.append("0.78 0.19 0.17 rg 42 752 528 3 re f")
        ops.append("0 0 0 rg")

        y = 730
        for line_i, line in enumerate(lines):
            if line_i == 0:
                ops.append(f"BT /F2 13 Tf 42 {y} Td ({_escape_pdf_text(line)}) Tj ET")
                y -= 20
            elif line_i == 1:
                ops.append(f"BT /F2 10 Tf 42 {y} Td ({_escape_pdf_text(line)}) Tj ET")
                y -= 18
            elif line.startswith("---"):
                ops.append(f"0.85 0.85 0.85 RG 42 {y + 6} m 570 {y + 6} l S")
                y -= 12
            else:
                ops.append(f"BT /F1 10 Tf 42 {y} Td ({_escape_pdf_text(line)}) Tj ET")
                y -= 16

        # Page footer line + mandatory watermark footer
        ops.append("0.85 0.85 0.85 RG 42 54 m 570 54 l S")
        footer_left = FOOTER_TEXT
        footer_right = f"Page {page_idx} of {total_pages}"
        ops.append(f"0.35 0.35 0.35 rg BT /F1 9 Tf 42 38 Td ({_escape_pdf_text(footer_left)}) Tj ET")
        ops.append(f"BT /F1 9 Tf 508 38 Td ({_escape_pdf_text(footer_right)}) Tj ET")

        stream_bytes = "\n".join(ops).encode("latin-1")
        content_id = add_obj(
            f"<< /Length {len(stream_bytes)} >>\nstream\n".encode("latin-1")
            + stream_bytes
            + b"\nendstream"
        )
        page_id = add_obj(
            f"<< /Type /Page /Parent {pages_slot} 0 R /MediaBox [0 0 612 792] "
            f"/Resources << /Font << /F1 {font_reg} 0 R /F2 {font_bold} 0 R >> >> "
            f"/Contents {content_id} 0 R >>".encode("latin-1")
        )
        page_ids.append(page_id)

    kids = " ".join(f"{pid} 0 R" for pid in page_ids)
    objs[pages_slot - 1] = f"<< /Type /Pages /Kids [{kids}] /Count {len(page_ids)} >>".encode("latin-1")
    objs[catalog_slot - 1] = f"<< /Type /Catalog /Pages {pages_slot} 0 R >>".encode("latin-1")

    buf = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for idx, body in enumerate(objs, start=1):
        offsets.append(len(buf))
        buf.extend(f"{idx} 0 obj\n".encode("latin-1"))
        buf.extend(body)
        buf.extend(b"\nendobj\n")

    xref_pos = len(buf)
    buf.extend(f"xref\n0 {len(objs) + 1}\n".encode("latin-1"))
    buf.extend(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        buf.extend(f"{off:010d} 00000 n \n".encode("latin-1"))
    buf.extend(
        f"trailer\n<< /Size {len(objs) + 1} /Root {catalog_slot} 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode(
            "latin-1"
        )
    )
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(bytes(buf))


def _build_pages_for_business(biz: Dict[str, Any]) -> List[List[str]]:
    inflows = biz.get("monthly_inflows") or [biz["avg_monthly_inflow"]] * 6
    avg_in = biz["avg_monthly_inflow"]
    avg_out = biz["avg_monthly_outflow"]
    emi = biz["existing_monthly_emi"]
    surplus = max(0, avg_in - avg_out - emi)
    gst = biz["gst_sales_annual"]
    bank_dep = biz["bank_deposits_annual"]
    mismatch = round((abs(gst - bank_dep) / max(gst, bank_dep, 1)) * 100.0, 1)
    docs_count = int(biz.get("docs_submitted_count", 3))
    doc_types = (
        "Bank Statement (6m), GSTR-3B Return, UPI Settlement Export"
        if docs_count >= 3
        else "Bank Statement (6m), GSTR-3B Return (UPI Export Pending)"
    )

    p1 = [
        f"CURRENT ACCOUNT STATEMENT (6 MONTHS) - {biz['business_name'].upper()}",
        f"Proprietor: {biz.get('owner_name', 'Business Owner')} | Sector: {biz['sector']} | {biz['location']}",
        "---",
        "Account Type: MSME Current Account | Statement Period: Jul 2026 - Dec 2026",
        f"Months Analyzed: {biz['months_analyzed']} | Positive Cashflow Months: {biz['positive_cashflow_months']} of {biz['months_analyzed']}",
        f"Inflow Volatility CV (6-month): {biz['inflow_volatility_cv']}",
        "---",
        "Month         | Total Credits (Inflow) | Est. Debits (Outflow) | Net Flow",
    ]
    for m_lbl, val in zip(_MONTHS, inflows):
        est_out = round(avg_out * (val / max(avg_in, 1)))
        p1.append(f"{m_lbl:13s} | {_fmt_indian_comma(val):22s} | {_fmt_indian_comma(est_out):21s} | {_fmt_indian_comma(val - est_out)}")
    p1.extend(
        [
            "---",
            f"Average Monthly Inflow  : {_fmt_indian_comma(avg_in)} ({format_inr(avg_in)})",
            f"Average Monthly Outflow : {_fmt_indian_comma(avg_out)} ({format_inr(avg_out)})",
            f"Annualized Bank Deposits: {_fmt_indian_comma(bank_dep)} ({format_inr(bank_dep)})",
            f"Existing Monthly EMI    : {_fmt_indian_comma(emi)}",
            f"Verified Monthly Surplus: {_fmt_indian_comma(surplus)}",
        ]
    )

    p2 = [
        f"GSTR-3B ANNUAL TAXABLE TURNOVER & BANKING DISCIPLINE - {biz['business_name'].upper()}",
        f"Financial Year: FY 2025-26 | Filing Status: Regular | {biz['location']}",
        "---",
        "1. BANKING DISCIPLINE & NACH / EMI CONDUCT (LAST 6 MONTHS)",
        f"   Existing Monthly EMI Obligation (NACH Auto-Debit): {_fmt_indian_comma(emi)} per month",
        f"   Cheque / NACH Bounces (Last 6 Months)            : {biz['cheque_bounces_6m']}",
        f"   Average Monthly Ledger Balance                   : {_fmt_indian_comma(biz['avg_monthly_balance'])}",
        f"   PDF Tampering / Metadata Integrity Alerts        : {biz.get('pdf_tampering_flags', 0)}",
        "---",
        "2. GSTR-3B SALES VS BANK DEPOSITS RECONCILIATION",
        f"   Documents Submitted Count                        : {docs_count} ({doc_types})",
        f"   GST Annual Taxable Sales (GSTR-3B 12 Months)     : {_fmt_indian_comma(gst)} ({format_inr(gst)})",
        f"   Annual Bank Deposits (12 Months)                 : {_fmt_indian_comma(bank_dep)} ({format_inr(bank_dep)})",
        f"   GST vs Bank Variance                             : {mismatch}%",
        "   Note: Variance above 25% triggers manual verification HOLD (not proof of fraud).",
    ]

    top1 = biz["top_customer_share_pct"]
    top3 = biz["top_3_customers_share_pct"]
    top2_share = round((top3 - top1) * 0.55, 1)
    top3_share = round(top3 - top1 - top2_share, 1)
    others = round(max(0.0, 100.0 - top3), 1)
    p3 = [
        f"UPI MERCHANT & BUYER SETTLEMENT EXPORT - {biz['business_name'].upper()}",
        f"Settlement Rail: NPCI UPI / IMPS / NEFT | Period: Jul 2026 - Dec 2026",
        "---",
        "CUSTOMER CONCENTRATION BREAKDOWN (% OF TOTAL INFLOWS)",
        f"   Top 1 Customer Share      : {top1}%",
        f"   Customer #2 Share         : {top2_share}%",
        f"   Customer #3 Share         : {top3_share}%",
        f"   Top 3 Customers Combined  : {top3}%",
        f"   Remaining Retail / Buyers : {others}%",
        "---",
        "DOCUMENT PACK SUMMARY",
        f"   Business Name             : {biz['business_name']}",
        f"   Sector / Location         : {biz['sector']} | {biz['location']}",
        f"   Distinct Document Types   : {docs_count}",
        "   Declaration               : Fictional synthetic figures for EasyLoan AI demo verification.",
    ]
    return [p1, p2, p3]


def generate_all_samples() -> List[Dict[str, Any]]:
    by_id = {d["id"]: d for d in list_demos()}
    by_id[KAVERI_AGRO_DATA["id"]] = KAVERI_AGRO_DATA

    generated: List[Dict[str, Any]] = []
    for entry in SAMPLE_PACK_CATALOG:
        biz = by_id[entry["business_id"]]
        out_path = SAMPLE_DIR / entry["filename"]
        _render_pdf_pages(_build_pages_for_business(biz), out_path)
        scored = score_business(biz)
        generated.append(
            {
                **entry,
                "size_bytes": out_path.stat().st_size,
                "verified_score": scored["total_score"],
                "verified_status": scored["status"],
            }
        )
    return generated


if __name__ == "__main__":
    results = generate_all_samples()
    for r in results:
        print(
            f"{r['filename']:34s} | {r['size_bytes']:5d} B | score={r['verified_score']:2d} "
            f"| {r['verified_status']:11s} | {r['expected_offer']}"
        )
