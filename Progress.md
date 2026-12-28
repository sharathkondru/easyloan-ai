# EasyLoan AI — Build Progress

## Phase 1 (v1) — Completed & Deployed ✅
- Pure-Python deterministic risk engine (`risk_engine.py`, weights 25/25/20/15/15 = 100).
- 5 synthetic demos (`demo_data.py`): Sri Lakshmi Kirana 88 (Rs 14.9 lakh/36m), Ananya Textiles 68, City Mobile Accessories 64, Ravi Traders 41 (Rs 80,000/18m), QuickDeals Wholesale 62 HELD (44% mismatch).
- Deployed v1 to Cloud Run `asia-south1`.

## Phase 2 (v2) — Completed Locally ✅
### P2-M1: Persistence Store & Government Document Checklist ✅
- `store.py`: Firestore (when `FIRESTORE_ENABLED=true` & reachable) with automatic in-memory fallback. Seeds 5 canonical demos + 7 generated SYNTHETIC applications across Indian languages.
- Timestamped audit trail on every score, submission, and manager decision (`APPROVED` / `HOLD` / `REJECTED` with required reason).
- `documents.py`: 7-doc government checklist (PAN, GST REG-06, Udyam, 6m Bank Statement, ITR, Address Proof, Shop Licence) with strict ID masking (last 4 chars only).

### P2-M2: 13 Indian Languages & Multilingual Gemini Memo ✅
- `static/translations.js`: Full UI dictionary for English, Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese, and Urdu (native-script names, RTL support for Urdu, Latin digits `0-9`).
- `gemini_client.py`: `generate_credit_memo(engine_output, language)` generates owner explanation in selected language (using ONLY deterministic engine output).

### P2-M3 & M4: FastAPI Endpoints & Google Design System UI ✅
- `app.py`: Updated `/health` (persistence mode + 13 languages); added `/api/languages`, `/api/documents/checklist/{id}`, `/api/applications`, `/api/applications/{id}/decision`, `/api/analytics`.
- `static/index.html`: Google Fonts (`Inter` + `Noto Sans` Indic families), Material Symbols icons, white minimalist UI with `#C7302B` accent, Owner / Bank Manager role toggle, 13-language picker, masked checklist, pure CSS/SVG analytics charts, approval queue, and timestamped audit trail.
- `Dockerfile`: Updated to copy `documents.py` and `store.py`.
