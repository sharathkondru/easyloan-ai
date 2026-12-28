# EasyLoan AI

Production-style **FastAPI** underwriting platform for India's small businesses (MSMEs), built for **Google Gemini Sprints — Finance**.

- **Live URL:** https://easyloan-ai-136069590387.asia-south1.run.app
- **GitHub Repo:** https://github.com/sharathkondru/easyloan-ai

Gemini extracts structured financial facts with `source_page` citations and writes officer/owner communications in **13 Indian languages**. **Scoring, HOLD flags, and loan sizing are 100% deterministic pure Python — never performed by an LLM.**

---

## Problem Statement

> **1 problem. Many damages.** → **1 solution. 3 simple steps.** → **1 loan. Many solutions.**

According to the **SIDBI + Crisil Intelligence** study (*May 2025*, survey of **2,097 MSMEs**):
- Estimated unmet credit demand across India's MSME sector is about **Rs 30 lakh crore**.
- The **trading sector credit gap** is about **33%**.

Small businesses often operate with thin formal credit histories while generating rich cashflow evidence across **bank statements, GST returns, and UPI settlement exports**. EasyLoan AI bridges this gap with explainable, auditable cashflow underwriting and multilingual owner guidance.

---

## Architecture

```text
+-----------------------------------------------------------------------------+
|  Indian Minimalist Web UI (static/index.html, styles.css, app.js)           |
|  Inter + Noto Sans Indic | Material Symbols | #C7302B accent | 13 Languages |
|  Landing -> 1-Click Demo Owner / Manager | Email / Google Auth              |
+--------------------------------------+--------------------------------------+
                                       | HTTPS / Bearer Token / JSON
                                       v
+-----------------------------------------------------------------------------+
|  FastAPI Backend (app.py v3.0.0 — Cloud Run asia-south1)                    |
|  Auth: /api/auth/{config,demo,email,firebase,role,me}                       |
|  Underwrite: /api/demos  /api/samples  /api/extract  /api/score  /api/memo  |
|  Workflow: /api/applications  /api/applications/{id}/decision               |
|            /api/decisions  /api/analytics  /api/documents/checklist/{id}    |
+---------------+-----------------------------+-------------------------------+
                |                             |
                v                             v
+-------------------------------+   +-----------------------------------------+
|  gemini_client.py             |   |  risk_engine.py (PURE PYTHON — LOCKED)  |
|  - Multimodal JSON extract    |   |  - Cashflow Stability        : 25       |
|    with source_page citations |   |  - Repayment Capacity        : 25       |
|  - One-page Officer Memo      |   |  - Customer Concentration    : 20       |
|  - 13-language Owner Expl.    |   |  - Banking Discipline        : 15       |
|    (Latin digits, RTL Urdu)   |   |  - Documentation / Fraud     : 15       |
|  - GEMINI_MODEL (env,         |   |  - GST vs Bank > 25% => HOLD            |
|    default gemini-3.8-flash)  |   |    (verification flag, NOT fraud)       |
|  - Synthetic fallback if no   |   |  - Surplus-capped EMI @ 14% p.a.        |
|    API key is set             |   |  - Tenure: 36m / 24m / 18m              |
+-------------------------------+   +-----------------------------------------+
                                                      |
                                                      v
                                    +-----------------------------------------+
                                    |  Cloud Firestore (store.py + auth.py)   |
                                    |  Collections:                           |
                                    |   1. users        (uid, email, role)    |
                                    |   2. applications (JSON, score, status) |
                                    |   3. documents    (7 masked gov docs)   |
                                    |   4. decisions    (immutable audit log) |
                                    |  Automatic in-memory fallback if        |
                                    |  Firestore unreachable (/health reports)|
                                    +-----------------------------------------+
```

---

## Auth & Database Design

### Authentication (`auth.py`)
- **Roles:** `business_owner` and `bank_manager` (chosen on first sign-in and persisted in `users`).
- **One-Click Demo Access (No Sign-Up Wall):** `"Demo as Owner"` and `"Demo as Bank Manager"` issue instant demo tokens so judges can explore both journeys immediately.
- **Real User Isolation:** Signed-in `business_owner` accounts see **only** their own submitted applications (`owner_uid == user.uid`). `bank_manager` accounts access the full live approval queue, portfolio analytics, and immutable decision audit log.
- **Firebase Auth + Graceful Fallback:** Verifies Firebase ID tokens (`google.oauth2.id_token.verify_firebase_token`) when `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, and `FIREBASE_PROJECT_ID` are set; seamlessly falls back to salted PBKDF2-SHA256 Email sign-in + signed session tokens when Firebase Web App keys are not yet configured.

### Firestore Database (`store.py`)
Four native Cloud Firestore collections (`asia-south1`, `(default)`):
1. **`users`**: `uid`, `email`, `display_name`, `role`, `provider`, `is_demo`, `created_at`, `last_login_at`.
2. **`applications`**: `id`, `owner_uid`, `business_name`, `extracted_json`, `engine_output`, `queue_status` (`PENDING_REVIEW` / `APPROVED` / `HOLD` / `REJECTED`), `is_synthetic`, `audit_trail`.
3. **`documents`**: 7-item Government Document Checklist (PAN, GST REG-06, Udyam, 6m Bank Statement, ITR, Address Proof, Shop Licence) with **ID masking showing only the last 4 characters**.
4. **`decisions`**: Immutable audit log (`decision_id`, `application_id`, `decision`, `reason`, `manager_id`, `manager_name`, `timestamp`, `score_at_decision`).

---

## Sample Document Pack Verification Table

All 6 downloadable multi-page Indian synthetic PDF packs live in [`sample_docs/`](sample_docs/) (Bank Statement 6m + GSTR-3B Summary + UPI Settlement Export; every page carries footer `"SYNTHETIC SAMPLE - EasyLoan AI Demo"`):

| Sample PDF File | Business | Expected Score | Status | Expected Offer (Illustrative 14% p.a.) |
|---|---|---:|---|---|
| `sri_lakshmi_kirana_pack.pdf` | Sri Lakshmi Kirana | **88** | `APPROVED` | **Rs 14.9 lakh / 36m** |
| `ananya_textiles_pack.pdf` | Ananya Textiles | **68** | `CONDITIONAL` | **Rs 5.4 lakh / 24m** |
| `city_mobile_accessories_pack.pdf` | City Mobile Accessories | **64** | `CONDITIONAL` | **Rs 3.9 lakh / 24m** |
| `ravi_traders_pack.pdf` | Ravi Traders | **41** | `CONDITIONAL` | **Rs 80,000 / 18m** |
| `quickdeals_wholesale_pack.pdf` | QuickDeals Wholesale | **62** | **`HOLD`** | **None while held** (GST Rs 55L vs Bank Rs 31L, **44% mismatch**) |
| `kaveri_agro_pack.pdf` *(Live Sample)* | Kaveri Agro Foods | **92** | `APPROVED` | **Rs 13.0 lakh / 36m** |

> **Note:** A GST vs bank deposit mismatch above 25% triggers **HOLD for verification** — it is a reconciliation flag, **not proof of fraud**, and no loan recommendation is issued while held.

---

## Run Locally

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Run all 33 unit & end-to-end tests
python -m pytest -v

# Start locally (works with NO API key and NO Firestore credentials via fallback)
uvicorn app:app --reload --port 8080
```

## Deploy to Cloud Run (`asia-south1`)

```bash
gcloud run deploy easyloan-ai \
  --source . \
  --region asia-south1 \
  --project gemini-sprints26hyd-1316 \
  --no-invoker-iam-check \
  --update-env-vars GEMINI_MODEL=gemini-3.8-flash,FIRESTORE_ENABLED=true,GOOGLE_CLOUD_PROJECT=gemini-sprints26hyd-1316 \
  --quiet
```

Verify live health:
```bash
curl -sS https://easyloan-ai-136069590387.asia-south1.run.app/health
```


## Phase 6 — Motion, 10K Scale, Colorful Analytics & Production Finish

### 10,000-User Scale Generator (`scripts/seed_10k.py`)
```bash
# Dry run (validates exact counts & aggregate parity in ~55ms)
python scripts/seed_10k.py --dry-run

# Push precomputed aggregates/platform_10k + 50 sample users to Firestore (free-tier safe)
python scripts/seed_10k.py --firestore

# Full batched WriteBatch push (450 ops/batch, all 22,000+ documents)
python scripts/seed_10k.py --firestore --full
```

### Recommended Firestore Composite Indexes
| Collection | Fields | Purpose |
| --- | --- | --- |
| `applications` | `owner_uid ASC, submitted_at DESC` | Real signed-in owner dashboard isolation |
| `applications` | `queue_status ASC, submitted_at DESC` | Manager & Admin status-filtered queues |
| `applications` | `language ASC, queue_status ASC` | Regional language oversight & filtering |
| `decisions` | `application_id ASC, timestamp DESC` | Per-application immutable audit timeline |
| `users` | `role ASC, bank_name ASC` | Partner bank manager directory |
