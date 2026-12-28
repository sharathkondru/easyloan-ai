# EasyLoan AI — Build Progress

## Milestone 1: Skeleton, Deterministic Risk Engine & Tests ✅
- Created project structure (`easyloan-ai/`), `.gitignore`, `requirements.txt`.
- Implemented pure-Python `risk_engine.py` (zero LLM involvement in scoring):
  - Weights: Cashflow Stability 25, Repayment Capacity 25, Customer Concentration 20, Banking Discipline 15, Documentation & Fraud Check 15 (Total 100).
  - GST sales vs bank deposits mismatch > 25% triggers `HOLD` (verification flag, not proof of fraud) with no loan recommendation while held.
  - Surplus-capped loan sizing using reducing-balance EMI at illustrative 14% p.a. (`50%` of verified monthly surplus, rounded down to nearest Rs 10,000); tenure bands `>=75` -> 36m, `>=55` -> 24m, `>=40` -> 18m.
- Implemented `demo_data.py` with 5 labelled SYNTHETIC businesses:
  - Sri Lakshmi Kirana: **88** -> **Rs 14.9 lakh / 36m**
  - Ananya Textiles: **68** -> **24m**
  - City Mobile Accessories: **64** -> **24m**
  - Ravi Traders: **41** -> **Rs 80,000 / 18m**
  - QuickDeals Wholesale: **62** -> **HELD** (GST Rs 55L vs bank Rs 31L, 44% mismatch)
- Verified with `tests/test_risk_engine.py` (11/11 passing).

## Milestone 2: Minimalist Web UI & FastAPI ✅
- Implemented `app.py` with `GET /`, `GET /health`, `GET /api/demos`, `POST /api/score`.
- Built `static/index.html`: white minimalist UI, Inter font, black text, single `#C7302B` accent, EasyLoan AI logo with red spark, drag-and-drop upload box, 5 synthetic demo cards, SVG score ring, factor breakdown with `source_page` chips, memo panel with officer/owner tabs and EN / HI / TE toggle.
- Verified Python compilation, HTML checklist, and 11/11 tests.

## Milestone 3: Gemini Extraction Schema & Fallback ✅
- Implemented `gemini_client.py` with strict `EXTRACTION_JSON_SCHEMA` (requiring `source_page` for all 5 factors), env-only `GEMINI_API_KEY`, and `GEMINI_MODEL` default `gemini-3.8-flash`.
- Wired `POST /api/extract` in `app.py` with file-count/size guards and no-key synthetic fallback.
- Verified with `tests/test_gemini_client.py` + `tests/test_risk_engine.py` (15/15 passing).

## Milestone 4: Credit Memo, Multilingual Output, Docker & Docs ✅
- Added `MEMO_JSON_SCHEMA`, `MEMO_SYSTEM_PROMPT`, and `generate_credit_memo()` in `gemini_client.py` (uses ONLY deterministic engine output; generates officer memo + English, Hindi, and Telugu owner explanations; synthetic fallback works with no API key).
- Wired `POST /api/memo` in `app.py`.
- Added `Dockerfile` (non-root user, `PORT` from env) and comprehensive `README.md`.
- Verified full test suite (18/18 passing).
