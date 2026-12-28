"""FastAPI application for EasyLoan AI — MSME Underwriting Agent (Phase 3)."""

from __future__ import annotations

from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import Body, FastAPI, File, Header, HTTPException, Query, UploadFile
from fastapi.responses import FileResponse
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
from store import SUPPORTED_LANGUAGES, store

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

MAX_UPLOAD_FILES = 5
MAX_FILE_BYTES = 15 * 1024 * 1024  # 15 MB per file

_ALLOWED_SAMPLES = {item["filename"]: item for item in SAMPLE_PACK_CATALOG}

app = FastAPI(
    title="EasyLoan AI",
    description="Deterministic-first AI underwriting platform for India's MSMEs (Google Gemini Sprints — Finance)",
    version="3.0.0",
)

if STATIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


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


@app.get("/health")
def health() -> Dict[str, Any]:
    info = _gemini_status()
    return {
        "status": "ok",
        "service": "easyloan-ai",
        "version": app.version,
        "weights": WEIGHTS,
        "persistence": store.get_info(),
        "auth": auth.get_auth_config(),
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
    email = str(payload.get("email") or "")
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
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/auth/firebase")
def api_auth_firebase(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    id_token_str = str(payload.get("id_token") or "")
    preferred_role = payload.get("role")
    try:
        return auth.exchange_firebase_token(
            id_token_str=id_token_str,
            app_store=store,
            preferred_role=str(preferred_role) if preferred_role else None,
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
    scored["checklist"] = build_document_checklist(
        business_id=payload.get("id"),
        docs_submitted_count=int(payload.get("docs_submitted_count", 2)),
        held=scored["held"],
    )
    return scored


@app.post("/api/extract")
async def api_extract(files: List[UploadFile] = File(...)) -> Dict[str, Any]:
    if not files:
        raise HTTPException(status_code=400, detail="Upload at least one PDF, GST, or UPI file.")
    if len(files) > MAX_UPLOAD_FILES:
        raise HTTPException(status_code=400, detail=f"Maximum {MAX_UPLOAD_FILES} files allowed per request.")

    file_tuples = []
    for f in files:
        raw = await f.read()
        if len(raw) > MAX_FILE_BYTES:
            raise HTTPException(status_code=413, detail=f"File '{f.filename}' exceeds 15 MB limit.")
        file_tuples.append((f.filename or "document.pdf", f.content_type or "", raw))

    result = extract_financials(file_tuples)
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
    else:
        rows = store.list_applications(status=status, language=language)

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
    rec = store.get_application(app_id)
    if rec is None:
        raise HTTPException(status_code=404, detail=f"Application not found: {app_id}")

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


@app.post("/api/applications")
def submit_app(
    payload: Dict[str, Any] = Body(...),
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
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

    return store.create_application(
        raw_business,
        language=language,
        owner_notes=owner_notes,
        owner_uid=owner_uid,
        owner_email=owner_email,
    )


@app.post("/api/applications/{app_id}/decision")
def decide_app(
    app_id: str,
    payload: Dict[str, Any] = Body(...),
    authorization: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    user = auth.resolve_user_from_header(authorization, store)
    if user and user.get("role") == "business_owner":
        raise HTTPException(status_code=403, detail="Only a Bank Manager can record loan decisions.")

    decision = str(payload.get("decision") or "")
    reason = str(payload.get("reason") or "")
    manager_name = str(
        payload.get("manager_name")
        or (user["display_name"] if user else "Branch Manager")
    )
    manager_id = user["uid"] if user else "demo-manager"
    try:
        return store.record_decision(
            app_id,
            decision,
            reason,
            manager_name=manager_name,
            manager_id=manager_id,
        )
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/decisions")
def get_decisions(app_id: Optional[str] = Query(default=None)) -> Dict[str, Any]:
    rows = store.list_decisions(app_id=app_id)
    return {"count": len(rows), "decisions": rows}


@app.get("/api/analytics")
def get_analytics() -> Dict[str, Any]:
    return store.get_analytics()
