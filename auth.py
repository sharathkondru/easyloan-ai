"""Authentication, role-specific signup, and seeded verification accounts for EasyLoan AI.

Roles:
  - business_owner : submits & tracks own MSME applications
  - bank_manager   : reviews queue, analytics, records Approve/Hold/Reject audit decisions
  - super_admin    : read-only platform oversight across owners, banks/managers, apps & audit logs
                     (no public signup; every admin view of an application logs an audit entry)

All sensitive IDs (GSTIN, Udyam, PAN) are masked via documents.mask_id() to last 4 chars only.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from documents import mask_id
from store import ApplicationStore

VALID_ROLES = {"business_owner", "bank_manager", "super_admin"}
VALID_BUSINESS_TYPES = {"kirana", "retail", "manufacturing", "services", "other"}
VALID_MANAGER_ROLES = {"loan_officer", "branch_manager"}

_PROCESS_SECRET = secrets.token_hex(32)
TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7  # 7 days

SEEDED_DEMO_ACCOUNTS_PUBLIC: List[Dict[str, str]] = [
    {
        "email": "owner@demo.easyloan.ai",
        "password_hint": "demo1234",
        "role": "business_owner",
        "label": "Sri Lakshmi Kirana (Score 88)",
        "is_synthetic": "SYNTHETIC DEMO ACCOUNT",
    },
    {
        "email": "manager@demo.easyloan.ai",
        "password_hint": "demo1234",
        "role": "bank_manager",
        "label": "Hyderabad Branch Manager",
        "is_synthetic": "SYNTHETIC DEMO ACCOUNT",
    },
    {
        "email": "admin@demo.easyloan.ai",
        "password_hint": "demo1234",
        "role": "super_admin",
        "label": "Super Admin Oversight",
        "is_synthetic": "SYNTHETIC DEMO ACCOUNT",
    },
]


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def _signing_secret() -> bytes:
    env_secret = os.getenv("AUTH_SECRET", "").strip()
    return (env_secret or _PROCESS_SECRET).encode("utf-8")


def _b64u_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")


def _b64u_decode(data: str) -> bytes:
    pad = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode((data + pad).encode("ascii"))


def _hash_password(password: str, salt: Optional[str] = None) -> str:
    salt_hex = salt or secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt_hex.encode("utf-8"), 120_000)
    return f"pbkdf2_sha256${salt_hex}${dk.hex()}"


def _verify_password(password: str, stored_hash: str) -> bool:
    try:
        scheme, salt_hex, expected_hex = stored_hash.split("$", 2)
        if scheme != "pbkdf2_sha256":
            return False
        candidate = _hash_password(password, salt=salt_hex).split("$", 2)[2]
        return hmac.compare_digest(candidate, expected_hex)
    except Exception:
        return False


def seed_verification_accounts(app_store: ApplicationStore) -> None:
    """Idempotently seed the 3 verification accounts plus synthetic bank managers."""
    now = _now_iso()
    demo_pw_hash = _hash_password("demo1234", salt="easyloan_seed_v5_salt")

    seeded_users: List[Dict[str, Any]] = [
        {
            "uid": "seeded-owner",
            "email": "owner@demo.easyloan.ai",
            "mobile": "9848011223",
            "display_name": "Lakshmi Narayana Rao",
            "role": "business_owner",
            "provider": "email",
            "is_demo": True,
            "is_synthetic": True,
            "business_name": "Sri Lakshmi Kirana",
            "business_type": "kirana",
            "gstin_masked": mask_id("36AAQPL4829K1Z4"),
            "udyam_masked": mask_id("UDYAM-TS-02-0048192"),
            "city": "Hyderabad",
            "state": "Telangana",
            "preferred_language": "te",
            "consent": True,
            "linked_demo_id": "sri-lakshmi-kirana",
            "password_hash": demo_pw_hash,
            "created_at": now,
            "last_login_at": now,
        },
        {
            "uid": "seeded-owner-ananya",
            "email": "ananya@demo.easyloan.ai",
            "mobile": "9848011224",
            "display_name": "Ananya Reddy",
            "role": "business_owner",
            "provider": "email",
            "is_demo": True,
            "is_synthetic": True,
            "business_name": "Ananya Textiles",
            "business_type": "retail",
            "gstin_masked": mask_id("37AABCA7742M1Z2"),
            "udyam_masked": mask_id("UDYAM-AP-06-0041920"),
            "city": "Vijayawada",
            "state": "Andhra Pradesh",
            "preferred_language": "te",
            "consent": True,
            "linked_demo_id": "ananya-textiles",
            "password_hash": demo_pw_hash,
            "created_at": now,
            "last_login_at": now,
        },
        {
            "uid": "seeded-owner-city",
            "email": "imran@demo.easyloan.ai",
            "mobile": "9848011225",
            "display_name": "Imran Shaik",
            "role": "business_owner",
            "provider": "email",
            "is_demo": True,
            "is_synthetic": True,
            "business_name": "City Mobile Accessories",
            "business_type": "retail",
            "gstin_masked": mask_id("36AADCC5521Q1Z9"),
            "udyam_masked": mask_id("UDYAM-TS-29-0018842"),
            "city": "Warangal",
            "state": "Telangana",
            "preferred_language": "hi",
            "consent": True,
            "linked_demo_id": "city-mobile-accessories",
            "password_hash": demo_pw_hash,
            "created_at": now,
            "last_login_at": now,
        },
        {
            "uid": "seeded-owner-ravi",
            "email": "ravi@demo.easyloan.ai",
            "mobile": "9848011226",
            "display_name": "Ravi Kumar",
            "role": "business_owner",
            "provider": "email",
            "is_demo": True,
            "is_synthetic": True,
            "business_name": "Ravi Traders",
            "business_type": "retail",
            "gstin_masked": mask_id("37AAECR9102K1Z4"),
            "udyam_masked": "",
            "city": "Guntur",
            "state": "Andhra Pradesh",
            "preferred_language": "en",
            "consent": True,
            "linked_demo_id": "ravi-traders",
            "password_hash": demo_pw_hash,
            "created_at": now,
            "last_login_at": now,
        },
        {
            "uid": "seeded-owner-quickdeals",
            "email": "srinivas@demo.easyloan.ai",
            "mobile": "9848011227",
            "display_name": "Srinivas Prasad",
            "role": "business_owner",
            "provider": "email",
            "is_demo": True,
            "is_synthetic": True,
            "business_name": "QuickDeals Wholesale",
            "business_type": "other",
            "gstin_masked": mask_id("37AABCQ4481P1Z1"),
            "udyam_masked": mask_id("UDYAM-AP-13-0077211"),
            "city": "Visakhapatnam",
            "state": "Andhra Pradesh",
            "preferred_language": "hi",
            "consent": True,
            "linked_demo_id": "quickdeals-wholesale",
            "password_hash": demo_pw_hash,
            "created_at": now,
            "last_login_at": now,
        },
        {
            "uid": "seeded-manager",
            "email": "manager@demo.easyloan.ai",
            "mobile": "9848033445",
            "display_name": "Anitha Reddy",
            "role": "bank_manager",
            "verification_status": "VERIFIED",
            "provider": "email",
            "is_demo": True,
            "is_synthetic": True,
            "bank_name": "Deccan MSME Bank",
            "branch": "Banjara Hills, Hyderabad",
            "city": "Hyderabad",
            "employee_id": "DMB-HYD-2041",
            "manager_role": "branch_manager",
            "preferred_language": "en",
            "password_hash": demo_pw_hash,
            "created_at": now,
            "last_login_at": now,
        },
        {
            "uid": "seeded-admin",
            "email": "admin@demo.easyloan.ai",
            "mobile": "9848099001",
            "display_name": "Vikramaditya Sharma",
            "role": "super_admin",
            "provider": "email",
            "is_demo": True,
            "is_synthetic": True,
            "bank_name": "EasyLoan AI Platform Oversight",
            "branch": "Central Risk Office",
            "city": "Hyderabad",
            "preferred_language": "en",
            "password_hash": demo_pw_hash,
            "created_at": now,
            "last_login_at": now,
        },
        # Additional synthetic bank managers for Super Admin Banks & Managers table
        {
            "uid": "mgr-vijayawada",
            "email": "karthik.v@southindiagramin.demo",
            "mobile": "9849122334",
            "display_name": "Karthik Varma",
            "role": "bank_manager",
            "verification_status": "VERIFIED",
            "provider": "email",
            "is_demo": True,
            "is_synthetic": True,
            "bank_name": "South India Gramin Bank",
            "branch": "MG Road, Vijayawada",
            "city": "Vijayawada",
            "employee_id": "SIGB-VJA-1108",
            "manager_role": "loan_officer",
            "preferred_language": "te",
            "password_hash": demo_pw_hash,
            "created_at": now,
            "last_login_at": now,
        },
        {
            "uid": "mgr-pune",
            "email": "sneha.k@sahyadricoop.demo",
            "mobile": "9822044556",
            "display_name": "Sneha Kulkarni",
            "role": "bank_manager",
            "verification_status": "VERIFIED",
            "provider": "email",
            "is_demo": True,
            "is_synthetic": True,
            "bank_name": "Sahyadri Co-op Bank",
            "branch": "Shivajinagar, Pune",
            "city": "Pune",
            "employee_id": "SCB-PUN-0892",
            "manager_role": "branch_manager",
            "preferred_language": "mr",
            "password_hash": demo_pw_hash,
            "created_at": now,
            "last_login_at": now,
        },
        {
            "uid": "mgr-chennai",
            "email": "arjun.m@kavericommercial.demo",
            "mobile": "9840177889",
            "display_name": "Arjun Murugan",
            "role": "bank_manager",
            "verification_status": "VERIFIED",
            "provider": "email",
            "is_demo": True,
            "is_synthetic": True,
            "bank_name": "Kaveri Commercial Bank",
            "branch": "T. Nagar, Chennai",
            "city": "Chennai",
            "employee_id": "KCB-CHN-3310",
            "manager_role": "loan_officer",
            "preferred_language": "ta",
            "password_hash": demo_pw_hash,
            "created_at": now,
            "last_login_at": now,
        },
    ]

    for u in seeded_users:
        if app_store.get_user(u["uid"]) is None:
            app_store.upsert_user(u)


def get_auth_config() -> Dict[str, Any]:
    api_key = os.getenv("FIREBASE_API_KEY", "").strip()
    auth_domain = os.getenv("FIREBASE_AUTH_DOMAIN", "").strip()
    project_id = os.getenv("FIREBASE_PROJECT_ID", "").strip() or os.getenv("GOOGLE_CLOUD_PROJECT", "").strip()

    firebase_ready = bool(api_key and auth_domain and project_id)
    return {
        "mode": "firebase" if firebase_ready else "session_fallback",
        "firebase_configured": firebase_ready,
        "firebase": {
            "apiKey": api_key,
            "authDomain": auth_domain,
            "projectId": project_id,
        } if firebase_ready else None,
        "providers": ["demo", "email", "google"],
        "seeded_demo_accounts": SEEDED_DEMO_ACCOUNTS_PUBLIC,
        "firebase_setup_note": None,
    }


def _issue_session_token(user: Dict[str, Any]) -> str:
    payload = {
        "uid": user["uid"],
        "email": user.get("email", ""),
        "role": user.get("role", "business_owner"),
        "is_demo": bool(user.get("is_demo", False)),
        "exp": int(time.time()) + TOKEN_TTL_SECONDS,
    }
    body = _b64u_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    sig = _b64u_encode(hmac.new(_signing_secret(), body.encode("ascii"), hashlib.sha256).digest())
    return f"el_{body}.{sig}"


def _verify_session_token(token: str) -> Optional[Dict[str, Any]]:
    if not token.startswith("el_"):
        return None
    try:
        raw = token[3:]
        body, sig = raw.split(".", 1)
        expected = _b64u_encode(hmac.new(_signing_secret(), body.encode("ascii"), hashlib.sha256).digest())
        if not hmac.compare_digest(sig, expected):
            return None
        payload = json.loads(_b64u_decode(body).decode("utf-8"))
        if int(payload.get("exp", 0)) < int(time.time()):
            return None
        return payload
    except Exception:
        return None


def _verify_firebase_id_token(token: str) -> Optional[Dict[str, Any]]:
    cfg = get_auth_config()
    if not cfg["firebase_configured"]:
        return None
    try:
        from google.auth.transport import requests as google_requests
        from google.oauth2 import id_token

        claims = id_token.verify_firebase_token(
            token,
            google_requests.Request(),
            audience=cfg["firebase"]["projectId"],
        )
        if not claims or not claims.get("sub"):
            return None
        return claims
    except Exception:
        return None


def _public_user(user: Dict[str, Any]) -> Dict[str, Any]:
    out: Dict[str, Any] = {
        "uid": user["uid"],
        "email": user.get("email", ""),
        "mobile": user.get("mobile", ""),
        "display_name": user.get("display_name", ""),
        "role": user.get("role"),
        "provider": user.get("provider", "session"),
        "is_demo": bool(user.get("is_demo", False)),
        "is_synthetic": bool(user.get("is_synthetic", False)),
        "needs_role": user.get("role") not in VALID_ROLES,
        "preferred_language": user.get("preferred_language", "en"),
    }
    # Include role-specific profile metadata with strict masking
    for k in (
        "business_name",
        "business_type",
        "gstin_masked",
        "udyam_masked",
        "city",
        "state",
        "linked_demo_id",
        "photo_url",
        "bank_name",
        "branch",
        "employee_id",
        "manager_role",
        "verification_status",
    ):
        if user.get(k):
            out[k] = user[k]
    if out.get("role") == "bank_manager" and "verification_status" not in out:
        out["verification_status"] = "VERIFIED" if (user.get("is_demo") or user.get("is_synthetic")) else "PENDING_VERIFICATION"
    return out


def login_demo(role: str, app_store: ApplicationStore) -> Dict[str, Any]:
    norm_role = role.strip().lower()
    if norm_role not in VALID_ROLES:
        raise ValueError("Role must be 'business_owner', 'bank_manager', or 'super_admin'.")

    seed_verification_accounts(app_store)
    if norm_role == "business_owner":
        uid, email, display_name = "demo-owner", "demo.owner@easyloan.ai", "Lakshmi Narayana Rao"
    elif norm_role == "bank_manager":
        uid, email, display_name = "demo-manager", "demo.manager@easyloan.ai", "Anitha Reddy"
    else:
        uid, email, display_name = "seeded-admin", "admin@demo.easyloan.ai", "Vikramaditya Sharma"

    now = _now_iso()
    user = app_store.get_user(uid) or {
        "uid": uid,
        "email": email,
        "display_name": display_name,
        "role": norm_role,
        "provider": "demo",
        "is_demo": True,
        "is_synthetic": True,
        "created_at": now,
    }
    user["role"] = norm_role
    if norm_role == "bank_manager":
        user["verification_status"] = "VERIFIED"
    if user.get("display_name") in {"Demo Business Owner", "Demo Bank Manager", ""}:
        user["display_name"] = display_name
    if uid in {"demo-owner", "demo-manager"}:
        user["email"] = email
    user["last_login_at"] = now
    app_store.upsert_user(user)
    return {
        "token": _issue_session_token(user),
        "user": _public_user(user),
    }


def login_with_identifier(identifier: str, password: str, app_store: ApplicationStore) -> Dict[str, Any]:
    """Authenticate an existing user by email OR mobile number + password."""
    seed_verification_accounts(app_store)
    clean = (identifier or "").strip().lower()
    if not clean:
        raise ValueError("Enter your email address or mobile number.")
    if not password:
        raise ValueError("Enter your password.")

    # Prefer canonical seeded/passworded accounts so demo-* docs can never shadow email logins
    seeded_map = {
        "owner@demo.easyloan.ai": "seeded-owner",
        "manager@demo.easyloan.ai": "seeded-manager",
        "admin@demo.easyloan.ai": "seeded-admin",
    }
    user = app_store.get_user(seeded_map[clean]) if clean in seeded_map else None
    if not user:
        user = app_store.get_user_by_email(clean) or app_store.get_user_by_mobile(clean)
    if not user:
        raise ValueError("No account found for that email or mobile number.")
    if not _verify_password(password, user.get("password_hash", "")):
        raise ValueError("Incorrect email/mobile or password.")

    user["last_login_at"] = _now_iso()
    app_store.upsert_user(user)
    return {
        "token": _issue_session_token(user),
        "user": _public_user(user),
        "is_new_user": False,
    }


def register_owner(payload: Dict[str, Any], app_store: ApplicationStore) -> Dict[str, Any]:
    """Register a Business Owner with full MSME fields and strict ID masking."""
    seed_verification_accounts(app_store)
    full_name = str(payload.get("full_name") or payload.get("display_name") or "").strip()
    mobile = str(payload.get("mobile") or "").strip()
    email = str(payload.get("email") or "").strip().lower()
    password = str(payload.get("password") or "")
    business_name = str(payload.get("business_name") or "").strip()
    business_type = str(payload.get("business_type") or "kirana").strip().lower()
    gstin = str(payload.get("gstin") or "").strip()
    udyam = str(payload.get("udyam") or "").strip()
    city = str(payload.get("city") or "").strip()
    state_name = str(payload.get("state") or "").strip()
    preferred_language = str(payload.get("preferred_language") or "en").strip().lower()
    consent = bool(payload.get("consent", False))

    if not full_name:
        raise ValueError("Full name is required.")
    if not email or "@" not in email:
        raise ValueError("Enter a valid email address.")
    if len(password) < 6:
        raise ValueError("Password must be at least 6 characters.")
    if not business_name:
        raise ValueError("Business name is required.")
    if business_type not in VALID_BUSINESS_TYPES:
        raise ValueError("Select a valid business type.")
    if not consent:
        raise ValueError("Please accept the consent checkbox to continue.")
    if app_store.get_user_by_email(email):
        raise ValueError("An account with this email already exists. Please sign in.")

    now = _now_iso()
    uid = f"own-{uuid.uuid4().hex[:10]}"
    user = {
        "uid": uid,
        "email": email,
        "mobile": mobile,
        "display_name": full_name,
        "role": "business_owner",
        "provider": "email",
        "is_demo": False,
        "is_synthetic": False,
        "business_name": business_name,
        "business_type": business_type,
        "gstin_masked": mask_id(gstin) if gstin else "",
        "udyam_masked": mask_id(udyam) if udyam else "",
        "city": city,
        "state": state_name,
        "preferred_language": preferred_language,
        "consent": True,
        "password_hash": _hash_password(password),
        "created_at": now,
        "last_login_at": now,
    }
    app_store.upsert_user(user)
    return {
        "token": _issue_session_token(user),
        "user": _public_user(user),
        "is_new_user": True,
    }


def register_manager(payload: Dict[str, Any], app_store: ApplicationStore) -> Dict[str, Any]:
    """Register a Bank Manager / Loan Officer with bank & branch metadata."""
    seed_verification_accounts(app_store)
    full_name = str(payload.get("full_name") or payload.get("display_name") or "").strip()
    email = str(payload.get("email") or "").strip().lower()
    password = str(payload.get("password") or "")
    bank_name = str(payload.get("bank_name") or "").strip()
    branch = str(payload.get("branch") or "").strip()
    city = str(payload.get("city") or "").strip()
    employee_id = str(payload.get("employee_id") or "").strip()
    manager_role = str(payload.get("manager_role") or "loan_officer").strip().lower()
    mobile = str(payload.get("mobile") or "").strip()

    if not full_name:
        raise ValueError("Full name is required.")
    if not email or "@" not in email:
        raise ValueError("Enter a valid work email address.")
    if len(password) < 6:
        raise ValueError("Password must be at least 6 characters.")
    if not bank_name or not branch:
        raise ValueError("Bank name and branch are required.")
    if not employee_id:
        raise ValueError("Employee ID is required.")
    if manager_role not in VALID_MANAGER_ROLES:
        raise ValueError("Select Loan Officer or Branch Manager.")
    if app_store.get_user_by_email(email):
        raise ValueError("A manager account with this work email already exists.")

    now = _now_iso()
    uid = f"mgr-{uuid.uuid4().hex[:10]}"
    invite_code = str(payload.get("invite_code") or "").strip()
    env_invite = os.getenv("MANAGER_INVITE_CODE", "").strip()
    verification_status = "VERIFIED" if (env_invite and invite_code and hmac.compare_digest(invite_code, env_invite)) else "PENDING_VERIFICATION"
    user = {
        "uid": uid,
        "email": email,
        "mobile": mobile,
        "display_name": full_name,
        "role": "bank_manager",
        "verification_status": verification_status,
        "provider": "email",
        "is_demo": False,
        "is_synthetic": False,
        "bank_name": bank_name,
        "branch": branch,
        "city": city,
        "employee_id": employee_id,
        "manager_role": manager_role,
        "preferred_language": str(payload.get("preferred_language") or "en"),
        "password_hash": _hash_password(password),
        "created_at": now,
        "last_login_at": now,
    }
    app_store.upsert_user(user)
    return {
        "token": _issue_session_token(user),
        "user": _public_user(user),
        "is_new_user": True,
    }


def login_or_register_email(
    email: str,
    password: str,
    app_store: ApplicationStore,
    display_name: str = "",
    role: Optional[str] = None,
) -> Dict[str, Any]:
    """Backward-compatible email/mobile sign-in or quick registration.

    Super Admin public signup is strictly forbidden.
    """
    seed_verification_accounts(app_store)
    clean_email = email.strip().lower()
    if not clean_email:
        raise ValueError("Enter a valid email address or mobile number.")
    if len(password or "") < 6:
        raise ValueError("Password must be at least 6 characters.")

    existing = app_store.get_user_by_email(clean_email) or app_store.get_user_by_mobile(clean_email)
    now = _now_iso()
    if existing:
        if existing.get("provider") == "email" and not _verify_password(password, existing.get("password_hash", "")):
            raise ValueError("Incorrect email or password.")
        if role in {"business_owner", "bank_manager"} and existing.get("role") not in VALID_ROLES:
            existing["role"] = role
        existing["last_login_at"] = now
        app_store.upsert_user(existing)
        return {
            "token": _issue_session_token(existing),
            "user": _public_user(existing),
            "is_new_user": False,
        }

    if role == "super_admin":
        raise PermissionError("Super Admin accounts cannot be created via public signup.")
    if "@" not in clean_email:
        raise ValueError("Enter a valid email address to register.")

    chosen_role = role if role in {"business_owner", "bank_manager"} else None
    uid = f"usr-{uuid.uuid4().hex[:12]}"
    user = {
        "uid": uid,
        "email": clean_email,
        "display_name": display_name.strip() or clean_email.split("@")[0].replace(".", " ").title(),
        "role": chosen_role,
        "provider": "email",
        "is_demo": False,
        "is_synthetic": False,
        "password_hash": _hash_password(password),
        "created_at": now,
        "last_login_at": now,
    }
    if chosen_role == "bank_manager":
        user["verification_status"] = "PENDING_VERIFICATION"
    app_store.upsert_user(user)
    return {
        "token": _issue_session_token(user),
        "user": _public_user(user),
        "is_new_user": True,
    }


def exchange_firebase_token(
    id_token_str: str,
    app_store: ApplicationStore,
    preferred_role: Optional[str] = None,
    fallback_name: Optional[str] = None,
    fallback_photo: Optional[str] = None,
) -> Dict[str, Any]:
    claims = _verify_firebase_id_token(id_token_str)
    if not claims:
        raise ValueError("Invalid or unverified Firebase ID token.")

    uid = str(claims["sub"])
    email = str(claims.get("email") or "").strip().lower()
    name = str(claims.get("name") or fallback_name or (email.split("@")[0] if email else "User")).strip()
    photo_url = str(claims.get("picture") or fallback_photo or "").strip()
    now = _now_iso()

    existing = app_store.get_user(uid)
    if existing:
        if preferred_role in {"business_owner", "bank_manager"} and existing.get("role") not in VALID_ROLES:
            existing["role"] = preferred_role
        if name:
            existing["display_name"] = name
        if photo_url:
            existing["photo_url"] = photo_url
        existing["is_demo"] = False
        existing["is_synthetic"] = False
        existing["last_login_at"] = now
        app_store.upsert_user(existing)
        return {"token": id_token_str, "user": _public_user(existing), "is_new_user": False}

    if preferred_role == "super_admin":
        raise PermissionError("Super Admin role cannot be self-assigned.")

    user = {
        "uid": uid,
        "email": email,
        "display_name": name,
        "photo_url": photo_url,
        "role": preferred_role if preferred_role in {"business_owner", "bank_manager"} else None,
        "provider": "google",
        "is_demo": False,
        "is_synthetic": False,
        "created_at": now,
        "last_login_at": now,
    }
    app_store.upsert_user(user)
    return {"token": id_token_str, "user": _public_user(user), "is_new_user": True}


def update_user_role(uid: str, role: str, app_store: ApplicationStore) -> Dict[str, Any]:
    norm = role.strip().lower()
    if norm not in {"business_owner", "bank_manager"}:
        raise ValueError("Role must be 'business_owner' or 'bank_manager'.")
    user = app_store.get_user(uid)
    if user is None:
        raise KeyError(f"User not found: {uid}")
    user["role"] = norm
    user["last_login_at"] = _now_iso()
    app_store.upsert_user(user)
    return {
        "token": _issue_session_token(user),
        "user": _public_user(user),
    }


def resolve_user_from_header(auth_header: Optional[str], app_store: ApplicationStore) -> Optional[Dict[str, Any]]:
    if not auth_header:
        return None
    parts = auth_header.strip().split(" ", 1)
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    token = parts[1].strip()
    if not token:
        return None

    sess = _verify_session_token(token)
    if sess:
        uid = str(sess["uid"])
        user = app_store.get_user(uid)
        if user:
            return _public_user(user)
        if sess.get("is_demo") and sess.get("role") in VALID_ROLES:
            return login_demo(sess["role"], app_store)["user"]
        return None

    claims = _verify_firebase_id_token(token)
    if claims:
        uid = str(claims["sub"])
        user = app_store.get_user(uid)
        if user:
            return _public_user(user)
        return exchange_firebase_token(token, app_store)["user"]

    return None
