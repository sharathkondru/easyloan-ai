# EasyLoan AI — Build Progress

## Phase 1 (v1) — Completed & Deployed ✅
- Pure-Python deterministic risk engine (`risk_engine.py`, weights 25/25/20/15/15 = 100).
- 5 synthetic demos (`demo_data.py`): Sri Lakshmi Kirana 88 (Rs 14.9 lakh/36m), Ananya Textiles 68, City Mobile Accessories 64, Ravi Traders 41 (Rs 80,000/18m), QuickDeals Wholesale 62 HELD (44% mismatch).
- Deployed v1 to Cloud Run `asia-south1`.

## Phase 3 (v3 — branch `phase3`) — In Progress
### P3-M1: Auth Layer & 4-Collection Firestore Store ✅
- Tagged live v2.0 (`v2.0`) and branched `phase3`.
- Enabled `firestore.googleapis.com` & `identitytoolkit.googleapis.com` and created Cloud Firestore Native `(default)` database in `asia-south1` on `gemini-sprints26hyd-1316`.
- Added `auth.py`: Firebase Auth ID token verification (when Firebase Web App env vars are set) + graceful PBKDF2-SHA256 Email sign-in/up & first-login role picker + instant 1-click "Demo as Owner" and "Demo as Bank Manager" sessions.
- Upgraded `store.py` to 4 Firestore collections (`users`, `applications`, `documents`, `decisions`) with strict per-user data isolation and automatic in-memory fallback.
- Verified with `pytest -v`: **30/30 passed** (`0.37s`); `risk_engine.py` and `demo_data.py` untouched.

### P3-M2: Downloadable Sample Document Packs & Verification Tests ✅
- Built `generate_samples.py` generating 6 realistic 3-page Indian MSME sample PDFs in `sample_docs/` (Bank Statement 6m + GSTR-3B Annual Summary + UPI Settlement Export), every page carrying `"SYNTHETIC SAMPLE - EasyLoan AI Demo"`:
  - `sri_lakshmi_kirana_pack.pdf` (88), `ananya_textiles_pack.pdf` (68), `city_mobile_accessories_pack.pdf` (64), `ravi_traders_pack.pdf` (41), `quickdeals_wholesale_pack.pdf` (62 HELD, 44% mismatch), `kaveri_agro_pack.pdf` (92).
- Updated `gemini_client.py` fallback to handle all 6 sample packs cleanly.
- Verified with `tests/test_sample_packs.py` + full suite: **32/32 passed** (`0.29s`).

### P3-M3: Indian Minimalist UI Redesign, End-to-End Flows & README ✅
- Upgraded `app.py` (v3.0.0) with Auth routes (`/api/auth/*`), Sample Download routes (`/api/samples/*`), owner-isolated `/api/applications`, and immutable `/api/decisions`.
- Redesigned UI (`static/index.html`, `static/styles.css`, `static/app.js`, `static/translations.js`): `Inter` + `Noto Sans` Indic family, Material Symbols, thin-line SVG illustrations (kirana, document scan, shield, bank), 3-beat hero ("1 problem. Many damages." -> "1 solution. 3 simple steps." -> "1 loan. Many solutions."), 1-click Demo Owner & Demo Manager, Owner Status Tracking, Manager Application Inspector & live Audit Log, skeleton/empty/error states, 13 Indian languages + Urdu RTL.
- Updated `Dockerfile` and `README.md` (architecture, auth/database design, sample verification table).
- Verified with `pytest -v`: **33/33 passed** (`0.40s`); `risk_engine.py` and `demo_data.py` untouched.

### P3-M4: Cloud Run Deploy & Live End-to-End Verification ✅
- Deployed `phase3` to Cloud Run `asia-south1` (`easyloan-ai-00004-75x`): https://easyloan-ai-136069590387.asia-south1.run.app
- Verified live `/health`: `version: 3.0.0`, `persistence.mode: firestore` (4 collections: `users`, `applications`, `documents`, `decisions`), `gemini_configured: true`, `gemini_model: gemini-3.8-flash`, `mode: live`.
- Verified live demo logins for both `business_owner` and `bank_manager`.
- Verified live PDF upload of `sri_lakshmi_kirana_pack.pdf` via `gemini-3.8-flash` -> exact score **88/100 (`APPROVED`, Rs 14.9 lakh / 36m)** with per-factor `source_page` citations.
- Verified live Owner submission (`app-5dfbefc9`, `PENDING_REVIEW`) -> Manager approval (`APPROVED`) writing immutable audit record (`dec-66b8008b2f`) to Firestore `decisions`.

## Phase 4 (Design System — branch `phase4`) — In Progress
### P4-M1 & M2: Minimals.cc Design System, Lucide Icons, Oreo Indian Avatars & All 5 Screens ✅
- Built `static/icons.js` (24px thin-line Lucide SVG icon kit + Kirana Hero, Login Brand, and Empty State SVG illustrations).
- Built `static/avatars.js` (Oreo-design-avatar style flat illustrated Indian SVG avatars for all demo owners, extra MSMEs, Business Owner role, and Bank Manager role — zero external images).
- Redesigned `static/styles.css`, `static/index.html`, `static/app.js`, and `static/translations.js`:
  - White `#FFFFFF` + warm grey `#F7F5F2` + near-black `#141414` + single `#C7302B` accent + soft green/amber/red status chips only; `18px` rounded cards, soft shadows, focus rings, AA contrast, Urdu RTL.
  - Complete screens: Landing (hero wash + Kirana SVG + 1-2-3 story + live stats + sample downloads), Split-Screen Login (role cards with SVG avatars + 1-click Demo buttons), Owner Sidebar Dashboard (Overview with 4 KPI cards/ring/sparkline, My Application with status timeline, Documents masked checklist, Sample Packs, Settings), Manager Sidebar Dashboard (Analytics with mini SVG charts + Risk Mix SVG Donut, Approval Queue with owner avatars + slide-over Application Detail Drawer + Decisions audit log + Settings), Topbar search, Avatar dropdown, Toasts, and Mobile Bottom Navigation.
- Verified **33/33 pytest passed** with **zero backend diffs** (`risk_engine.py`, `demo_data.py`, `app.py`, `store.py`, `auth.py`, `documents.py`, `gemini_client.py` untouched).

### P4-M3: Mobile Responsive Polish, Live Cloud Run Deploy & 14-Screen Verification ✅
- Tightened `@media (max-width: 640px)` rules (`overflow-x: hidden`, `min-width: 0`, full-width mobile CTAs, bottom nav flex truncation, full-viewport drawer) after visual screenshot review.
- Deployed `phase4` to Cloud Run `asia-south1`: https://easyloan-ai-136069590387.asia-south1.run.app
- Verified live `/health` (`persistence: firestore`, `gemini_configured: true`, `mode: live`), both demo logins, live sample PDF extraction (`sri_lakshmi_kirana_pack.pdf` -> exact **88 / Rs 14.9 lakh / 36m**), and captured desktop + mobile screenshots across all 7 views.

## Phase 5 (Super Admin, Role Signup & Minimals.cc Addendum — branch `phase5`) — In Progress
### P5-M1: 3-Role Auth, Seeded Verification Accounts & Super Admin Oversight APIs ✅
- Upgraded `auth.py`: added `super_admin` role (login-only, no public signup), Owner signup fields (full name, mobile OTP-ready, email, password, business name/type, masked GSTIN/Udyam last-4 only, city/state, preferred language, consent), Manager signup fields (bank, branch, city, employee ID, loan_officer/branch_manager, mobile), email/mobile login, forgot-password endpoint, and idempotent seeding of 3 SYNTHETIC verification accounts (`owner@demo.easyloan.ai`, `manager@demo.easyloan.ai`, `admin@demo.easyloan.ai` / `demo1234`) + 3 synthetic regional bank managers.
- Upgraded `store.py` & `app.py`: added `/api/admin/{overview,owners,managers,applications,applications/{id},export.csv}` with strict 403 role isolation, read-only admin enforcement (cannot alter scores or approve/reject), and automatic `ADMIN_VIEWED` audit logging on every admin inspection.
- Verified with `tests/test_phase5_admin_auth.py` + full suite: **38/38 passed** (`0.83s`); `risk_engine.py` and `demo_data.py` untouched.

### P5-M2: Minimals.cc Addendum Positions, Role Signup Forms & Super Admin Dashboard ✅
- Upgraded Login/Signup split screen (`static/app.js`, `static/styles.css`): 3 role cards (Owner / Manager / Super Admin with Oreo Indian SVG avatars), SYNTHETIC DEMO ACCOUNTS 1-click fill box (`owner@demo.easyloan.ai`, `manager@demo.easyloan.ai`, `admin@demo.easyloan.ai` / `demo1234`), full Owner & Manager signup fields with inline validation errors, Forgot Password, Super Admin login-only enforcement.
- Built Super Admin Dashboard (`#admin`): grouped Minimals.cc sidebar (`OVERVIEW` / `MANAGEMENT` + held count badge), `⌘K` search + notifications dot + avatar menu topbar, Row 1 dark welcome banner (8 cols) + live insight card (4 cols), Row 2 6 KPI sparkline cards, Row 3 4-col Status Donut + 8-col Stacked Monthly Bars (`6 Months` / `YTD`), Row 4 side-by-side dashed-divider tables (Loan Requesting People & Banks/Managers) with search/filters/pagination, CSV export, and Read-Only Oversight Application Drawer with automatic `ADMIN_VIEWED` audit logging.
- Upgraded Owner & Manager dashboards to the same Minimals.cc addendum positions (Row 1 welcome banner + insight card, grouped sidebars, dashed tables with pagination, `⌘K` topbar).

### P5-M3: Cloud Run Deploy, Live Verification & Screenshots ✅
- Deployed `phase5` to Cloud Run `asia-south1` (`easyloan-ai-00007-tqd`): https://easyloan-ai-136069590387.asia-south1.run.app
- Verified live `/health` (`persistence: firestore`, `gemini_configured: true`, `mode: live`, `gemini-3.8-flash`), all 3 seeded accounts (`owner@demo.easyloan.ai` with masked GSTIN `XXXXXXXXXXXK1Z4`, `manager@demo.easyloan.ai`, `admin@demo.easyloan.ai`), strict 403 role isolation, `ADMIN_VIEWED` audit logging (`aud-ebb105fc55`), and live sample PDF upload (`sri_lakshmi_kirana_pack.pdf` -> exact **88 / Rs 14.9 lakh / 36m**).
- Captured desktop & mobile screenshots of Login (with Demo Accounts box), Owner Dashboard, Manager Analytics, Super Admin Analytics, and Super Admin Side-by-Side Tables.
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


## Phase 6 — Motion, Scale (10K Users / 12K Apps), Production Finish (branch `phase6`)

### Milestone P6-M1 — 10K Scale Engine, Cursor Pagination, Global Search & Security (Completed)
- `scale_dataset.py` + `scripts/seed_10k.py`: Deterministic 10,000-user (`8,500` owners, `1,400` managers across `25` Indian partner banks, `100` audit staff) & `12,000`-application dataset across 13 Indian languages with O(1) precomputed aggregates (`--dry-run` verified in `53.8ms`).
- `store.py`: Merged live Firestore/in-memory records with precomputed 10K aggregates (`<50ms` KPI load), server-side cursor pagination (`25/page`) with search/status/language/bank filters, deterministic detail views for `sc-app-*` records, and role-isolated global search (`⌘K`).
- `app.py`: Added security headers middleware (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), sliding-window rate limiter on `/api/auth/*` and `/api/extract`, structured upload type/size validation (`error_code`), `/api/search`, `/api/notifications`, `/manifest.json`, `/favicon.svg`.
- `Dockerfile`: Included `scale_dataset.py` and `scripts/`.
- `tests/test_phase6_scale_prod.py`: Added 6 tests verifying 10K/12K exact counts, aggregate parity vs raw sums, `<2s` KPI latency, cursor pagination, Cmd-K search, security headers, upload validation, and rate limiting (**44/44 passing**; all 5 demo scores unchanged: `88 / 68 / 64 / 41 / 62-HELD`).


### Milestone P6-M2 — Motion, Animated Icons, 21st.dev, Colorful Minimals.cc Analytics & Production Finish (Completed)
- Added Motion (`motion.dev` CDN), View Transitions API, `prefers-reduced-motion` support, 60fps `transform`/`opacity` animations, sliding sidebar active pill, count-up KPI tickers, staggered card entrances, 280ms slide-over drawer, and modal scale transitions.
- Upgraded `static/icons.js` with animated SVG icons (ringing bell, shield tick draw, bouncing upload arrow, sweeping gauge needle, spinning language icon).
- Added `static/phase6_ui.js` with 21st.dev landing components (animated gradient-border Hero CTA, dual infinite marquee of 25 banks & 13 languages, Bento grid with spotlight hover cards, glowing score ring, Oreo-avatar testimonials) and **Colorful Minimals.cc Analytics** (Mint/Lavender/Amber/Coral pastel KPI cards with trend arrows & sparklines, 4-slice Donut, grouped vertical monthly bars, horizontal state comparison bars, 5-axis Risk Factor Radar chart, activity feed, decision timeline).
- Added Production Finish: `⌘K` Command Palette (`GET /api/search`), Notification Centre (`GET /api/notifications`), Print-ready Credit Memo PDF (`@media print`), 404 route, live health/status footer, SEO/OG meta tags, `static/favicon.svg`, `static/manifest.json`, and 13-language upload error messages.
- Documented Firestore composite indexes and `scripts/seed_10k.py` in `README.md`.


### Milestone P6-M3 — Live Cloud Run Deploy, 10K Latency Check & Visual Verification (Completed)
- Deployed branch `phase6` to Cloud Run `asia-south1`: revision **`easyloan-ai-00008-txv`** (`https://easyloan-ai-136069590387.asia-south1.run.app`).
- Live `/health`: `200`, `mode: live`, `gemini_configured: true`, `persistence: firestore`, `scale: {users_indexed: 10000, applications_indexed: 12000, partner_banks: 25}`.
- Security headers verified: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`.
- All 3 seeded logins (`owner@demo.easyloan.ai`, `manager@demo.easyloan.ai`, `admin@demo.easyloan.ai` / `demo1234`): `200`.
- Live `/api/admin/overview?period=ytd` (10K users / 12K apps): **`509.3ms`** (`<2s` target).
- Live `/api/admin/applications?limit=25`: **`total=12013`**, cursor pagination verified (`next_cursor=25`).
- Live `/api/extract` with `sri_lakshmi_kirana_pack.pdf`: **`extraction_mode: live`**, score **`88`**, `APPROVED`, **`Rs 14.9 lakh / 36 months`**.
- Captured & visually verified all 6 live screens (Landing, Login, Owner, Manager, Super Admin colorful analytics, Mobile). Polished Donut legend spacing in `static/styles.css` and `static/phase6_ui.js`.


## Phase 7 — Owner + Manager Analytics at Super Admin Standard (branch `phase7`)

### Milestone P7-M1 — Backend Analytics & Filtered 12K Manager Queue APIs (Completed)
- Added `store.build_owner_analytics()` (5-factor donut, 6-month inflow vs outflow, sector peer benchmarks, 5-axis radar mine vs peer, EMI affordability gauge, next-best-action recommendation, activity feed, 5-step journey timeline).
- Added `store.get_manager_analytics_v7(period="6m"|"ytd")` (pending/approved/held/avg decision time KPIs, status donut, received vs approved grouped bars, approval rate by business type, 5-axis portfolio risk radar, priority application today, feed & decision timeline).
- Added `store.query_manager_queue()` with server-side cursor pagination (`25/page`) and filters (`q`, `status`, `lang`, `score_band`, `mismatch_only`) across live + 12,000 scale applications.
- Added FastAPI endpoints `GET /api/owner/analytics`, `GET /api/manager/analytics`, `GET /api/manager/queue` with strict role isolation (`403` for owners on manager endpoints).
- Added `tests/test_phase7_analytics.py` (**50/50 passing**; all 5 demo scores unchanged: `88 / 68 / 64 / 41 / 62-HELD`).


### Milestone P7-M2 — Owner + Manager Super Admin-Standard UI, EMI Gauge & What-If Slider (Completed)
- Created `static/phase7_ui.js` (loaded in `static/index.html`) with dual-series grouped monthly bars (rounded caps, legend dot+label+value), dual horizontal peer comparison bars, business-type approval bars, dual 5-axis SVG Radar/Spider chart, EMI Affordability Gauge, and deterministic What-If Loan Slider (`14% p.a.` reducing balance, zero LLM).
- Upgraded Owner Overview (`static/app.js`) to the exact 5-row Super Admin design language: dark welcome banner + next-best-action insight card, 4 pastel KPI cards (Mint/Lavender/Amber/Coral), 5-factor contribution Donut (center = total score), 6-month inflow vs outflow grouped bars, factor vs sector peer horizontal bars + dual 5-axis radar, EMI Gauge + What-If Slider, activity feed (citations), 5-step journey timeline, animated checklist progress ticks, 13-language memo panel with Urdu RTL & print PDF.
- Upgraded Manager Analytics (`static/app.js`) to the exact 5-row Super Admin design language + server-side filtered 12K Approval Queue (`status`, `language`, `score_band`, `mismatch_only`, `25/page` cursor pagination, existing drawer unchanged).
- Verified `node --check static/phase7_ui.js static/app.js` passed (`JS_SYNTAX_OK`).


### Milestone P7-M3 — Live Cloud Run Deploy, Verification & Full Visual Check (Completed)
- Deployed branch `phase7` to Cloud Run `asia-south1`: revision **`easyloan-ai-00012-bdt`** (`https://easyloan-ai-136069590387.asia-south1.run.app`).
- Fixed staggered card / radar entrance opacity keyframes (`static/styles.css`) and `requestAnimationFrame` sidebar active pill sync (`static/phase6_ui.js`) caught during visual screenshot review.
- Live verification passed:
  - `/health`: `status: ok`, `mode: live`, `gemini_configured: true`, `firebase_configured: true`, `persistence: firestore`.
  - All 3 seeded logins (`owner`, `manager`, `admin`): `200`.
  - `/api/owner/analytics`: `Sri Lakshmi Kirana`, score `88`, `Rs 14.9 lakh`, `donut_sum: 88.0`.
  - `/api/manager/analytics?period=ytd`: **`193.2ms`**, `12,014` apps, `2,613` pending, `422` approved this month, `1,003` held, priority `QuickDeals Wholesale HOLD`.
  - `/api/manager/queue?mismatch_only=true`: `total: 1003`, `count: 25`, `page: 1`.
  - Live `/api/extract` (`sri_lakshmi_kirana_pack.pdf`): **`mode: live`**, score **`88`**, `APPROVED`, **`Rs 14.9 lakh / 36 months`**.
- Re-captured & verified all 4 crisp live screenshots (`01_owner_analytics_full.png`, `02_manager_analytics_full.png`, `03_mobile_owner.png`, `04_mobile_manager.png`).
- **51/51 tests passing**; scoring weights and all 5 hero demo scores unchanged.


## Phase 8 — Public Product Polish (branch `phase8`)
- Adapted `fxemoji:moneybag` SVG logo into header, sidebar, login panel, `static/favicon.svg`, PWA icon, and splash loading screen (zero React/shadcn).
- Replaced heavy black banners with warm deep maroon-ink `#2B1B20` + radial glow + dot-grid texture; added dot-grid/diagonal/blob patterns to Mint/Lavender/Amber/Coral pastel KPI cards.
- Replaced cartoon avatars with realistic portrait photos (`randomuser.me`) inside colourful role-coded rings (Mint Applicants, Lavender Bank Managers, Amber Admin) with graceful initials fallback.
- Added consumer-first Homepage (`static/phase8_home.js`): problem → moneylender trap → family pressure story, 1-2-3 steps, outcomes number tickers, trust section, photo testimonials, sample downloads, and simple-language FAQ accordion — **zero tech jargon** (`Python`/`Gemini`/`LLM`/`Firestore`/`API`) on public screens.
- Redesigned Login page: rich maroon-ink left panel with floating pastel cards + realistic avatar cluster; right half strict order (1. Sign in form, 2. Continue with Google using real multicolour Google G logo, 3. `"Just exploring?"` segregated soft-grey Demo box + collapsed `"Demo accounts"` toggle).
- Renamed roles across all 13 Indian languages: `Business Applicant`, `Bank Manager`, `Admin` (internal keys untouched).
- Added mounted shell navigation (`swapShellContentOnly` — zero white flash, scroll preserved per route, nav hover prefetch), replaced raw JSON box with readable labelled rows + `source_page` chips, and expanded animated SVG icons (`prefers-reduced-motion` respected).
- Added `tests/test_phase8_polish.py` (**56/56 passing**; all 5 demo scores unchanged: `88 / 68 / 64 / 41 / 62-HELD`).
- Deployed branch `phase8` to Cloud Run `asia-south1`: revision **`easyloan-ai-00013-j2c`** (`https://easyloan-ai-136069590387.asia-south1.run.app`).
- Live checks: `/health` (`status: ok`, `mode: live`, `gemini_configured: true`, `firebase_configured: true`, `persistence: firestore`), all 3 seeded logins (`200`), live PDF `sri_lakshmi_kirana_pack.pdf` exact score **`88`** (`APPROVED`, `Rs 14.9 lakh / 36 months`).
- Captured & visually verified all 7 live desktop + mobile screenshots (`01_homepage`, `02_login`, `03_applicant_analytics`, `04_manager_analytics`, `05_admin_analytics`, `06_mobile_homepage`, `07_mobile_login`).


## Phase 9 — Smoothness & Spacing Fixes (branch `phase9`)
- Counters animate **once per session** per metric with monotonic ease-out cubic (`_seenCounters`, zero overshoot); tab return displays exact final values instantly.
- Major route changes always scroll to top (`isMajorRoute`); same-dashboard sub-tab switches preserve scroll.
- Login card compressed to fit **100vh**, symmetric divider lines flanking `"or"` / `"Just exploring?"`, persistent `<label>` above inputs, equal-weight `Create account` / `Forgot password` links, equal demo row heights.
- Global custom dropdowns/selects: inline SVG chevron `14px` from edge, `12px`/`36px` padding, content-fit min/max width, soft red focus ring; segmented period pill inner radius matches outer.
- Homepage 6 stats balanced in a **3×2 grid** (no half-empty row), equal borders on story cards until hover, clean marquee edge fade.
- Decisions table: fixed column widths, no-wrap `"28 Dec 2026, 2:23 PM"` timestamps (`fmtDecisionTime`), capped 2-line reason column (`.reason-cap`).
- Single-line KPI numbers (`white-space: nowrap`, responsive `clamp`), widened search box (`Search name, city, status...`), warm `#F9F6F2` table row hover tint, consistent `XXXX1234` masked IDs (`fmtMasked`).
- Added `tests/test_phase9_polish.py` (**60/60 passing**; all 5 demo scores unchanged).


## Phase 10 — Identity Consistency, Click Integrity & Alignment (branch `phase10`)
- **Single Identity Source of Truth:** Added `window.ELIdentities` + `ELIdentityByFilename` (`static/avatars.js`), `owner_name` in `/api/owner/analytics` (`store.py`, `app.py`), and `resolveActiveApplicantIdentity()` (`static/app.js`). Greeting (`Namaste, ...`), sidebar workspace, avatar, banner chip, and application now switch **atomically** — Ravi Traders always shows **`Ravi Kumar`** (score `41`), never `Vikramaditya Sharma`!
- **Instant Reflection:** Added `ownerScoreCache` / `ownerAnalyticsCache` with `prefetchAllDemos()` and optimistic switching on demo card click / Sample Pack upload (`<50ms`), keeping extraction progress solely inside the upload stepper.
- **Click Integrity & Jerk Elimination:** Debounced nav clicks (`150ms`), toast deduplication (`1200ms`), `inFlight` + `data-busy` button locking with `Idempotency-Key` on submit/decision POSTs, `.no-replay` class on revisited views, fixed `min-height` reservations, and global `scrollbar-gutter: stable`.
- **Login Floating Cards Alignment:** Removed ragged horizontal `translateX` offsets; locked all 3 pastel cards into a strict single-column grid (`max-width: 440px`, fixed `40px` icon column, aligned left & right edges with heading, avatar cluster, 1-2-3 steps, and SIDBI source box).
- Added `tests/test_phase10_integrity.py` (**64/64 passing**; all 5 demo scores unchanged).
- Deployed branch `phase10` (`384ca2d`) to Cloud Run `asia-south1`: revision **`easyloan-ai-00015-8t6`** (`https://easyloan-ai-136069590387.asia-south1.run.app`).
- Live verification passed: `/health` (`status: ok`, `mode: live`, `gemini_configured: true`, `firebase_configured: true`, `persistence: firestore`), all 3 seeded logins (`200`), all 5 canonical demo identities verified live (`sri-lakshmi-kirana` → `Lakshmi Narayana Rao`/88, `ananya-textiles` → `Ananya Reddy`/68, `city-mobile-accessories` → `Imran Shaik`/64, `ravi-traders` → `Ravi Kumar`/41, `quickdeals-wholesale` → `Srinivas Prasad`/62 HELD), and live PDF extraction `sri_lakshmi_kirana_pack.pdf` → exact **88** (`APPROVED`, `Rs 14.9 lakh / 36m`).
- Captured & visually verified all 5 live screenshots (`01_login_1440.png`, `02_login_1920.png`, `03_login_mobile.png`, `04_applicant_kirana.png`, `05_applicant_ravi.png`): aligned single-column login pastel cards, crisp portrait photos, atomic greeting/sidebar/avatar/score switching for both Sri Lakshmi Kirana (`Lakshmi Narayana Rao`, `88`) and Ravi Traders (`Ravi Kumar`, `41`).


## Phase 11 — Zero-Jerk Addendum (branch `phase11`)
- **Business-Switch Race Eliminated:** Added monotonic `switchSeq` + `AbortController` + atomic `commitBusinessState()` across `selectDemo`, `runSample`, `extractFiles`, and `loadMemo` (`static/app.js`). Guarded `ownerAnalytics` matching `currentResult.business_name`, cleared `selectedFiles` and stale `memo` on switch. Verified live across 3 rounds × 5 businesses (40 sampled frames): **`0` mixed-identity frames**.
- **Instant Counters (Zero Lag):** Disabled count-up animations inside dashboards (`static/phase6_ui.js`, `static/app.js`) and removed `countup` class from the SVG ring text. Verified live: **`0` counter-lag frames** (KPI, ring, and donut always match on frame 0).
- **Real Routed Manager/Admin Views:** Removed embedded duplicate `renderManagerQueue()` from `renderManagerAnalytics()` and removed `scrollIntoView` from `boot()`. Sidebar clicks route cleanly via `history.replaceState` (`#manager/queue`, `#admin/applications`, etc.) at **`scrollY = 0`**.
- **Fixed Sidebar + Sticky Topbar:** Changed `html, body { overflow-x: clip; }` and switched desktop (`>=961px`) `.sidebar` to `position: fixed; height: 100vh;` with `.main-col { margin-inline-start: var(--sidebar-w); }` and `.topbar { position: sticky; top: 0; }`. Verified live at `scrollY = 720`: **`sidebarTop = 0`**, **`topbarTop = 0`**.
- **Identical Content-Top Y & CLS 0.00:** Unified `.page-head` (`min-height: 54px; margin: 0 0 20px`) across every Owner, Manager, and Admin tab, and changed `.shell-content-swap` to opacity-only cross-fade. Verified live: **`topY = 93px`** on every tab (`0px` jump), **`CLS = 0.00`**.
- **Toast Expiry & Audit Dedupe:** Added `clearToasts()` on every route/tab switch (max 1 toast, `2.8s` expiry, `expectedSeq` guard), server-side `Idempotency-Key` caching (`app.py`), 60s `record_admin_view()` dedupe, and minute-level `list_decisions()` dedupe (`store.py`). Also fixed portrait avatar initials hiding on `onload` (`static/avatars.js`).
- **Tests & Live Deploy:** Added `tests/test_phase11_no_jerk.py` (**71/71 passing**; all 5 demo scores unchanged). Deployed Cloud Run `asia-south1` revision **`easyloan-ai-00016-wkl`** (`https://easyloan-ai-136069590387.asia-south1.run.app`). Admin KPI totals verified stable across visits (`['12,014', '10,009', 'Rs 805.9 Cr', '1,003']`).
- **Phase 11.1 (Log-Driven Request Storm Fix):** Diagnosed from Cloud Run logs that `selectDemo()` was triggering a 10-request `prefetchAllDemos()` storm and refetching `/api/score` + `/api/owner/analytics` + `/api/memo` on every click even when cached, while `switchSubTab()` / hover refetched loaded tabs and rebuilt full `#appRoot`. Made demo & tab switching strictly cache-first, added `ownerMemoCache` (`${id}::${lang}`), `memoInFlightKey` no-op guard for active card clicks during the ~23s live Gemini memo call, in-place `.memo-box` DOM update, and mounted-shell renders (`renderMountedOrFull`). **72/72 tests passing**.
- **Phase 11.3 (Parallel Sample Analytics + Admin Running Numbers):** Fired `/api/score` + `/api/owner/analytics` in parallel with PDF download/extraction inside `runSample()` so analytics appear in ~150ms (instant from cache) instead of waiting for extraction; restored the `560ms` monotonic ease-out running number count-up animation **only on `#admin/analytics`** (`isAdminAnalytics`), keeping Owner/Manager numbers instant-snap with zero card or layout changes. Fixed blocking `extract_financials()` call inside `async def api_extract` (`app.py`) by offloading to `asyncio.to_thread(...)` so `/api/score`, `/api/owner/analytics`, and `/api/samples/*.pdf` stay non-blocking (~5–80ms instead of stalling 6.8s behind `/api/extract`).
- **Phase 11.5 (Liquid Money-Bag Extraction Overlay, In-Place Dropdowns & All-Role Animated KPIs):**
  - Added `ELMoneyBagLiquidSVG` (`static/icons.js`) + frosted `.extract-overlay` (`static/styles.css`) filling a white money-bag logo from bottom to top with animated golden-red waves + live percentage + 3-step indicator while uploading/scoring via **Extract & Score**.
  - Fixed top-right avatar & notification dropdowns (`#avatarDropdown`, `#notifDropdown`) to toggle `.hidden` **in-place** (zero full-page re-render or sidebar/card flicker) and close smoothly on any outside click or `Escape`.
  - Enabled smooth `520ms` monotonic ease-out running number count-up (with `rAF` cancellation so switches never fight) across **all 3 roles** — including Admin **`Portfolio Value` (`Rs 805.9 Cr`)**, Manager **`Avg Decision Time` (`X.X hrs`)**, and Business Applicant **`Credit Score`**, **`Safe Loan Amount`**, **`Monthly Surplus`**, and **`Doc Readiness %`**.
- **Phase 11.6 (Sleek Date-Range Filter Across Data Views):** Added deterministic `submitted_date` (`YYYY-MM-DD`, zero RNG shift) across all 12,000 synthetic applications (`scale_dataset.py`) and live rows (`store.py`); wired `date_from` / `date_to` filtering to `/api/admin/applications`, `/api/manager/queue`, and `/api/decisions` (`app.py`, `store.py`); built a clean minimalist `dateFilterBarHTML` component with quick presets (`All` · `Today` · `7d` · `30d` · `90d` · `YTD`), custom `From → To` calendar pill, clear button, and formatted `Date` table column (`static/app.js`, `static/styles.css`).
- **Phase 11.7 (1,00,000 / 1 Lakh Applications Scale Upgrade):** Scaled `SCALE_APPLICATION_COUNT` from `12,000` to **`100,000`** (`scale_dataset.py`) and precomputed `approval_by_type` inside `aggregates` so Manager & Admin analytics stay **O(1)** (`<5ms`). Built all 1 lakh records in **`424.9ms`**, total RSS **`99.5 MB`**, portfolio value **`Rs 6724.4 Cr`**, held **`8,322`**. Updated UI labels (`12K` → `1L` / `1,00,000+`). **77/77 tests passing**.
- **Phase 11.8 (Smooth Sliding Date Pill & Auto-Filter, No Apply Button):** Added a sliding maroon-ink `.date-preset-thumb` (`280ms cubic-bezier(0.22, 1, 0.36, 1)`) inside `.date-presets`, removed `#adminAppsFilterBtn` & `#mqApplyBtn` buttons completely, and switched Admin Apps, Manager Queue, and Decisions to instant in-place filtering (`swapResultsPane` with `.is-loading` → `.table-rows-in` cross-fade + `260ms` debounced search) so the toolbar and sliding pill never tear down or lose focus.
- **Phase 11.9 (Subtle `?` Card Hint Buttons & Explanation Pop-Up):** Added `static/hints.js` + CSS modal (`#cardHintModal`) attaching a subtle circular `?` button to every KPI & analytics card across Business Applicant, Bank Manager, and Admin views. Clicking opens a clean modal showing what the card tracks, values evaluated, and calculation formula — zero changes to card layouts, colors, or scoring.
- **Phase 11.10 (Gold Coins Burst, Sidebar Role Badge & KPI Top-Right Alignment):** Added 14-coin animated `₹` gold burst (`coins-burst`) + celebratory badge firing right after the money-bag liquid fill hits 100%; added a small circular role-badge SVG (`store`/`landmark`/`shield-check`, mint/lavender/amber) in the top-right corner of `.sidebar-profile`; and aligned `.pastel-top-right` (trend badge + `?` hint button) crisply into the upper-right corner of every pastel KPI card.
- **Phase 11.11 (Full-Screen 3D Metallic Gold Coin Blast):** Upgraded the celebration to a full-viewport `perspective: 900px` blast of **48 true 3D metallic `₹` coins** (`preserve-3d` front/back/edge faces, dual-wave radial explosion, `rotateY`/`rotateX`/`rotateZ` 3D spin, gravity shower across the entire screen for `1.95s`, click-to-dismiss).
- **Phase 11.12 (Fix Inspect Double-Fetch, Stale-Token 401 & Sliding Drawer Tabs):** Cloud Run logs showed every `Inspect` click fired **2 identical requests 80ms apart** (button bubbling into `<tr data-admin-inspect>`) plus **`401 Unauthorized`** after rolling deploys wiped in-memory tokens. Split `data-admin-inspect-btn` with `stopPropagation()` + `inFlight.drawerId` lock, added transparent one-time demo re-auth on `401` inside `openDrawer()`, and replaced the drawer's static segmented bar with a smooth sliding `.drawer-tab-thumb` pill updating `#drawerTabBody` in-place with `.table-rows-in` cross-fade and `drawerMemoCache`.
- **Phase 11.13 (Executive A4 PDF Credit Assessment Report & Live Preview Modal):** Added `static/pdf_report.js` (`window.ELPdfReport`) generating a rich, colourful, print-exact A4 (`210mm × 297mm`) Credit Assessment Report — **Apple-style Pure-Vector Bento Grid**: zero `filter: drop-shadow()`, zero blurred `box-shadow`, zero pseudo-element alpha overlays (eliminating PDF raster halos/blades in Preview, Acrobat, & Chrome). Includes alabaster `#F5F5F7` canvas, crisp vector hairline borders (`#E4E4EA`), minimalist brand bar, obsidian score card with double-ring vector Activity SVG, cobalt/crimson loan tile, dual pastel mini-tiles, 5-pillar donut + evidence bars, symmetrical **2×4 Document Wallet** (graceful `Not uploaded` labels instead of blank `— ·`), 3-step horizontal Next Steps / Key Strengths cards, populated Financial Snapshot (`Pending check` + `Missing Docs` count), canonical owner-name fallback (`business_name` lookup for submitted apps), semantic audit dots, and bottom-anchored signature footer. Verified by inspecting real exported PDFs (`vec_quickdeals_hold.pdf` & `vec_sri_lakshmi.pdf`, both **`page_count=1`**, `overflow: False`).
- **Phase 11.16 (Fix Admin All Applications Filter Jerk & Flicker):** Removed the vertical `translateY(5px)` bounce (`@keyframes tableRowsIn`) and forced synchronous reflow (`void pane.offsetWidth`), kept `<thead>` mounted with in-place `<tbody>` + `.table-footer` swaps (`swapResultsPane`), added `table-layout: fixed` column widths + `min-height: 440px` so row/column widths never jump, and added monotonic `_filterSeq` + `AbortController` guards to `loadAdminApplications`, `loadManagerQueue`, and `loadDecisions` so rapid filter clicks never flicker or overwrite with stale results.
- **Phase 11.17 (Banks & Managers Live Search, No Filter Button):** Removed `#adminMgrsFilterBtn` from `renderAdminManagers()` and wired debounced (`220ms`) live `oninput` search using `swapResultsPane('adminMgrsResults', ...)`, fixed column widths, and `_filterSeq.adminMgrs` + `AbortController` so typing filters smoothly on the fly without losing focus or jerking the table.
- **Phase 11.18 (Animate All Left-Sidebar Icons):** Added semantic SVG sub-elements & `AUTO_ANIM` classes for every missing sidebar icon (`layout-dashboard`, `file-text`, `landmark`, `folder-open`, `globe`) and unified calm continuous + snappy hover animations across all 11 sidebar icons (`bar-chart-3`, `clipboard-check`, `shield-check`, `users`, `settings`, `log-out`, plus the 5 new ones) — respecting `prefers-reduced-motion`. Nothing else modified.
- **Phase 11.19 (Universal Smooth Sliding Pill Across All Tabs & EMI Gauge):** Added global `.seg-thumb` (`300ms cubic-bezier(0.22, 1, 0.36, 1)`) sliding indicator inside every `.segmented` tab bar (What-If `18m`/`24m`/`36m`, Admin `6m`/`YTD`, Manager `6m`/`YTD`, Memo `Owner`/`Officer`, Memo quick languages). Converted `updateWhatIfUI()` to sweep `#emiGaugeArc` in-place (`380ms cubic-bezier`) with gentle value cross-fade instead of rebuilding the SVG, and switched Memo tab/language switches to smooth in-place `.memo-box` fades.
- **Phase 11.20 (Fix Business Applicant "My Application" Flicker):** Replaced full-page `render()` inside `loadOwnerApps()` with mounted-shell `renderMountedOrFull()`, added `state.ownerAppsLoaded` caching (stops refetching/flickering every visit when empty), and rendered a matching skeleton card while loading instead of flashing the empty state box.
- **Phase 11.21 (Business Applicants Live Search, No Filter Button):** Exact replica of Banks & Managers — removed `#adminOwnersFilterBtn`, wired debounced (`220ms`) live `oninput` search using `swapResultsPane('adminOwnersResults', ...)`, fixed column widths, `_filterSeq.adminOwners` + `AbortController`, and broadened `store.query_admin_owners` search to also match `business_type`, `state`, and `preferred_language`.
- **Phase 11.22 (Landing Page Engagement Upgrade — ElevenLabs + Apple Bento):** Added zero-sign-up **Interactive Preview Playground** (`3` real shops × `5` languages incl. Urdu RTL with sliding `.segmented` pills & live SVG score ring sweep), updated live Outcomes counters (`1,00,000` processed / `66,000` eligible), replaced flat Trust row with **Apple-style Asymmetric Bento Showcase** (13-language dark card, masked-ID preview card, mini EMI gauge card, human-signed Bank Manager card), and added bold maroon-ink closing CTA band — **zero tech jargon** verified by `test_phase8_polish.py`.
- **Phase 11.23 (Lock Interactive Playground Height — Zero Expansion/Compression):** Locked `.pg-note-box` (`height: 158px`), `.pg-obsidian` (`min-height: 332px`), and `.pg-note-card` (`min-height: 332px`) so switching across all 3 shops × 5 languages causes **0px height shift**, and brightened `#pgGap` contrast on dark obsidian card (`#30D158` / `#FF6B6B`).
- **Phase 11.24 (13-Language Audit & Core Regional Fixes):** Audited all 13 Indian languages (`en, hi, te, ta, kn, ml, mr, bn, gu, pa, or, as, ur`): fixed Gujarati mixed-script typo (`એડમિન ડેમો`), expanded core sidebar/hero/button/login/KPI translations from `13%–30%` up to `38%–47%` across all 12 Indic languages (every single nav item across all 3 roles translated!), added the 9 missing languages to `gemini_client.py` low-score fallback (all `13 × 3` statuses verified non-English), and synced `html.lang`, `html.dir` (Urdu RTL), and `#globalLangSelect` on Memo quick-language tab clicks.
- **Phase 11.25 (QA Report Release-Blocker Fixes):** Fixed **Inspect drawer 404** for all 100K synthetic Manager Queue rows (`GET /api/applications/{app_id}` now falls back to `get_scale_application_detail`); fixed **Admin → Sample Pack `Upload & Test`** triple-identity leak by switching demo session to `business_owner`; fixed **My Application identity leak** by pinning active shop summary (`Ravi Traders` / `Ravi Kumar`) at top and separating other demo submissions; fixed **Memo language race & blank wait** (`memoReqSeq` + strict `reqLang === state.lang` + instant local summary while Gemini refines); fixed **Notifications panel closing** (outside click scoped to popover/bell + explicit `×` button + `Escape`); fixed **Admin `25 vs 26` partner banks** and **donut total mismatch** (added `Rejected` slice so donut sums exactly to `total_applications`); stripped **`password_hint`/`seeded_demo_accounts`** from public `/health`; cleaned raw enum chips (`ADMIN_VIEWED` → `Admin Viewed`, underscores stripped); and wired `Preview UI` on `#admin/languages` to re-render with toast.
- **Phase 11.44 (Deep QA Run 5 Full Remediation — All 5 P0 + All 13 P1 Release Blockers):**
  - **P0-1 (`Check Eligibility` silent demo login):** Header `btn_try_now` and Playground `#pgOpenDemoBtn` now route to `#login` (`data-nav="login"`) instead of silently logging in as demo.
  - **P0-2 (13-Language UI & Rich Fast Multilingual Memo):** Expanded `static/translations.js` across homepage, dashboard bodies, Admin Languages, and Help & FAQ; added persistent document-level delegated `change` listener + forced select sync in `static/app.js`; stopped login from overwriting chosen `easyloan_lang`; upgraded `gemini_client.py` with Indian rupee grouping, rich 3-paragraph explanations across all 13 languages, 6s live timeout, `thinking_budget=0`, native script validation, and thread-safe `_MEMO_CACHE`.
  - **P0-3 (Minimal Public `/health`):** Restricted `GET /health` strictly to `{"status": "ok"}`; full diagnostics remain behind Admin-only `GET /api/admin/health`.
  - **P0-4 (Personal Row Privacy):** Excluded personal Google/consumer accounts without a business from Admin Applicants & search; masked both name (`S••• K•••`) and email (`k•••@gmail.com`) for personal accounts with a business.
  - **P0-5 (Bank Manager Verification Gate):** Public `/api/auth/signup/manager` now sets `verification_status: "PENDING_VERIFICATION"` (optional `MANAGER_INVITE_CODE` for instant verification), blocks loan decisions with `403` until verified, and shows a calm amber pending-verification banner in the UI.
  - **P1-1..P1-13:** Added `GET /api/public/stats` for exact totals parity across Homepage/Manager/Admin (`_compute_merged_portfolio_totals`); seeded all 5 canonical demo owners (`Ravi Kumar / Ravi Traders` now searchable in Admin Applicants); deduplicated live feeds, owners, managers, and same-day `ADMIN_VIEWED` spam; added `syncShellBadges()` (eliminating `0 held` flash) & `sessionSeq` guards; added stable `data-counter-id` & `noReplay` snap (zero counter restarts); added `instantLocalOfficerMemo` (zero blank Credit Memo skeletons); replaced What-If EMI slider with HOLD Verification Notice card whenever `res.held`; clarified Ravi checklist (`2 ver · 2 up / 7`, amber `.chk-pill.pending`); fixed `avatars.js` business photo map & gender map (`Lakshmi Patel` women vs `Lakshmi Narayana Rao` men); updated `tour.js` to start on `firstIndexForRole(normalizedRole)` with global completion flag & skeleton wait; widened desktop sidebar (`260px`) with 2-line wrap; cleaned remaining jargon/enums (`1L`, `SCORED_BY_ENGINE`, `SYNTHETIC`).
  - **Tests:** Updated legacy `/health` assertions and added `test_phase11_44_qa_run5_release_readiness` (**100 passed, 1 warning in 3.71s**).
