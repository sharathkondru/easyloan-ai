"""FastAPI application for EasyLoan AI — MSME Underwriting Agent."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import Body, FastAPI, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from demo_data import get_demo_by_id, list_demos
from gemini_client import (
    extract_financials,
    generate_credit_memo,
    get_api_key,
    get_model_name,
)
from risk_engine import WEIGHTS, score_business

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

MAX_UPLOAD_FILES = 5
MAX_FILE_BYTES = 15 * 1024 * 1024  # 15 MB per file

app = FastAPI(
    title="EasyLoan AI",
    description="Deterministic-first AI underwriting agent for India's MSMEs (Google Gemini Sprints — Finance)",
    version="1.0.0",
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
        **info,
    }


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


@app.post("/api/score")
def api_score(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    demo_id: Optional[str] = payload.get("demo_id")
    if demo_id:
        demo = get_demo_by_id(demo_id)
        if demo is None:
            raise HTTPException(status_code=404, detail=f"Unknown demo_id: {demo_id}")
        merged = {**demo, **{k: v for k, v in payload.items() if k != "demo_id"}}
        return score_business(merged)
    return score_business(payload)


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
    # Also attach preview score strictly from the deterministic risk engine
    result["score_preview"] = score_business(result["extracted"])
    return result


@app.post("/api/memo")
def api_memo(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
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
    return generate_credit_memo(engine_output)
