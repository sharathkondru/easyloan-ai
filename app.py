"""FastAPI application for EasyLoan AI — MSME Underwriting Platform (Phase 6)."""

from __future__ import annotations

import asyncio
import csv
import io
import os
import time
from collections import defaultdict, deque
from pathlib import Path
from typing import Any, Deque, Dict, List, Optional

from fastapi import Body, FastAPI, File, Header, HTTPException, Query, Request, UploadFile
from fastapi.responses import FileResponse, JSONResponse, PlainTextResponse
from fastapi.staticfiles import StaticFiles

import auth
from demo_data import get_demo_by_id, list_demos
from documents import build_document_checklist
from gemini_client import (
    extract_financials,
    generate_credit_memo,
    get_api_key,
    get_model_name,
)
from generate_samples import SAMPLE_DIR, SAMPLE_PACK_CATALOG
from risk_engine import WEIGHTS, score_business
from scale_dataset import build_scale_dataset
from store import SUPPORTED_LANGUAGES, _dedup_live_apps_for_display, store

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

MAX_UPLOAD_FILES = 5
MAX_FILE_BYTES = 15 * 1024 * 1024  # 15 MB per file
ALLOWED_UPLOAD_EXTENSIONS = {".pdf", ".csv", ".json", ".txt", ".xlsx", ".xls", ".png", ".jpg", ".jpeg"}

_ALLOWED_SAMPLES = {item["filename"]: item for item in SAMPLE_PACK_CATALOG}


class _SlidingWindowLimiter:
    """Lightweight per-IP sliding-window rate limiter for auth & extraction endpoints."""

    def __init__(self, max_requests: int = 60, window_seconds: int = 60) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)

    def check(self, key: str, limit_override: Optional[int] = None) -> Optional[int]:
        now = time.monotonic()
        limit = limit_override if limit_override is not None else self.max_requests
        bucket = self._hits[key]
        cutoff = now - self.window_seconds
        while bucket and bucket[0] < cutoff:
            bucket.popleft()
        if len(bucket) >= limit:
            retry_after = max(1, int(self.window_seconds - (now - bucket[0])))
            return retry_after
        bucket.append(now)
        return None

    def reset(self) -> None:
        self._hits.clear()


rate_limiter = _SlidingWindowLimiter(
    max_requests=int(os.getenv("RATE_LIMIT_MAX", "120")),
    window_seconds=int(os.getenv("RATE_LIMIT_WINDOW_S", "60")),
)

app = FastAPI(
    title="EasyLoan AI",
    description="Deterministic-first AI underwriting platform for India's MSMEs (Google Gemini Sprints — Finance)",
    version="3.0.0",
)


@app.middleware("http")
async def security_and_rate_limit_middleware(request: Request, call_next: Any) -> Any:
    path = request.url.path
    # Apply rate limiting to auth & document extraction endpoints
    if request.method == "POST" and (
        path.startswith("/api/auth/") or path == "/api/extract"
    ):
        client_ip = request.client.host if request.client else "unknown"
        bucket_key = f"{client_ip}:{path}"
        retry_after = rate_limiter.check(bucket_key)
        if retry_after is not None:
            return JSONResponse(
                status_code=429,
                content={
                    "error_code": "RATE_LIMITED",
                    "detail": f"Too many requests. Please wait {retry_after} seconds and try again.",
                    "retry_after": retry_after,
                },
                headers={"Retry-After": str(retry_after)},
            )

    response = await call_next(request)
    if path == "/" or path.startswith("/static/"):
        response.headers["Cache-Control"] = "no-cache"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    return response


if STATIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

# Idempotently seed the 3 verification accounts + synthetic managers on boot
auth.seed_verification_accounts(store)


def _gemini_status() -> Dict[str, Any]:
    api_key = get_api_key()
    return {
        "gemini_configured": bool(api_key),
        "gemini_model": get_model_name(),
        "mode": "live" if api_key else "synthetic_fallback",
    }


@app.get("/", include_in_schema=False)
def index() -> FileResponse:
    html_path = STATIC_DIR / "index.html"
    if not html_path.exists():
        raise HTTPException(status_code=404, detail="UI file static/index.html not found.")
    return FileResponse(str(html_path))


@app.get("/manifest.json", include_in_schema=False)
def pwa_manifest() -> FileResponse:
    path = STATIC_DIR / "manifest.json"
    if not path.exists():
        raise HTTPException(status_code=404, detail="Manifest not found.")
    return FileResponse(str(path), media_type="application/manifest+json")


@app.get("/favicon.svg", include_in_schema=False)
def favicon_svg() -> FileResponse:
    path = STATIC_DIR / "favicon.svg"
    if not path.exists():
        raise HTTPException(status_code=404, detail="Favicon not found.")
    return FileResponse(str(path), media_type="image/svg+xml")


@app.get("/health")
def health() -> Dict[str, Any]:
    """Minimal public liveness check with zero internal stack or metric disclosure."""
    return {"status": "ok"}


@app.get("/api/public/stats")
def api_public_stats() -> Dict[str, Any]:
    """Public aggregate-only portfolio stats matching Admin & Manager dashboards."""
    return store.get_public_stats()


@app.get("/api/admin/health")
def api_admin_health(authorization: Optional[str] = Header(default=None)) -> Dict[str, Any]:
    """Full diagnostic telemetry — restricted strictly to authenticated Admin accounts."""
    _require_super_admin(authorization)
    info = _gemini_status()
    auth_cfg = auth.get_auth_config()
    scale_agg = build_scale_dataset()["aggregates"]
    return {
        "status": "ok",
        "service": "easyloan-ai",
        "version": app.version,
        "weights": WEIGHTS,
        "persistence": store.get_info(),
        "auth": {
            "mode": auth_cfg.get("mode"),
            "firebase_configured": auth_cfg.get("firebase_configured"),
            "providers": auth_cfg.get("providers"),
            "firebase_setup_note": None,
        },
        "scale": {
            "users_indexed": scale_agg["total_users"],
            "applications_indexed": scale_agg["total_applications"],
            "partner_banks": scale_agg["active_banks_count"],
        },
        "supported_languages": [l["code"] for l in SUPPORTED_LANGUAGES],
        "sample_packs_count": len(SAMPLE_PACK_CATALOG),
        **info,
    }


# ---------------- Auth Endpoints ----------------

@app.get("/api/auth/config")
def api_auth_config() -> Dict[str, Any]:
    return auth.get_auth_config()


@app.post("/api/auth/demo")
def api_auth_demo(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    role = str(payload.get("role") or "business_owner")
    try:
        return auth.login_demo(role, store)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/auth/email")
def api_auth_email(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    email = str(payload.get("email") or payload.get("identifier") or "")
    password = str(payload.get("password") or "")
    display_name = str(payload.get("display_name") or "")
    role = payload.get("role")
    try:
        return auth.login_or_register_email(
            email=email,
            password=password,
            app_store=store,
            display_name=display_name,
            role=str(role) if role else None,
        )
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/auth/login")
def api_auth_login(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    identifier = str(payload.get("identifier") or payload.get("email") or payload.get("mobile") or "")
    password = str(payload.get("password") or "")
    try:
        return auth.login_with_identifier(identifier, password, store)
    except ValueError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc


@app.post("/api/auth/signup/owner")
def api_auth_signup_owner(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    try:
        return auth.register_owner(payload, store)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/auth/signup/manager")
def api_auth_signup_manager(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    try:
        return auth.register_manager(payload, store)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/auth/forgot-password")
def api_auth_forgot_password(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    identifier = str(payload.get("identifier") or payload.get("email") or "").strip()
    if not identifier:
        raise HTTPException(status_code=400, detail="Enter your registered email or mobile number.")
    return {
        "status": "sent",
        "message": f"If an account exists for {identifier}, password reset instructions have been queued (demo mode).",
    }


@app.post("/api/auth/firebase")
def api_auth_firebase(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    id_token_str = str(payload.get("id_token") or "")
    preferred_role = payload.get("role")
    fallback_name = str(payload.get("display_name") or "").strip() or None
    fallback_photo = str(payload.get("photo_url") or "").strip() or None
    try:
        return auth.exchange_firebase_token(
            id_token_str=id_token_str,
            app_store=store,
            preferred_role=str(preferred_role) if preferred_role else None,
            fallback_name=fallback_name,
            fallback_photo=fallback_photo,
        )
    except ValueError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc


@app.post("/api/auth/role")
def api_auth_role(
    payload: Dict[str, Any] = Body(...),
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    user = auth.resolve_user_from_header(authorization, store)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in required to set role.")
    role = str(payload.get("role") or "")
    try:
        return auth.update_user_role(user["uid"], role, store)
    except (ValueError, KeyError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/auth/me")
def api_auth_me(authorization: Optional[str] = Header(default=None)) -> Dict[str, Any]:
    user = auth.resolve_user_from_header(authorization, store)
    if not user:
        return {"authenticated": False, "user": None}
    return {"authenticated": True, "user": user}


# ---------------- Sample Document Packs ----------------

@app.get("/api/samples")
def api_samples() -> Dict[str, Any]:
    items = []
    for entry in SAMPLE_PACK_CATALOG:
        path = SAMPLE_DIR / entry["filename"]
        items.append(
            {
                **entry,
                "exists": path.exists(),
                "size_bytes": path.stat().st_size if path.exists() else 0,
                "download_url": f"/api/samples/{entry['filename']}",
            }
        )
    return {"count": len(items), "samples": items}


@app.get("/api/samples/{filename}")
def api_download_sample(filename: str) -> FileResponse:
    if filename not in _ALLOWED_SAMPLES:
        raise HTTPException(status_code=404, detail="Unknown sample document.")
    path = SAMPLE_DIR / filename
    if not path.exists():
        raise HTTPException(status_code=404, detail="Sample document file not found.")
    return FileResponse(
        str(path),
        media_type="application/pdf",
        filename=filename,
    )


# ---------------- Languages & Demos ----------------

@app.get("/api/languages")
def get_languages() -> Dict[str, Any]:
    return {"count": len(SUPPORTED_LANGUAGES), "languages": SUPPORTED_LANGUAGES}


@app.get("/api/demos")
def get_demos() -> Dict[str, Any]:
    demos: List[Dict[str, Any]] = []
    for biz in list_demos():
        preview = score_business(biz)
        demos.append(
            {
                **biz,
                "preview": {
                    "total_score": preview["total_score"],
                    "status": preview["status"],
                    "held": preview["held"],
                    "risk_band": preview["risk_band"],
                    "gst_bank_mismatch_pct": preview["gst_bank_mismatch_pct"],
                    "loan_recommendation": preview["loan_recommendation"],
                },
            }
        )
    return {"count": len(demos), "is_synthetic": True, "demos": demos}


# ---------------- Extraction, Scoring, Memo ----------------

@app.post("/api/score")
def api_score(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    demo_id: Optional[str] = payload.get("demo_id")
    if demo_id:
        demo = get_demo_by_id(demo_id)
        if demo is None:
            raise HTTPException(status_code=404, detail=f"Unknown demo_id: {demo_id}")
        merged = {**demo, **{k: v for k, v in payload.items() if k != "demo_id"}}
        scored = score_business(merged)
        scored["id"] = demo_id
        scored["checklist"] = build_document_checklist(
            business_id=demo_id,
            docs_submitted_count=int(merged.get("docs_submitted_count", 2)),
            held=scored["held"],
        )
        return scored
    scored = score_business(payload)
    inferred_id = payload.get("id")
    if not inferred_id:
        bname = str(payload.get("business_name") or "").strip().lower()
        for d_item in list_demos():
            if bname and d_item["business_name"].strip().lower() == bname:
                inferred_id = d_item["id"]
                break
    scored["checklist"] = build_document_checklist(
        business_id=inferred_id,
        docs_submitted_count=int(payload.get("docs_submitted_count", 2)),
        held=scored["held"],
    )
    if inferred_id and not scored.get("id"):
        scored["id"] = inferred_id
    return scored


@app.post("/api/extract")
async def api_extract(files: List[UploadFile] = File(...)) -> Dict[str, Any]:
    if not files:
        raise HTTPException(
            status_code=400,
            detail={"error_code": "NO_FILES", "message": "Upload at least one PDF, GST, or UPI file."},
        )
    if len(files) > MAX_UPLOAD_FILES:
        raise HTTPException(
            status_code=400,
            detail={
                "error_code": "TOO_MANY_FILES",
                "message": f"Maximum {MAX_UPLOAD_FILES} files allowed per request.",
            },
        )

    file_tuples = []
    for f in files:
        fname = f.filename or "document.pdf"
        ext = Path(fname).suffix.lower()
        if ext and ext not in ALLOWED_UPLOAD_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail={
                    "error_code": "UNSUPPORTED_FILE_TYPE",
                    "filename": fname,
                    "message": f"Unsupported file type '{ext}'. Allowed: PDF, CSV, JSON, TXT, XLSX, PNG, JPG.",
                },
            )
        raw = await f.read()
        if len(raw) > MAX_FILE_BYTES:
            raise HTTPException(
                status_code=413,
                detail={
                    "error_code": "FILE_TOO_LARGE",
                    "filename": fname,
                    "message": f"File '{fname}' exceeds the 15 MB limit.",
                },
            )
        file_tuples.append((fname, f.content_type or "", raw))

    result = await asyncio.to_thread(extract_financials, file_tuples)
    result["score_preview"] = score_business(result["extracted"])
    return result


@app.post("/api/memo")
def api_memo(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    language = str(payload.get("language") or "en").strip().lower()
    if "engine_output" in payload and isinstance(payload["engine_output"], dict):
        engine_output = payload["engine_output"]
    elif payload.get("demo_id"):
        demo = get_demo_by_id(str(payload["demo_id"]))
        if demo is None:
            raise HTTPException(status_code=404, detail=f"Unknown demo_id: {payload['demo_id']}")
        engine_output = score_business(demo)
    elif "total_score" in payload and "factors" in payload:
        engine_output = payload
    else:
        raise HTTPException(
            status_code=400,
            detail="Provide 'engine_output' from /api/score or a valid 'demo_id'.",
        )
    return generate_credit_memo(engine_output, language=language)


@app.get("/api/documents/checklist/{business_id}")
def get_doc_checklist(business_id: str) -> Dict[str, Any]:
    doc_rec = store.get_document_record(business_id)
    if doc_rec and doc_rec.get("checklist"):
        return doc_rec["checklist"]
    app_rec = store.get_application(business_id)
    if app_rec:
        eo = app_rec["engine_output"]
        return build_document_checklist(
            business_id=business_id,
            docs_submitted_count=eo["factors"][-1]["metrics"]["docs_submitted_count"],
            held=eo["held"],
        )
    demo = get_demo_by_id(business_id)
    if demo:
        eo = score_business(demo)
        return build_document_checklist(
            business_id=business_id,
            docs_submitted_count=int(demo.get("docs_submitted_count", 2)),
            held=eo["held"],
        )
    return build_document_checklist(business_id=None, docs_submitted_count=2, held=False)


# ---------------- Applications, Decisions & Analytics ----------------

@app.get("/api/applications")
def list_apps(
    status: Optional[str] = Query(default=None),
    language: Optional[str] = Query(default=None),
    scope: Optional[str] = Query(default=None),
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    user = auth.resolve_user_from_header(authorization, store)

    # Real signed-in business owners see ONLY their own submitted applications
    if user and user.get("role") == "business_owner" and not user.get("is_demo"):
        rows = store.list_applications(
            status=status,
            language=language,
            owner_uid=user["uid"],
            include_synthetic=False,
        )
    elif scope == "mine" and user:
        rows = store.list_applications(
            status=status,
            language=language,
            owner_uid=user["uid"],
            include_synthetic=bool(user.get("is_demo")),
        )
        if user.get("is_demo"):
            rows = _dedup_live_apps_for_display(rows)
    else:
        rows = _dedup_live_apps_for_display(store.list_applications(status=status, language=language))

    return {
        "count": len(rows),
        "persistence": store.get_info(),
        "applications": rows,
    }


@app.get("/api/applications/{app_id}")
def get_app(
    app_id: str,
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    rec = store.get_canonical_application(app_id)
    if rec is None:
        scale_detail = store.get_scale_application_detail(app_id)
        if scale_detail is None:
            raise HTTPException(status_code=404, detail=f"Application not found: {app_id}")
        user = auth.resolve_user_from_header(authorization, store)
        if user and user.get("role") == "business_owner" and not user.get("is_demo"):
            raise HTTPException(status_code=403, detail="You can only view your own applications.")
        scale_detail["decisions"] = store.list_decisions(app_id=app_id)
        return scale_detail

    user = auth.resolve_user_from_header(authorization, store)
    if user and user.get("role") == "business_owner" and not user.get("is_demo"):
        if rec.get("owner_uid") != user["uid"]:
            raise HTTPException(status_code=403, detail="You can only view your own applications.")

    doc_rec = store.get_document_record(app_id)
    eo = rec["engine_output"]
    rec["checklist"] = (
        doc_rec["checklist"]
        if doc_rec and doc_rec.get("checklist")
        else build_document_checklist(
            business_id=app_id,
            docs_submitted_count=eo["factors"][-1]["metrics"]["docs_submitted_count"],
            held=eo["held"],
        )
    )
    rec["decisions"] = store.list_decisions(app_id=app_id)
    return rec


_idempotency_cache: Dict[str, Dict[str, Any]] = {}


@app.post("/api/applications")
def submit_app(
    payload: Dict[str, Any] = Body(...),
    authorization: Optional[str] = Header(default=None),
    idempotency_key: Optional[str] = Header(default=None, alias="Idempotency-Key"),
) -> Dict[str, Any]:
    if idempotency_key and idempotency_key in _idempotency_cache:
        return _idempotency_cache[idempotency_key]
    user = auth.resolve_user_from_header(authorization, store)
    owner_uid = user["uid"] if user else "demo-owner"
    owner_email = user["email"] if user else "demo.owner@easyloan.ai"

    language = str(payload.get("language") or "en").strip().lower()
    owner_notes = str(payload.get("owner_notes") or "").strip()
    demo_id = payload.get("demo_id")
    if demo_id:
        demo = get_demo_by_id(str(demo_id))
        if demo is None:
            raise HTTPException(status_code=404, detail=f"Unknown demo_id: {demo_id}")
        raw_business = {**demo, "is_synthetic": True}
    elif isinstance(payload.get("business_data"), dict):
        raw_business = dict(payload["business_data"])
        if user and not user.get("is_demo"):
            raw_business["is_synthetic"] = False
    else:
        raise HTTPException(status_code=400, detail="Provide 'demo_id' or 'business_data'.")

    rec = store.create_application(
        raw_business,
        language=language,
        owner_notes=owner_notes,
        owner_uid=owner_uid,
        owner_email=owner_email,
    )
    if idempotency_key:
        if len(_idempotency_cache) > 512:
            _idempotency_cache.clear()
        _idempotency_cache[idempotency_key] = rec
    return rec


@app.post("/api/applications/{app_id}/decision")
def decide_app(
    app_id: str,
    payload: Dict[str, Any] = Body(...),
    authorization: Optional[str] = Header(default=None),
    idempotency_key: Optional[str] = Header(default=None, alias="Idempotency-Key"),
) -> Dict[str, Any]:
    if idempotency_key and idempotency_key in _idempotency_cache:
        return _idempotency_cache[idempotency_key]
    user = auth.resolve_user_from_header(authorization, store)
    if user and user.get("role") == "business_owner":
        raise HTTPException(status_code=403, detail="Only a Bank Manager can record loan decisions.")
    if user and user.get("role") == "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Super Admin is read-only oversight and cannot approve, hold, reject, or alter scores.",
        )
    if user and user.get("role") == "bank_manager" and user.get("verification_status") == "PENDING_VERIFICATION":
        raise HTTPException(
            status_code=403,
            detail="Your Bank Manager account is pending branch verification. Loan decisions are enabled once verified.",
        )

    decision = str(payload.get("decision") or "")
    reason = str(payload.get("reason") or "")
    manager_name = str(
        payload.get("manager_name")
        or (user["display_name"] if user else "Branch Manager")
    )
    manager_id = user["uid"] if user else "demo-manager"
    try:
        rec = store.record_decision(
            app_id,
            decision,
            reason,
            manager_name=manager_name,
            manager_id=manager_id,
        )
        if idempotency_key:
            if len(_idempotency_cache) > 512:
                _idempotency_cache.clear()
            _idempotency_cache[idempotency_key] = rec
        return rec
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/decisions")
def get_decisions(
    app_id: Optional[str] = Query(default=None),
    date_from: str = Query(default=""),
    date_to: str = Query(default=""),
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    user = auth.resolve_user_from_header(authorization, store)
    if user and user.get("role") == "business_owner" and not user.get("is_demo"):
        raise HTTPException(status_code=403, detail="Business owners cannot access portfolio decision logs.")
    rows = store.list_decisions(app_id=app_id, date_from=date_from, date_to=date_to)
    return {"count": len(rows), "decisions": rows}


@app.get("/api/analytics")
def get_analytics(authorization: Optional[str] = Header(default=None)) -> Dict[str, Any]:
    user = auth.resolve_user_from_header(authorization, store)
    if user and user.get("role") == "business_owner" and not user.get("is_demo"):
        raise HTTPException(status_code=403, detail="Portfolio analytics are restricted to bank staff.")
    return store.get_analytics()


# ---------------- Global Search (Cmd-K) & Notifications ----------------

@app.get("/api/search")
def api_global_search(
    q: str = Query(default=""),
    limit: int = Query(default=8, ge=1, le=25),
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    user = auth.resolve_user_from_header(authorization, store)
    role = user.get("role", "business_owner") if user else "business_owner"
    uid = user.get("uid") if user else None
    is_demo = bool(user.get("is_demo")) if user else True
    return store.global_search(q=q, role=role, user_uid=uid, is_demo=is_demo, limit=limit)


@app.get("/api/notifications")
def api_notifications(authorization: Optional[str] = Header(default=None)) -> Dict[str, Any]:
    user = auth.resolve_user_from_header(authorization, store)
    role = user.get("role", "business_owner") if user else "business_owner"
    items: List[Dict[str, Any]] = []
    if role == "super_admin":
        ov = store.get_admin_overview()
        items = [
            {
                "id": "notif-hold-scale",
                "type": "warning",
                "title": f"{ov['kpis']['held_count']:,} applications HELD for GST–bank reconciliation",
                "subtitle": "QuickDeals Wholesale (44% gap) + portfolio holds awaiting branch verification",
                "time": "2m ago",
                "unread": True,
                "target_route": "#admin/applications",
            },
            {
                "id": "notif-scale-index",
                "type": "success",
                "title": f"{ov['kpis']['total_users']:,} users across {ov['kpis']['active_banks_count']} partner banks active",
                "subtitle": f"Portfolio overview up to date • Avg score {ov['kpis']['avg_score']}/100",
                "time": "14m ago",
                "unread": True,
                "target_route": "#admin/analytics",
            },
            {
                "id": "notif-audit-trail",
                "type": "info",
                "title": f"{ov['kpis']['total_decisions']:,} audit decisions logged",
                "subtitle": "Timestamped audit trail active for manager & admin reviews",
                "time": "1h ago",
                "unread": False,
                "target_route": "#admin/decisions",
            },
        ]
    elif role == "bank_manager":
        items = [
            {
                "id": "notif-qd-hold",
                "type": "warning",
                "title": "QuickDeals Wholesale flagged HOLD (44% GST–bank gap)",
                "subtitle": "GST Rs 55L vs Bank Rs 31L — verify cash/B2B settlements before offer",
                "time": "5m ago",
                "unread": True,
                "target_route": "#manager/queue",
            },
            {
                "id": "notif-slk-ready",
                "type": "success",
                "title": "Sri Lakshmi Kirana scored 88/100 (Low Risk)",
                "subtitle": "Recommended Rs 14.9 lakh / 36 months • 0 cheque bounces",
                "time": "28m ago",
                "unread": True,
                "target_route": "#manager/queue",
            },
            {
                "id": "notif-ravi-review",
                "type": "info",
                "title": "Ravi Traders conditional review (Score 41)",
                "subtitle": "Capped starter limit Rs 80,000 / 18 months",
                "time": "2h ago",
                "unread": False,
                "target_route": "#manager/queue",
            },
        ]
    else:
        items = [
            {
                "id": "notif-owner-ready",
                "type": "success",
                "title": "EasyLoan AI ready in 13 Indian languages",
                "subtitle": "Upload Bank Statement, GST Return & UPI Export for instant score + page references",
                "time": "Just now",
                "unread": True,
                "target_route": "#owner/application",
            },
            {
                "id": "notif-owner-samples",
                "type": "info",
                "title": "6 realistic Indian sample PDF packs available",
                "subtitle": "Download & re-upload any pack to verify exact score reproducibility",
                "time": "Today",
                "unread": False,
                "target_route": "#owner/samples",
            },
        ]
    return {"unread_count": sum(1 for n in items if n["unread"]), "notifications": items}


# ---------------- Phase 7: Owner Analytics + Manager Analytics v7 & Filtered Queue ----------------

@app.get("/api/owner/analytics")
def api_owner_analytics(
    demo_id: Optional[str] = Query(default=None),
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    """Return Super Admin-standard Owner Analytics strictly for the signed-in owner (or pinned demo)."""
    user = auth.resolve_user_from_header(authorization, store)
    is_real_owner = bool(user and user.get("role") == "business_owner" and not user.get("is_demo"))

    if is_real_owner:
        my_apps = store.list_applications(owner_uid=user["uid"], include_synthetic=False)
        if my_apps:
            latest = my_apps[0]
            eo = latest["engine_output"]
            doc_rec = store.get_document_record(latest["id"])
            chk = (
                doc_rec["checklist"]
                if doc_rec and doc_rec.get("checklist")
                else build_document_checklist(
                    business_id=latest["id"],
                    docs_submitted_count=eo["factors"][-1]["metrics"]["docs_submitted_count"],
                    held=eo["held"],
                )
            )
            return store.build_owner_analytics(eo, checklist=chk, owner_apps=my_apps, app_id=latest["id"])
        # Real owner with no submissions yet gets an honest empty state
        return {
            "empty": True,
            "business_name": user.get("business_name") or user.get("display_name") or "My Business",
            "message": "Upload your bank statement, GST return, and UPI export to unlock your analytics.",
        }

    # Demo / seeded owner (or guest preview): Sri Lakshmi Kirana default or requested demo_id
    target_id = demo_id or "sri-lakshmi-kirana"
    demo = get_demo_by_id(target_id)
    if demo is None:
        raise HTTPException(status_code=404, detail=f"Unknown demo_id: {target_id}")
    eo = score_business(demo)
    eo["owner_name"] = demo.get("owner_name", "")
    chk = build_document_checklist(
        business_id=target_id,
        docs_submitted_count=int(demo.get("docs_submitted_count", 3)),
        held=eo["held"],
    )
    apps = [a for a in store.list_applications() if a.get("business_name") == demo["business_name"]][:3]
    out = store.build_owner_analytics(eo, checklist=chk, owner_apps=apps, app_id=target_id)
    out["owner_name"] = demo.get("owner_name", "")
    return out


@app.get("/api/manager/analytics")
def api_manager_analytics(
    period: str = Query(default="6m"),
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    """Super Admin-standard Manager Analytics restricted to bank_manager & super_admin."""
    user = auth.resolve_user_from_header(authorization, store)
    if user and user.get("role") == "business_owner":
        raise HTTPException(status_code=403, detail="Manager analytics are restricted to bank staff.")
    return store.get_manager_analytics_v7(period="ytd" if period == "ytd" else "6m")


@app.get("/api/manager/queue")
def api_manager_queue(
    cursor: Optional[str] = Query(default=None),
    limit: int = Query(default=25, ge=1, le=100),
    q: str = Query(default=""),
    status: str = Query(default=""),
    lang: str = Query(default=""),
    score_band: str = Query(default=""),
    mismatch_only: bool = Query(default=False),
    date_from: str = Query(default=""),
    date_to: str = Query(default=""),
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    """Server-side filtered + cursor-paginated Manager Approval Queue across live + 12K scale apps."""
    user = auth.resolve_user_from_header(authorization, store)
    if user and user.get("role") == "business_owner":
        raise HTTPException(status_code=403, detail="Approval queue is restricted to bank staff.")
    page = store.query_manager_queue(
        cursor=cursor,
        limit=limit,
        q=q,
        status=status,
        lang=lang,
        score_band=score_band,
        mismatch_only=mismatch_only,
        date_from=date_from,
        date_to=date_to,
    )
    return {
        "count": len(page["items"]),
        "total": page["total"],
        "page": page["page"],
        "total_pages": page["total_pages"],
        "limit": page["limit"],
        "next_cursor": page["next_cursor"],
        "prev_cursor": page["prev_cursor"],
        "applications": page["items"],
    }


# ---------------- Super Admin Oversight Endpoints (Read-Only + Audit) ----------------

def _require_super_admin(authorization: Optional[str]) -> Dict[str, Any]:
    user = auth.resolve_user_from_header(authorization, store)
    if not user:
        raise HTTPException(status_code=401, detail="Super Admin sign-in required.")
    if user.get("role") != "super_admin":
        raise HTTPException(status_code=403, detail="Super Admin privileges required.")
    return user


@app.get("/api/admin/overview")
def api_admin_overview(
    period: str = Query(default="6m"),
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    _require_super_admin(authorization)
    auth.seed_verification_accounts(store)
    return store.get_admin_overview(period="ytd" if period == "ytd" else "6m", include_scale=True)


@app.get("/api/admin/owners")
def api_admin_owners(
    cursor: Optional[str] = Query(default=None),
    limit: int = Query(default=25, ge=1, le=100),
    q: str = Query(default=""),
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    _require_super_admin(authorization)
    auth.seed_verification_accounts(store)
    page = store.query_admin_owners(cursor=cursor, limit=limit, q=q)
    return {
        "count": len(page["items"]),
        "total": page["total"],
        "page": page["page"],
        "total_pages": page["total_pages"],
        "limit": page["limit"],
        "next_cursor": page["next_cursor"],
        "prev_cursor": page["prev_cursor"],
        "owners": page["items"],
    }


@app.get("/api/admin/managers")
def api_admin_managers(
    cursor: Optional[str] = Query(default=None),
    limit: int = Query(default=25, ge=1, le=100),
    q: str = Query(default=""),
    bank: str = Query(default=""),
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    _require_super_admin(authorization)
    auth.seed_verification_accounts(store)
    page = store.query_admin_managers(cursor=cursor, limit=limit, q=q, bank=bank)
    return {
        "count": len(page["items"]),
        "total": page["total"],
        "page": page["page"],
        "total_pages": page["total_pages"],
        "limit": page["limit"],
        "next_cursor": page["next_cursor"],
        "prev_cursor": page["prev_cursor"],
        "managers": page["items"],
    }


@app.get("/api/admin/applications")
def api_admin_applications(
    cursor: Optional[str] = Query(default=None),
    limit: int = Query(default=25, ge=1, le=100),
    q: str = Query(default=""),
    status: str = Query(default=""),
    lang: str = Query(default=""),
    date_from: str = Query(default=""),
    date_to: str = Query(default=""),
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    _require_super_admin(authorization)
    page = store.query_admin_applications(
        cursor=cursor, limit=limit, q=q, status=status, lang=lang, date_from=date_from, date_to=date_to
    )
    return {
        "count": len(page["items"]),
        "total": page["total"],
        "page": page["page"],
        "total_pages": page["total_pages"],
        "limit": page["limit"],
        "next_cursor": page["next_cursor"],
        "prev_cursor": page["prev_cursor"],
        "applications": page["items"],
    }


@app.get("/api/admin/applications/{app_id}")
def api_admin_inspect_application(
    app_id: str,
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    admin = _require_super_admin(authorization)
    rec = store.get_canonical_application(app_id)
    if rec is None:
        scale_detail = store.get_scale_application_detail(app_id)
        if scale_detail is None:
            raise HTTPException(status_code=404, detail=f"Application not found: {app_id}")
        scale_detail["admin_view_audit"] = {
            "id": f"aud-sc-{app_id}",
            "application_id": app_id,
            "business_name": scale_detail["business_name"],
            "decision": "ADMIN_VIEWED",
            "reason": f"Super Admin oversight inspection by {admin.get('display_name') or 'Super Admin'}.",
            "manager_id": admin["uid"],
            "manager_name": admin.get("display_name") or admin.get("email") or "Super Admin",
            "score_at_decision": scale_detail["engine_output"]["total_score"],
        }
        return scale_detail

    # Every Super Admin inspection writes an immutable read-only audit entry
    audit_entry = store.record_admin_view(
        app_id=app_id,
        admin_uid=admin["uid"],
        admin_name=admin.get("display_name") or admin.get("email") or "Super Admin",
    )
    updated = store.get_application(app_id) or rec
    doc_rec = store.get_document_record(app_id)
    eo = updated["engine_output"]
    updated["checklist"] = (
        doc_rec["checklist"]
        if doc_rec and doc_rec.get("checklist")
        else build_document_checklist(
            business_id=app_id,
            docs_submitted_count=eo["factors"][-1]["metrics"]["docs_submitted_count"],
            held=eo["held"],
        )
    )
    updated["decisions"] = store.list_decisions(app_id=app_id)
    updated["admin_view_audit"] = audit_entry
    return updated


@app.get("/api/admin/export.csv")
def api_admin_export_csv(authorization: Optional[str] = Header(default=None)) -> PlainTextResponse:
    _require_super_admin(authorization)
    apps = store.list_applications()
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(
        [
            "application_id",
            "business_name",
            "sector",
            "location",
            "language",
            "score",
            "engine_status",
            "queue_status",
            "gst_bank_mismatch_pct",
            "recommended_amount_inr",
            "tenure_months",
            "is_synthetic",
            "submitted_at",
        ]
    )
    for a in apps:
        eo = a["engine_output"]
        rec = eo.get("loan_recommendation")
        writer.writerow(
            [
                a["id"],
                a["business_name"],
                a["sector"],
                a["location"],
                a.get("language", "en"),
                eo["total_score"],
                eo["status"],
                a["queue_status"],
                eo["gst_bank_mismatch_pct"],
                rec["recommended_amount"] if rec else 0,
                rec["tenure_months"] if rec else 0,
                a.get("is_synthetic", False),
                a.get("submitted_at", ""),
            ]
        )
    return PlainTextResponse(
        content=buf.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="easyloan_ai_applications.csv"'},
    )
