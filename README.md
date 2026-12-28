# EasyLoan AI

Production-style **FastAPI** underwriting agent for India's small businesses (MSMEs), built for **Google Gemini Sprints — Finance**.

Gemini extracts structured financial facts with `source_page` citations and writes officer/owner communications. **Scoring, HOLD flags, and loan sizing are 100% deterministic pure Python — never performed by an LLM.**

---

## Problem Statement

According to the **SIDBI + Crisil Intelligence** study (*May 2025*, survey of **2,097 MSMEs**):
- Estimated unmet credit demand across India's MSME sector is about **Rs 30 lakh crore**.
- The **trading sector credit gap** is about **33%**.

Small businesses often operate with thin formal credit histories while generating rich cashflow evidence across **bank statements, GST returns, and UPI settlement exports**. EasyLoan AI bridges this gap with explainable, auditable cashflow underwriting and multilingual owner feedback.

---

## Architecture

```text
+-----------------------------------------------------------------------+
|  Browser UI (static/index.html)                                       |
|  White minimalist UI | Inter | #C7302B accent | EN / HI / TE toggle   |
+-----------------------------------+-----------------------------------+
                                    | HTTP / JSON
                                    v
+-----------------------------------------------------------------------+
|  FastAPI Backend (app.py)                                             |
|  GET /   GET /health   GET /api/demos                                 |
|  POST /api/extract     POST /api/score     POST /api/memo             |
+----------------+-----------------------+------------------------------+
                 |                       |
                 v                       v
+------------------------------+  +-------------------------------------+
|  gemini_client.py            |  |  risk_engine.py (PURE PYTHON)       |
|  - Multimodal JSON extract   |  |  - Cashflow Stability        : 25   |
|    with source_page citation |  |  - Repayment Capacity        : 25   |
|  - One-page Officer Memo     |  |  - Customer Concentration    : 20   |
|  - Owner explanation in      |  |  - Banking Discipline        : 15   |
|    Telugu / Hindi / English  |  |  - Documentation / Fraud     : 15   |
|  - Env: GEMINI_API_KEY,      |  |  - GST vs Bank > 25% => HOLD        |
|    GEMINI_MODEL              |  |    (flag, not proof of fraud)       |
|    (default gemini-3.8-flash)|  |  - Surplus-capped EMI @ 14% p.a.    |
|  - Synthetic fallback if no  |  |  - Tenure: 36m / 24m / 18m          |
|    API key is configured     |  |    (>=75 / >=55 / >=40)             |
+------------------------------+  +-------------------------------------+
                                    ^
                                    |
                          +--------------------+
                          |  demo_data.py      |
                          |  5 SYNTHETIC MSMEs |
                          +--------------------+
```

---

## Demo Scores (Labelled SYNTHETIC)

All five demo businesses are fictional and labelled `SYNTHETIC`:

| Business | Sector | Score | Status | GST vs Bank Gap | Indicative Offer (14% p.a.) |
|---|---|---:|---|---:|---|
| **Sri Lakshmi Kirana** | Grocery & FMCG Retail | **88** | APPROVED | 6.6% | **Rs 14.9 lakh / 36m** |
| **Ananya Textiles** | Apparel & Saree Boutique | **68** | CONDITIONAL | 6.7% | Rs 5.4 lakh / 24m |
| **City Mobile Accessories** | Electronics Retail & Wholesale | **64** | CONDITIONAL | 10.9% | Rs 3.9 lakh / 24m |
| **Ravi Traders** | Hardware & Building Supplies | **41** | CONDITIONAL | 12.3% | **Rs 80,000 / 18m** |
| **QuickDeals Wholesale** | FMCG Distribution | **62** | **HOLD** | **43.6% (~44%)** | *None while held* (GST Rs 55L vs Bank Rs 31L) |

> **Note:** A GST vs bank deposit mismatch above 25% triggers **HOLD for verification** — it is a reconciliation flag, **not proof of fraud**, and no loan recommendation is issued while held. Interest rate (**14% p.a.** reducing balance) is illustrative only.

---

## How to Run Locally

```bash
# 1. Create virtual environment and install dependencies
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# 2. (Optional) Configure Gemini API key & model via environment variables
#    Works fully with NO API key using labelled synthetic fallback.
export GEMINI_API_KEY="your-key-here"
export GEMINI_MODEL="gemini-3.8-flash"

# 3. Run unit tests
python3 -m unittest discover -s tests -v
# or with pytest:
pytest -v

# 4. Start the FastAPI server
uvicorn app:app --reload --port 8080
```

Open `http://localhost:8080` in your browser.

---

## API Endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/` | Minimalist EasyLoan AI web UI |
| `GET` | `/health` | Service health, scoring weights, and Gemini mode (`live` / `synthetic_fallback`) |
| `GET` | `/api/demos` | 5 synthetic MSME profiles with preview scores |
| `POST` | `/api/extract` | Multipart upload (`files`) -> Gemini JSON extraction with `source_page` (or synthetic fallback) |
| `POST` | `/api/score` | Deterministic scoring (`{"demo_id": "..."}` or raw extracted financial JSON) |
| `POST` | `/api/memo` | Officer credit memo + Telugu / Hindi / English owner explanation from `engine_output` |

---

## Deploy to Google Cloud Run (`asia-south1`)

> Before executing, validate leaf-level flags in your shell with `gcloud help run deploy`.
> For production, store `GEMINI_API_KEY` in Secret Manager rather than passing plaintext keys in shell history.

```bash
# Step 1: Validate leaf-level flags in your shell first
gcloud help run deploy

# Step 2: Deploy from source (Dockerfile) to asia-south1
gcloud run deploy easyloan-ai \
  --source . \
  --region asia-south1 \
  --project YOUR_GCP_PROJECT_ID \
  --no-invoker-iam-check \
  --set-env-vars GEMINI_MODEL=gemini-3.8-flash \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest \
  --quiet
```

*(If running in pure demo mode without a Gemini API key, omit `--set-secrets` — the app falls back to labelled synthetic extraction and memos automatically.)*

Verify the deployed service (replace `SERVICE_URL` with the URL returned by Cloud Run):

```bash
curl -sS https://SERVICE_URL/health
```

---

## Security Notes

- `GEMINI_API_KEY` is read strictly from environment variables and never hardcoded.
- `.gitignore` excludes `.env`, `.env.*`, `*.key`, `*.pem`, `service-account*.json`, and `uploads/`.
- Uploaded files are processed in memory with count (`<= 5`) and size (`<= 15 MB`) limits.
