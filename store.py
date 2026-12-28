"""Application persistence store with Firestore support and in-memory fallback.

- Uses Google Cloud Firestore ONLY when explicitly enabled/configured AND reachable.
- Otherwise falls back cleanly to a thread-safe in-memory store so the demo never breaks.
- Seeds the 5 canonical synthetic demos (exact scores: 88/68/64/41/62-HOLD) plus
  7 labelled SYNTHETIC applications across Indian languages for manager analytics.
"""

from __future__ import annotations

import os
import threading
import uuid
from copy import deepcopy
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from demo_data import list_demos
from risk_engine import format_inr, score_business

SUPPORTED_LANGUAGES: List[Dict[str, str]] = [
    {"code": "en", "name": "English", "native": "English", "dir": "ltr"},
    {"code": "hi", "name": "Hindi", "native": "हिन्दी", "dir": "ltr"},
    {"code": "te", "name": "Telugu", "native": "తెలుగు", "dir": "ltr"},
    {"code": "ta", "name": "Tamil", "native": "தமிழ்", "dir": "ltr"},
    {"code": "kn", "name": "Kannada", "native": "ಕನ್ನಡ", "dir": "ltr"},
    {"code": "ml", "name": "Malayalam", "native": "മലയാളം", "dir": "ltr"},
    {"code": "mr", "name": "Marathi", "native": "मराठी", "dir": "ltr"},
    {"code": "bn", "name": "Bengali", "native": "বাংলা", "dir": "ltr"},
    {"code": "gu", "name": "Gujarati", "native": "ગુજરાતી", "dir": "ltr"},
    {"code": "pa", "name": "Punjabi", "native": "ਪੰਜਾਬੀ", "dir": "ltr"},
    {"code": "or", "name": "Odia", "native": "ଓଡ଼ିଆ", "dir": "ltr"},
    {"code": "as", "name": "Assamese", "native": "অসমীয়া", "dir": "ltr"},
    {"code": "ur", "name": "Urdu", "native": "اردو", "dir": "rtl"},
]

LANGUAGE_CODES = {lang["code"] for lang in SUPPORTED_LANGUAGES}

_EXTRA_SYNTHETIC_SEEDS: List[Dict[str, Any]] = [
    {
        "id": "kavitha-pharma-chennai",
        "business_name": "Kavitha Medicals",
        "sector": "Pharmacy & Healthcare Retail",
        "location": "Chennai, Tamil Nadu",
        "language": "ta",
        "is_synthetic": True,
        "months_analyzed": 6,
        "positive_cashflow_months": 6,
        "inflow_volatility_cv": 0.11,
        "avg_monthly_inflow": 490000,
        "avg_monthly_outflow": 385000,
        "existing_monthly_emi": 22000,
        "top_customer_share_pct": 14,
        "top_3_customers_share_pct": 31,
        "cheque_bounces_6m": 0,
        "avg_monthly_balance": 120000,
        "gst_sales_annual": 6050000,
        "bank_deposits_annual": 5880000,
        "docs_submitted_count": 3,
        "pdf_tampering_flags": 0,
    },
    {
        "id": "nandi-dairy-mysuru",
        "business_name": "Nandi Dairy Point",
        "sector": "Dairy & Cold Chain",
        "location": "Mysuru, Karnataka",
        "language": "kn",
        "is_synthetic": True,
        "months_analyzed": 6,
        "positive_cashflow_months": 5,
        "inflow_volatility_cv": 0.18,
        "avg_monthly_inflow": 340000,
        "avg_monthly_outflow": 270000,
        "existing_monthly_emi": 26000,
        "top_customer_share_pct": 22,
        "top_3_customers_share_pct": 48,
        "cheque_bounces_6m": 0,
        "avg_monthly_balance": 65000,
        "gst_sales_annual": 4300000,
        "bank_deposits_annual": 4080000,
        "docs_submitted_count": 3,
        "pdf_tampering_flags": 0,
    },
    {
        "id": "malabar-spices-kochi",
        "business_name": "Malabar Spice Exports",
        "sector": "Food Processing & Spices",
        "location": "Kochi, Kerala",
        "language": "ml",
        "is_synthetic": True,
        "months_analyzed": 6,
        "positive_cashflow_months": 6,
        "inflow_volatility_cv": 0.19,
        "avg_monthly_inflow": 620000,
        "avg_monthly_outflow": 510000,
        "existing_monthly_emi": 38000,
        "top_customer_share_pct": 29,
        "top_3_customers_share_pct": 59,
        "cheque_bounces_6m": 0,
        "avg_monthly_balance": 95000,
        "gst_sales_annual": 7750000,
        "bank_deposits_annual": 7440000,
        "docs_submitted_count": 3,
        "pdf_tampering_flags": 0,
    },
    {
        "id": "sahyadri-packaging-pune",
        "business_name": "Sahyadri Packaging",
        "sector": "Corrugated Boxes & Supply",
        "location": "Pune, Maharashtra",
        "language": "mr",
        "is_synthetic": True,
        "months_analyzed": 6,
        "positive_cashflow_months": 5,
        "inflow_volatility_cv": 0.25,
        "avg_monthly_inflow": 450000,
        "avg_monthly_outflow": 360000,
        "existing_monthly_emi": 45000,
        "top_customer_share_pct": 33,
        "top_3_customers_share_pct": 63,
        "cheque_bounces_6m": 1,
        "avg_monthly_balance": 55000,
        "gst_sales_annual": 5600000,
        "bank_deposits_annual": 5400000,
        "docs_submitted_count": 2,
        "pdf_tampering_flags": 0,
    },
    {
        "id": "bengal-looms-kolkata",
        "business_name": "Bengal Heritage Looms",
        "sector": "Handloom & Garments",
        "location": "Kolkata, West Bengal",
        "language": "bn",
        "is_synthetic": True,
        "months_analyzed": 6,
        "positive_cashflow_months": 4,
        "inflow_volatility_cv": 0.30,
        "avg_monthly_inflow": 280000,
        "avg_monthly_outflow": 220000,
        "existing_monthly_emi": 30000,
        "top_customer_share_pct": 37,
        "top_3_customers_share_pct": 69,
        "cheque_bounces_6m": 1,
        "avg_monthly_balance": 28000,
        "gst_sales_annual": 5200000,
        "bank_deposits_annual": 3360000,
        "docs_submitted_count": 2,
        "pdf_tampering_flags": 0,
    },
    {
        "id": "saurashtra-ceramics-rajkot",
        "business_name": "Saurashtra Tile Hub",
        "sector": "Tiles & Building Materials",
        "location": "Rajkot, Gujarat",
        "language": "gu",
        "is_synthetic": True,
        "months_analyzed": 6,
        "positive_cashflow_months": 6,
        "inflow_volatility_cv": 0.14,
        "avg_monthly_inflow": 710000,
        "avg_monthly_outflow": 585000,
        "existing_monthly_emi": 40000,
        "top_customer_share_pct": 21,
        "top_3_customers_share_pct": 46,
        "cheque_bounces_6m": 0,
        "avg_monthly_balance": 160000,
        "gst_sales_annual": 8900000,
        "bank_deposits_annual": 8520000,
        "docs_submitted_count": 3,
        "pdf_tampering_flags": 0,
    },
    {
        "id": "deccan-auto-hyderabad",
        "business_name": "Deccan Auto Spares",
        "sector": "Auto Parts & Workshop",
        "location": "Hyderabad, Telangana",
        "language": "ur",
        "is_synthetic": True,
        "months_analyzed": 6,
        "positive_cashflow_months": 3,
        "inflow_volatility_cv": 0.44,
        "avg_monthly_inflow": 160000,
        "avg_monthly_outflow": 140000,
        "existing_monthly_emi": 32000,
        "top_customer_share_pct": 62,
        "top_3_customers_share_pct": 85,
        "cheque_bounces_6m": 4,
        "avg_monthly_balance": 6000,
        "gst_sales_annual": 2100000,
        "bank_deposits_annual": 1920000,
        "docs_submitted_count": 1,
        "pdf_tampering_flags": 0,
    },
]

_DEMO_LANGUAGE_MAP = {
    "sri-lakshmi-kirana": "te",
    "ananya-textiles": "te",
    "city-mobile-accessories": "hi",
    "ravi-traders": "en",
    "quickdeals-wholesale": "hi",
}


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def _make_application_record(
    app_id: str,
    raw_business: Dict[str, Any],
    language: str = "en",
    owner_notes: str = "",
    seed_label: str = "SYNTHETIC DEMO",
) -> Dict[str, Any]:
    engine_output = score_business(raw_business)
    ts = _now_iso()
    initial_decision = "HOLD" if engine_output["held"] else ("DECLINED" if engine_output["status"] == "DECLINED" else "PENDING_REVIEW")
    return {
        "id": app_id,
        "business_name": engine_output["business_name"],
        "sector": engine_output["sector"],
        "location": engine_output["location"],
        "language": language if language in LANGUAGE_CODES else "en",
        "is_synthetic": bool(raw_business.get("is_synthetic", False)),
        "label": seed_label if raw_business.get("is_synthetic", False) else "SUBMITTED",
        "owner_notes": owner_notes,
        "submitted_at": ts,
        "queue_status": initial_decision,
        "manager_decision": None,
        "engine_output": engine_output,
        "audit_trail": [
            {
                "timestamp": ts,
                "action": "SCORED_BY_ENGINE",
                "actor": "EasyLoan AI Risk Engine",
                "note": f"Deterministic score {engine_output['total_score']}/100 ({engine_output['status']}).",
            }
        ],
    }


class ApplicationStore:
    """Firestore-backed application store with automatic in-memory fallback."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._items: Dict[str, Dict[str, Any]] = {}
        self._mode = "in_memory"
        self._collection_name = os.getenv("FIRESTORE_COLLECTION", "easyloan_applications")
        self._fallback_reason: Optional[str] = None
        self._fs_client: Any = None
        self._init_backend()
        self._seed_if_empty()

    def _init_backend(self) -> None:
        want_firestore = os.getenv("FIRESTORE_ENABLED", "").strip().lower() in {"1", "true", "yes"}
        if not want_firestore:
            self._mode = "in_memory"
            self._fallback_reason = "FIRESTORE_ENABLED not set; using in-memory store."
            return
        try:
            from google.cloud import firestore  # type: ignore

            project = os.getenv("GOOGLE_CLOUD_PROJECT") or os.getenv("GCP_PROJECT")
            self._fs_client = firestore.Client(project=project) if project else firestore.Client()
            # Lightweight connectivity check
            list(self._fs_client.collection(self._collection_name).limit(1).stream())
            self._mode = "firestore"
            self._fallback_reason = None
        except Exception as exc:
            self._fs_client = None
            self._mode = "in_memory"
            self._fallback_reason = f"Firestore unavailable ({type(exc).__name__}); using in-memory fallback."

    def _persist(self, record: Dict[str, Any]) -> None:
        if self._mode == "firestore" and self._fs_client is not None:
            try:
                self._fs_client.collection(self._collection_name).document(record["id"]).set(record)
            except Exception as exc:
                self._mode = "in_memory"
                self._fallback_reason = f"Firestore write failed ({type(exc).__name__}); switched to in-memory."

    def _seed_if_empty(self) -> None:
        if self._mode == "firestore" and self._fs_client is not None:
            try:
                existing = list(self._fs_client.collection(self._collection_name).stream())
                if existing:
                    for doc in existing:
                        data = doc.to_dict()
                        if data and "id" in data:
                            self._items[data["id"]] = data
                    return
            except Exception:
                self._mode = "in_memory"

        for demo in list_demos():
            rec = _make_application_record(
                app_id=demo["id"],
                raw_business=demo,
                language=_DEMO_LANGUAGE_MAP.get(demo["id"], "en"),
                seed_label="SYNTHETIC DEMO",
            )
            self._items[rec["id"]] = rec
            self._persist(rec)

        for extra in _EXTRA_SYNTHETIC_SEEDS:
            rec = _make_application_record(
                app_id=extra["id"],
                raw_business=extra,
                language=extra.get("language", "en"),
                seed_label="SYNTHETIC GENERATED",
            )
            self._items[rec["id"]] = rec
            self._persist(rec)

    def get_info(self) -> Dict[str, Any]:
        with self._lock:
            return {
                "mode": self._mode,
                "collection": self._collection_name if self._mode == "firestore" else None,
                "applications_count": len(self._items),
                "note": self._fallback_reason,
            }

    def list_applications(
        self,
        status: Optional[str] = None,
        language: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        with self._lock:
            rows = list(self._items.values())
        if status:
            st = status.upper()
            rows = [
                r for r in rows
                if r["queue_status"].upper() == st or r["engine_output"]["status"].upper() == st
            ]
        if language:
            rows = [r for r in rows if r["language"] == language]
        rows.sort(key=lambda r: (r["is_synthetic"], r["submitted_at"]), reverse=False)
        return deepcopy(rows)

    def get_application(self, app_id: str) -> Optional[Dict[str, Any]]:
        with self._lock:
            item = self._items.get(app_id)
            return deepcopy(item) if item else None

    def create_application(
        self,
        raw_business: Dict[str, Any],
        language: str = "en",
        owner_notes: str = "",
    ) -> Dict[str, Any]:
        app_id = f"app-{uuid.uuid4().hex[:8]}"
        rec = _make_application_record(
            app_id=app_id,
            raw_business=raw_business,
            language=language,
            owner_notes=owner_notes,
            seed_label="SYNTHETIC DEMO" if raw_business.get("is_synthetic") else "OWNER SUBMITTED",
        )
        rec["audit_trail"].append(
            {
                "timestamp": _now_iso(),
                "action": "SUBMITTED_BY_OWNER",
                "actor": rec["business_name"],
                "note": f"Submitted to bank queue (language: {rec['language']}).",
            }
        )
        with self._lock:
            self._items[app_id] = rec
        self._persist(rec)
        return deepcopy(rec)

    def record_decision(
        self,
        app_id: str,
        decision: str,
        reason: str,
        manager_name: str = "Branch Manager",
    ) -> Dict[str, Any]:
        norm = decision.strip().upper()
        if norm not in {"APPROVED", "HOLD", "REJECTED"}:
            raise ValueError("Decision must be APPROVED, HOLD, or REJECTED.")
        clean_reason = reason.strip()
        if not clean_reason:
            raise ValueError("A decision reason is required for the audit log.")

        with self._lock:
            item = self._items.get(app_id)
            if item is None:
                raise KeyError(f"Application not found: {app_id}")
            ts = _now_iso()
            item["queue_status"] = norm
            item["manager_decision"] = {
                "decision": norm,
                "reason": clean_reason,
                "decided_by": manager_name.strip() or "Branch Manager",
                "decided_at": ts,
            }
            item["audit_trail"].append(
                {
                    "timestamp": ts,
                    "action": f"MANAGER_{norm}",
                    "actor": manager_name.strip() or "Branch Manager",
                    "note": clean_reason,
                }
            )
            snapshot = deepcopy(item)
        self._persist(snapshot)
        return snapshot

    def get_analytics(self) -> Dict[str, Any]:
        apps = self.list_applications()
        total = len(apps)
        scores = [a["engine_output"]["total_score"] for a in apps]
        avg_score = round(sum(scores) / total, 1) if total else 0.0

        approved = 0
        conditional = 0
        held = 0
        declined = 0
        manager_approved = 0
        manager_rejected = 0
        total_recommended = 0

        score_dist = {"0-39": 0, "40-54": 0, "55-74": 0, "75-100": 0}
        risk_mix = {"LOW": 0, "MEDIUM": 0, "HIGH": 0, "VERY_HIGH": 0, "HOLD": 0}
        held_reasons: Dict[str, int] = {}
        lang_counts: Dict[str, int] = {}
        band_amounts: Dict[str, List[int]] = {"40-54": [], "55-74": [], "75-100": []}
        mismatch_flags: List[Dict[str, Any]] = []

        for a in apps:
            eo = a["engine_output"]
            sc = eo["total_score"]
            st = eo["status"]
            rec = eo.get("loan_recommendation")
            lang = a.get("language", "en")
            lang_counts[lang] = lang_counts.get(lang, 0) + 1

            if a["queue_status"] == "APPROVED":
                manager_approved += 1
            elif a["queue_status"] == "REJECTED":
                manager_rejected += 1

            if st == "APPROVED":
                approved += 1
            elif st == "CONDITIONAL":
                conditional += 1
            elif st == "HOLD":
                held += 1
            else:
                declined += 1

            if sc >= 75:
                score_dist["75-100"] += 1
                band_key = "75-100"
            elif sc >= 55:
                score_dist["55-74"] += 1
                band_key = "55-74"
            elif sc >= 40:
                score_dist["40-54"] += 1
                band_key = "40-54"
            else:
                score_dist["0-39"] += 1
                band_key = ""

            if eo.get("held"):
                risk_mix["HOLD"] += 1
                reason_key = "GST vs Bank Mismatch > 25%"
                held_reasons[reason_key] = held_reasons.get(reason_key, 0) + 1
                mismatch_flags.append(
                    {
                        "id": a["id"],
                        "business_name": a["business_name"],
                        "score": sc,
                        "mismatch_pct": eo["gst_bank_mismatch_pct"],
                        "status": a["queue_status"],
                    }
                )
            else:
                rb = eo.get("risk_band", "HIGH")
                risk_mix[rb] = risk_mix.get(rb, 0) + 1
                if rec:
                    amt = int(rec["recommended_amount"])
                    total_recommended += amt
                    if band_key:
                        band_amounts[band_key].append(amt)

            if not eo.get("held") and eo.get("flags"):
                for fl in eo["flags"]:
                    if "bounce" in fl.lower():
                        held_reasons["Repeated Cheque Bounces"] = held_reasons.get("Repeated Cheque Bounces", 0) + 1

        avg_amount_by_band = {
            band: (round(sum(vals) / len(vals)) if vals else 0)
            for band, vals in band_amounts.items()
        }

        return {
            "total_received": total,
            "approved_count": approved,
            "conditional_count": conditional,
            "held_count": held,
            "declined_count": declined,
            "manager_approved_count": manager_approved,
            "manager_rejected_count": manager_rejected,
            "avg_score": avg_score,
            "total_recommended_loan_value": total_recommended,
            "total_recommended_loan_display": format_inr(total_recommended),
            "score_distribution": score_dist,
            "portfolio_risk_mix": risk_mix,
            "mismatch_flags": mismatch_flags,
            "held_reasons": held_reasons,
            "language_counts": lang_counts,
            "avg_amount_by_score_band": avg_amount_by_band,
            "persistence_mode": self._mode,
        }


# Singleton store instance used by FastAPI
store = ApplicationStore()
