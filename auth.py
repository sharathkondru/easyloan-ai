"""Authentication and role management for EasyLoan AI.

Supports:
1. Firebase Auth (Google + Email sign-in) when FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN,
   and FIREBASE_PROJECT_ID are configured in the environment.
2. Graceful session-token fallback (Email sign-in/up with PBKDF2-SHA256 hashes +
   first-login role selection) persisted in Firestore `users` collection.
3. One-click "Demo as Owner" and "Demo as Bank Manager" instant sessions so judges
   never hit a sign-up wall.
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
from typing import Any, Dict, Optional

from store import ApplicationStore

VALID_ROLES = {"business_owner", "bank_manager"}
_PROCESS_SECRET = secrets.token_hex(32)
TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7  # 7 days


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
        "firebase_setup_note": (
            None
            if firebase_ready
            else "Firebase Web App not yet registered in Firebase Console; Email sign-in, Google sign-in fallback, and one-click Demo roles are active."
        ),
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
    return {
        "uid": user["uid"],
        "email": user.get("email", ""),
        "display_name": user.get("display_name", ""),
        "role": user.get("role"),
        "provider": user.get("provider", "session"),
        "is_demo": bool(user.get("is_demo", False)),
        "needs_role": user.get("role") not in VALID_ROLES,
    }


def login_demo(role: str, app_store: ApplicationStore) -> Dict[str, Any]:
    norm_role = role.strip().lower()
    if norm_role not in VALID_ROLES:
        raise ValueError("Role must be 'business_owner' or 'bank_manager'.")

    if norm_role == "business_owner":
        uid = "demo-owner"
        email = "demo.owner@easyloan.ai"
        display_name = "Demo Business Owner"
    else:
        uid = "demo-manager"
        email = "demo.manager@easyloan.ai"
        display_name = "Demo Bank Manager"

    now = _now_iso()
    user = app_store.get_user(uid) or {
        "uid": uid,
        "email": email,
        "display_name": display_name,
        "role": norm_role,
        "provider": "demo",
        "is_demo": True,
        "created_at": now,
    }
    user["role"] = norm_role
    user["last_login_at"] = now
    app_store.upsert_user(user)
    return {
        "token": _issue_session_token(user),
        "user": _public_user(user),
    }


def login_or_register_email(
    email: str,
    password: str,
    app_store: ApplicationStore,
    display_name: str = "",
    role: Optional[str] = None,
) -> Dict[str, Any]:
    clean_email = email.strip().lower()
    if not clean_email or "@" not in clean_email:
        raise ValueError("Enter a valid email address.")
    if len(password or "") < 6:
        raise ValueError("Password must be at least 6 characters.")

    existing = app_store.get_user_by_email(clean_email)
    now = _now_iso()
    if existing:
        if existing.get("provider") == "email" and not _verify_password(password, existing.get("password_hash", "")):
            raise ValueError("Incorrect email or password.")
        if role in VALID_ROLES and existing.get("role") not in VALID_ROLES:
            existing["role"] = role
        existing["last_login_at"] = now
        app_store.upsert_user(existing)
        return {
            "token": _issue_session_token(existing),
            "user": _public_user(existing),
            "is_new_user": False,
        }

    chosen_role = role if role in VALID_ROLES else None
    uid = f"usr-{uuid.uuid4().hex[:12]}"
    user = {
        "uid": uid,
        "email": clean_email,
        "display_name": display_name.strip() or clean_email.split("@")[0].replace(".", " ").title(),
        "role": chosen_role,
        "provider": "email",
        "is_demo": False,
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


def exchange_firebase_token(
    id_token_str: str,
    app_store: ApplicationStore,
    preferred_role: Optional[str] = None,
) -> Dict[str, Any]:
    claims = _verify_firebase_id_token(id_token_str)
    if not claims:
        raise ValueError("Invalid or unverified Firebase ID token.")

    uid = str(claims["sub"])
    email = str(claims.get("email") or "").strip().lower()
    name = str(claims.get("name") or (email.split("@")[0] if email else "User"))
    now = _now_iso()

    existing = app_store.get_user(uid)
    if existing:
        if preferred_role in VALID_ROLES and existing.get("role") not in VALID_ROLES:
            existing["role"] = preferred_role
        existing["last_login_at"] = now
        app_store.upsert_user(existing)
        return {"token": id_token_str, "user": _public_user(existing), "is_new_user": False}

    user = {
        "uid": uid,
        "email": email,
        "display_name": name,
        "role": preferred_role if preferred_role in VALID_ROLES else None,
        "provider": "google",
        "is_demo": False,
        "created_at": now,
        "last_login_at": now,
    }
    app_store.upsert_user(user)
    return {"token": id_token_str, "user": _public_user(user), "is_new_user": True}


def update_user_role(uid: str, role: str, app_store: ApplicationStore) -> Dict[str, Any]:
    norm = role.strip().lower()
    if norm not in VALID_ROLES:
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
        # Re-hydrate demo users after container restart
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
