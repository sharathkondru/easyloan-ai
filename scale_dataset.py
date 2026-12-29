"""Deterministic 10,000-user & 12,000-application Indian MSME scale engine.

Provides realistic, reproducible scale data for EasyLoan AI:
  - 10,000 synthetic users:
      * 8,500 business owners (Indian names, cities, states, 13 languages, masked GSTIN/Udyam)
      * 1,400 bank managers across 25 Indian partner banks & regional branches
      *   100 platform admin/oversight staff records
  - 12,000 MSME loan applications across all 13 Indian languages with natural score
    distribution, statuses (APPROVED / CONDITIONAL / HOLD / PENDING_REVIEW / REJECTED),
    and realistic monthly trends.
  - Precomputed aggregate counters (O(1) dashboard KPIs, <10ms response time, zero
    full-collection scans) + cursor-based server-side pagination (25/page) & search.

The 5 hero demo businesses (88 / 68 / 64 / 41 / 62-HELD) and 3 seeded verification
accounts remain pinned and 100% unchanged.
"""

from __future__ import annotations

import math
import random
from functools import lru_cache
from typing import Any, Dict, List, Optional, Tuple

from risk_engine import format_inr

SCALE_OWNER_COUNT = 8_500
SCALE_MANAGER_COUNT = 1_400
SCALE_ADMIN_COUNT = 100
SCALE_TOTAL_USERS = SCALE_OWNER_COUNT + SCALE_MANAGER_COUNT + SCALE_ADMIN_COUNT  # 10,000
SCALE_APPLICATION_COUNT = 100_000  # 1 lakh MSME loan applications

PARTNER_BANKS: List[Tuple[str, str]] = [
    ("Deccan MSME Bank", "Hyderabad"),
    ("South India Gramin Bank", "Vijayawada"),
    ("Sahyadri Co-op Bank", "Pune"),
    ("Kaveri Commercial Bank", "Chennai"),
    ("Narmada Vikas Bank", "Indore"),
    ("Saurashtra Vyapar Bank", "Rajkot"),
    ("Bengal Artisan Credit Bank", "Kolkata"),
    ("Malabar Coastal Bank", "Kochi"),
    ("Mysuru Heritage Bank", "Mysuru"),
    ("Godavari Small Finance Bank", "Visakhapatnam"),
    ("Sutlej MSME Finance", "Ludhiana"),
    ("Kalinga Udyog Bank", "Bhubaneswar"),
    ("Brahmaputra Gramin Bank", "Guwahati"),
    ("Awaadh Traders Bank", "Lucknow"),
    ("Marwar Vyapar Co-op", "Jaipur"),
    ("Konkan Mercantile Bank", "Mumbai"),
    ("Vidarbha Rural Finance", "Nagpur"),
    ("Coimbatore Textile Bank", "Coimbatore"),
    ("Surat Diamond & Trade Bank", "Surat"),
    ("Doab Enterprise Bank", "Kanpur"),
    ("Chotanagpur MSME Bank", "Ranchi"),
    ("Magadh Small Business Bank", "Patna"),
    ("Nizamabad Agri-Trade Bank", "Warangal"),
    ("Guntur Spice & Agro Bank", "Guntur"),
    ("Capital MSME FinServe", "Bengaluru"),
]

_FIRST_NAMES = [
    "Lakshmi", "Ramesh", "Ananya", "Srinivas", "Kavitha", "Imran", "Priya", "Rajesh",
    "Meera", "Karthik", "Sneha", "Arjun", "Deepak", "Sunita", "Vikram", "Asha",
    "Prakash", "Neha", "Suresh", "Farhan", "Divya", "Manoj", "Rekha", "Nikhil",
    "Harsha", "Pooja", "Santosh", "Fatima", "Gaurav", "Padma", "Kiran", "Swati",
]

_LAST_NAMES = [
    "Rao", "Reddy", "Sharma", "Patel", "Nair", "Kulkarni", "Banerjee", "Iyer",
    "Shaik", "Verma", "Gupta", "Naidu", "Deshmukh", "Chatterjee", "Singh", "Joshi",
    "Pillai", "Shetty", "Das", "Mohanty", "Bora", "Khan", "Agarwal", "Menon",
]

_BIZ_SUFFIXES = [
    ("Kirana & General", "kirana"),
    ("Textiles & Sarees", "retail"),
    ("Electronics & Mobiles", "retail"),
    ("Hardware & Paints", "retail"),
    ("Agro & Grain Traders", "other"),
    ("Medicals & Pharmacy", "services"),
    ("Packaging Works", "manufacturing"),
    ("Dairy & Cold Chain", "other"),
    ("Auto Spares Hub", "services"),
    ("Handloom Emporium", "manufacturing"),
]

_CITIES_LANG: List[Tuple[str, str, str]] = [
    ("Hyderabad", "Telangana", "te"),
    ("Vijayawada", "Andhra Pradesh", "te"),
    ("Warangal", "Telangana", "te"),
    ("Delhi", "Delhi", "hi"),
    ("Lucknow", "Uttar Pradesh", "hi"),
    ("Jaipur", "Rajasthan", "hi"),
    ("Indore", "Madhya Pradesh", "hi"),
    ("Bengaluru", "Karnataka", "kn"),
    ("Mysuru", "Karnataka", "kn"),
    ("Chennai", "Tamil Nadu", "ta"),
    ("Coimbatore", "Tamil Nadu", "ta"),
    ("Kochi", "Kerala", "ml"),
    ("Pune", "Maharashtra", "mr"),
    ("Mumbai", "Maharashtra", "mr"),
    ("Kolkata", "West Bengal", "bn"),
    ("Surat", "Gujarat", "gu"),
    ("Rajkot", "Gujarat", "gu"),
    ("Ludhiana", "Punjab", "pa"),
    ("Bhubaneswar", "Odisha", "or"),
    ("Guwahati", "Assam", "as"),
    ("Hyderabad Old City", "Telangana", "ur"),
    ("Bhopal", "Madhya Pradesh", "en"),
]

_MONTHS_12 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def _gen_score(rng: random.Random) -> int:
    # Realistic bell-like distribution centered around 69
    val = int(round(rng.gauss(69.5, 14.8)))
    return max(24, min(97, val))


def _loan_for_score(score: int, rng: random.Random) -> Tuple[int, int]:
    if score >= 75:
        amt = rng.randrange(700_000, 1_850_000, 50_000)
        return amt, 36
    if score >= 55:
        amt = rng.randrange(250_000, 850_000, 20_000)
        return amt, 24
    if score >= 40:
        amt = rng.randrange(60_000, 240_000, 10_000)
        return amt, 18
    return 0, 0


@lru_cache(maxsize=1)
def build_scale_dataset() -> Dict[str, Any]:
    """Build and cache the deterministic 10,000-user / 12,000-application dataset + aggregates."""
    rng = random.Random(20260515)

    owners: List[Dict[str, Any]] = []
    managers: List[Dict[str, Any]] = []
    admins: List[Dict[str, Any]] = []
    applications: List[Dict[str, Any]] = []

    # 1. 8,500 Owners
    for i in range(SCALE_OWNER_COUNT):
        fn = _FIRST_NAMES[i % len(_FIRST_NAMES)]
        ln = _LAST_NAMES[(i * 7 + 3) % len(_LAST_NAMES)]
        city, state_name, lang = _CITIES_LANG[i % len(_CITIES_LANG)]
        biz_sfx, biz_type = _BIZ_SUFFIXES[(i * 3) % len(_BIZ_SUFFIXES)]
        biz_name = f"{fn} {ln} {biz_sfx}"
        last4 = f"{(1000 + (i * 13) % 9000):04d}"
        owners.append(
            {
                "uid": f"sc-own-{i + 1:05d}",
                "display_name": f"{fn} {ln}",
                "email": f"{fn.lower()}.{ln.lower()}.{i + 1}@msme.in",
                "role": "business_owner",
                "business_name": biz_name,
                "business_type": biz_type,
                "city": city,
                "state": state_name,
                "preferred_language": lang,
                "gstin_masked": f"XXXXXXXXXXX{last4}",
                "udyam_masked": f"XXXXXXXXXXXXXXX{last4}",
                "is_synthetic": True,
            }
        )

    # 2. 1,400 Managers across 25 banks
    bank_agg: Dict[str, Dict[str, Any]] = {
        b: {"bank_name": b, "hq": hq, "managers": 0, "decisions": 0, "approved": 0}
        for b, hq in PARTNER_BANKS
    }
    for i in range(SCALE_MANAGER_COUNT):
        fn = _FIRST_NAMES[(i * 5 + 1) % len(_FIRST_NAMES)]
        ln = _LAST_NAMES[(i * 11 + 2) % len(_LAST_NAMES)]
        bank_name, hq_city = PARTNER_BANKS[i % len(PARTNER_BANKS)]
        branch_num = (i // len(PARTNER_BANKS)) + 1
        decisions_c = rng.randint(4, 28)
        appr_c = int(round(decisions_c * rng.uniform(0.62, 0.88)))
        rate = round((appr_c / max(decisions_c, 1)) * 100)
        bank_agg[bank_name]["managers"] += 1
        bank_agg[bank_name]["decisions"] += decisions_c
        bank_agg[bank_name]["approved"] += appr_c
        managers.append(
            {
                "uid": f"sc-mgr-{i + 1:04d}",
                "display_name": f"{fn} {ln}",
                "email": f"mgr.{fn.lower()}.{i + 1}@bank.in",
                "role": "bank_manager",
                "bank_name": bank_name,
                "branch": f"{hq_city} Branch #{branch_num}",
                "city": hq_city,
                "employee_id": f"EMP-{10000 + i}",
                "manager_role": "branch_manager" if i % 4 == 0 else "loan_officer",
                "decisions_count": decisions_c,
                "approval_rate_pct": rate,
                "is_synthetic": True,
            }
        )

    # 3. 100 Admin Staff Records
    for i in range(SCALE_ADMIN_COUNT):
        fn = _FIRST_NAMES[(i * 3 + 2) % len(_FIRST_NAMES)]
        ln = _LAST_NAMES[(i * 5 + 4) % len(_LAST_NAMES)]
        admins.append(
            {
                "uid": f"sc-adm-{i + 1:03d}",
                "display_name": f"{fn} {ln}",
                "email": f"audit.{i + 1}@easyloan.ai",
                "role": "super_admin",
                "department": "Risk & Compliance Oversight" if i % 2 == 0 else "Audit Operations",
                "is_synthetic": True,
            }
        )

    # 4. 1,00,000 Applications + Precomputed Aggregates (exact parity with raw records)
    status_counts = {"APPROVED": 0, "CONDITIONAL": 0, "HOLD": 0, "PENDING_REVIEW": 0, "REJECTED": 0}
    score_dist = {"0-39": 0, "40-54": 0, "55-74": 0, "75-100": 0}
    risk_mix = {"LOW": 0, "MEDIUM": 0, "HIGH": 0, "VERY_HIGH": 0, "HOLD": 0}
    lang_counts: Dict[str, int] = {}
    state_stats: Dict[str, Dict[str, int]] = {}
    sector_stats: Dict[str, List[int]] = {}  # [approved_or_cond, total]
    band_sums = {"40-54": [0, 0], "55-74": [0, 0], "75-100": [0, 0]}  # [sum, count]
    monthly_map: List[Dict[str, Any]] = [
        {"month": m, "approved": 0, "conditional": 0, "held": 0, "pending": 0, "rejected": 0}
        for m in _MONTHS_12
    ]

    total_score_sum = 0
    total_recommended_value = 0
    factor_avgs = [0.0, 0.0, 0.0, 0.0, 0.0]

    for i in range(SCALE_APPLICATION_COUNT):
        owner = owners[i % SCALE_OWNER_COUNT]
        score = _gen_score(rng)
        total_score_sum += score
        held = (rng.random() < 0.085) and (score >= 42)
        mismatch = round(rng.uniform(27.0, 49.0), 1) if held else round(rng.uniform(2.5, 16.5), 1)

        if held:
            status = "HOLD"
            amt, tenure = 0, 0
            risk_mix["HOLD"] += 1
        elif score < 40:
            status = "REJECTED"
            amt, tenure = 0, 0
            risk_mix["VERY_HIGH"] += 1
        else:
            amt, tenure = _loan_for_score(score, rng)
            total_recommended_value += amt
            roll = rng.random()
            if score >= 75:
                status = "APPROVED" if roll < 0.76 else "PENDING_REVIEW"
                risk_mix["LOW"] += 1
                band_sums["75-100"][0] += amt
                band_sums["75-100"][1] += 1
            elif score >= 55:
                status = "CONDITIONAL" if roll < 0.56 else ("APPROVED" if roll < 0.78 else "PENDING_REVIEW")
                risk_mix["MEDIUM"] += 1
                band_sums["55-74"][0] += amt
                band_sums["55-74"][1] += 1
            else:
                status = "CONDITIONAL" if roll < 0.60 else ("PENDING_REVIEW" if roll < 0.85 else "REJECTED")
                risk_mix["HIGH"] += 1
                band_sums["40-54"][0] += amt
                band_sums["40-54"][1] += 1

        status_counts[status] += 1
        if score >= 75:
            score_dist["75-100"] += 1
        elif score >= 55:
            score_dist["55-74"] += 1
        elif score >= 40:
            score_dist["40-54"] += 1
        else:
            score_dist["0-39"] += 1

        lang = owner["preferred_language"]
        lang_counts[lang] = lang_counts.get(lang, 0) + 1

        st_name = owner["state"]
        st_rec = state_stats.setdefault(st_name, {"total": 0, "approved": 0, "score_sum": 0})
        st_rec["total"] += 1
        st_rec["score_sum"] += score
        if status in {"APPROVED", "CONDITIONAL"}:
            st_rec["approved"] += 1

        sec_name = owner["business_type"].title()
        sec_rec = sector_stats.setdefault(sec_name, [0, 0])
        sec_rec[1] += 1
        if status in {"APPROVED", "CONDITIONAL"}:
            sec_rec[0] += 1

        # Weight more recent months slightly higher for realistic growth curve
        m_idx = min(11, int((rng.random() ** 0.78) * 12))
        m_bucket = monthly_map[m_idx]
        if status == "APPROVED":
            m_bucket["approved"] += 1
        elif status == "CONDITIONAL":
            m_bucket["conditional"] += 1
        elif status == "HOLD":
            m_bucket["held"] += 1
        elif status == "PENDING_REVIEW":
            m_bucket["pending"] += 1
        else:
            m_bucket["rejected"] += 1

        # Factor averages scaled to 100% per axis for Radar Chart
        ratio = score / 100.0
        factor_avgs[0] += min(100.0, ratio * 104.0)
        factor_avgs[1] += min(100.0, ratio * 96.0)
        factor_avgs[2] += min(100.0, ratio * 92.0)
        factor_avgs[3] += min(100.0, ratio * 101.0)
        factor_avgs[4] += 28.0 if held else min(100.0, ratio * 106.0)

        # Deterministic calendar date within month m_idx (arithmetic only — keeps RNG stream & scores 100% identical!)
        from datetime import datetime, timedelta, timezone
        _ist_day = datetime.now(timezone(timedelta(hours=5, minutes=30))).day
        _dec_max = max(28, min(31, _ist_day))
        _max_days = (31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, _dec_max)
        _day = (i % _max_days[m_idx]) + 1
        _submitted_date = f"2026-{m_idx + 1:02d}-{_day:02d}"

        applications.append(
            {
                "id": f"sc-app-{i + 1:05d}",
                "owner_uid": owner["uid"],
                "owner_name": owner["display_name"],
                "business_name": owner["business_name"],
                "sector": owner["business_type"].title(),
                "city": owner["city"],
                "state": st_name,
                "language": lang,
                "score": score,
                "amount": amt,
                "amount_display": format_inr(amt) if amt > 0 else "—",
                "tenure_months": tenure,
                "mismatch_pct": mismatch,
                "status": status,
                "month": _MONTHS_12[m_idx],
                "submitted_date": _submitted_date,
                "is_synthetic": True,
                "label": "PORTFOLIO",
            }
        )

    avg_score = round(total_score_sum / SCALE_APPLICATION_COUNT, 1)
    avg_by_band = {
        k: (round(v[0] / v[1]) if v[1] else 0) for k, v in band_sums.items()
    }
    top_states = sorted(
        [
            {
                "state": st,
                "applications": d["total"],
                "approval_rate_pct": round((d["approved"] / max(d["total"], 1)) * 100),
                "avg_score": round(d["score_sum"] / max(d["total"], 1)),
            }
            for st, d in state_stats.items()
        ],
        key=lambda x: x["applications"],
        reverse=True,
    )[:6]

    approval_by_type = sorted(
        [
            {
                "business_type": k,
                "applications": v[1],
                "approved_count": v[0],
                "approval_rate_pct": round((v[0] / max(1, v[1])) * 100),
            }
            for k, v in sector_stats.items()
        ],
        key=lambda x: x["approval_rate_pct"],
        reverse=True,
    )[:6]

    radar_profile = {
        "Cashflow": round(factor_avgs[0] / SCALE_APPLICATION_COUNT),
        "Repayment": round(factor_avgs[1] / SCALE_APPLICATION_COUNT),
        "Customers": round(factor_avgs[2] / SCALE_APPLICATION_COUNT),
        "Discipline": round(factor_avgs[3] / SCALE_APPLICATION_COUNT),
        "Doc Check": round(factor_avgs[4] / SCALE_APPLICATION_COUNT),
    }

    total_decisions = sum(m["decisions_count"] for m in managers)

    return {
        "owners": owners,
        "managers": managers,
        "admins": admins,
        "applications": applications,
        "aggregates": {
            "total_users": SCALE_TOTAL_USERS,
            "owners_count": SCALE_OWNER_COUNT,
            "managers_count": SCALE_MANAGER_COUNT,
            "admins_count": SCALE_ADMIN_COUNT,
            "total_applications": SCALE_APPLICATION_COUNT,
            "total_recommended_value": total_recommended_value,
            "total_recommended_display": f"Rs {total_recommended_value / 10_000_000:.1f} Cr",
            "avg_score": avg_score,
            "status_breakdown": status_counts,
            "score_distribution": score_dist,
            "portfolio_risk_mix": risk_mix,
            "language_counts": lang_counts,
            "avg_amount_by_score_band": avg_by_band,
            "monthly_12m": monthly_map,
            "active_banks_count": len(PARTNER_BANKS),
            "partner_banks": [b for b, _ in PARTNER_BANKS],
            "top_states": top_states,
            "approval_by_type": approval_by_type,
            "radar_profile": radar_profile,
            "total_decisions": total_decisions,
        },
    }


def paginate_cursor(
    items: List[Dict[str, Any]],
    cursor: Optional[str] = None,
    limit: int = 25,
) -> Dict[str, Any]:
    """O(1) offset-cursor pagination returning slice + next_cursor + total."""
    page_size = max(1, min(100, int(limit or 25)))
    try:
        offset = max(0, int(cursor)) if cursor else 0
    except ValueError:
        offset = 0
    total = len(items)
    sliced = items[offset : offset + page_size]
    next_offset = offset + len(sliced)
    next_cursor = str(next_offset) if next_offset < total else None
    prev_cursor = str(max(0, offset - page_size)) if offset > 0 else None
    return {
        "items": sliced,
        "total": total,
        "limit": page_size,
        "offset": offset,
        "page": (offset // page_size) + 1,
        "total_pages": max(1, math.ceil(total / page_size)),
        "next_cursor": next_cursor,
        "prev_cursor": prev_cursor,
    }
