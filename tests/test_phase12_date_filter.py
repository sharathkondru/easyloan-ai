"""Phase 12 tests: deterministic date fields & date-range filtering across Admin, Manager & Decisions APIs."""

from __future__ import annotations

import unittest
from fastapi.testclient import TestClient

import app as app_mod


class TestPhase12DateFiltering(unittest.TestCase):
    def setUp(self) -> None:
        app_mod.rate_limiter.reset()
        self.client = TestClient(app_mod.app)

    def _login(self, email: str) -> dict:
        tok = self.client.post(
            "/api/auth/login",
            json={"identifier": email, "password": "demo1234"},
        ).json()["token"]
        return {"Authorization": f"Bearer {tok}"}

    def test_admin_applications_date_filter_and_row_dates(self) -> None:
        hdr = self._login("admin@demo.easyloan.ai")
        all_r = self.client.get("/api/admin/applications?limit=25", headers=hdr).json()
        dec_r = self.client.get(
            "/api/admin/applications?limit=25&date_from=2026-12-01&date_to=2026-12-28",
            headers=hdr,
        ).json()
        q1_r = self.client.get(
            "/api/admin/applications?limit=25&date_from=2026-01-01&date_to=2026-03-31",
            headers=hdr,
        ).json()
        self.assertGreater(dec_r["total"], 0)
        self.assertGreater(q1_r["total"], 0)
        self.assertLess(dec_r["total"], all_r["total"])
        self.assertLess(q1_r["total"], all_r["total"])
        for row in dec_r["applications"]:
            self.assertIn("submitted_date", row)
            self.assertGreaterEqual(row["submitted_date"], "2026-12-01")
            self.assertLessEqual(row["submitted_date"], "2026-12-28")

    def test_manager_queue_date_filter(self) -> None:
        hdr = self._login("manager@demo.easyloan.ai")
        res = self.client.get(
            "/api/manager/queue?limit=25&date_from=2026-11-01&date_to=2026-11-30",
            headers=hdr,
        ).json()
        self.assertGreater(res["total"], 0)
        for row in res["applications"]:
            self.assertGreaterEqual(row["submitted_date"], "2026-11-01")
            self.assertLessEqual(row["submitted_date"], "2026-11-30")

    def test_decisions_date_filter(self) -> None:
        hdr = self._login("admin@demo.easyloan.ai")
        empty = self.client.get(
            "/api/decisions?date_from=2020-01-01&date_to=2020-01-31",
            headers=hdr,
        ).json()
        self.assertEqual(empty["count"], 0)

    def test_date_filter_ui_wired(self) -> None:
        js = self.client.get("/static/app.js").text
        css = self.client.get("/static/styles.css").text
        self.assertIn("dateFilterBarHTML", js)
        self.assertIn("datePresetRange", js)
        self.assertIn("date_from", js)
        self.assertIn("date_to", js)
        self.assertIn(".date-filter-bar", css)
        self.assertIn(".date-range-pill", css)
        self.assertIn("date-preset-thumb", js)
        self.assertIn("date-preset-thumb", css)
        self.assertIn("swapResultsPane", js)
        self.assertNotIn('id="adminAppsFilterBtn"', js)
        self.assertNotIn('id="mqApplyBtn"', js)

    def test_card_hints_module_served_and_wired(self) -> None:
        hints_r = self.client.get("/static/hints.js")
        self.assertEqual(hints_r.status_code, 200)
        self.assertIn("ELHints", hints_r.text)
        self.assertIn("Credit Readiness Score", hints_r.text)
        self.assertIn("Recommended Portfolio Value", hints_r.text)
        idx = self.client.get("/").text
        self.assertIn("/static/hints.js", idx)
        p6 = self.client.get("/static/phase6_ui.js").text
        self.assertIn("ELHints.attachHints()", p6)

    def test_gold_coins_burst_and_sidebar_role_badge(self) -> None:
        js = self.client.get("/static/app.js").text
        css = self.client.get("/static/styles.css").text
        self.assertIn("buildGoldCoinsHTML", js)
        self.assertIn("coins-burst", js)
        self.assertIn("coin-blast-layer", js)
        self.assertIn("sidebarRoleBadgeHTML", js)
        self.assertIn(".coin-3d-wrap", css)
        self.assertIn("@keyframes coinBlastFly", css)
        self.assertIn("@keyframes coinSpin3D", css)
        self.assertIn(".sidebar-role-badge", css)

    def test_a4_pdf_report_module_served_and_wired(self) -> None:
        rpt_r = self.client.get("/static/pdf_report.js")
        self.assertEqual(rpt_r.status_code, 200)
        self.assertIn("ELPdfReport", rpt_r.text)
        self.assertIn("buildReportHTML", rpt_r.text)
        self.assertIn("A4 portrait", rpt_r.text)
        idx = self.client.get("/").text
        self.assertIn("/static/pdf_report.js", idx)
        js = self.client.get("/static/app.js").text
        self.assertIn("ELPdfReport.openReport", js)
        css = self.client.get("/static/styles.css").text
        self.assertIn(".pdf-preview-backdrop", css)

    def test_qa_release_blocker_fixes(self) -> None:
        # 1. Manager Queue Inspect drawer works for synthetic sc-app-* rows
        hdr = self._login("manager@demo.easyloan.ai")
        r = self.client.get("/api/applications/sc-app-000001", headers=hdr)
        self.assertEqual(r.status_code, 200)
        self.assertIn("engine_output", r.json())
        # 2. Public /health must not expose password_hint or seeded_demo_accounts
        h = self.client.get("/health").text
        self.assertNotIn("password_hint", h)
        self.assertNotIn("seeded_demo_accounts", h)
        # 3. Admin overview status_breakdown sums exactly to total_applications & active_banks == 25
        ahdr = self._login("admin@demo.easyloan.ai")
        ov = self.client.get("/api/admin/overview?period=ytd", headers=ahdr).json()
        self.assertEqual(sum(ov["status_breakdown"].values()), ov["kpis"]["total_applications"])
        self.assertEqual(ov["kpis"]["active_banks_count"], 25)
        self.assertEqual(len(ov["monthly_stacked"]), 12)

    def test_phase11_26_qa_cleanup(self) -> None:
        # 1. Manager analytics status donut sums match total_applications
        mhdr = self._login("manager@demo.easyloan.ai")
        man = self.client.get("/api/manager/analytics?period=ytd", headers=mhdr).json()
        self.assertEqual(sum(man["status_breakdown"].values()), man["kpis"]["total_applications"])
        self.assertEqual(len(man["monthly_series"]), 12)
        # 2. Mismatch-only filter returns only >25% gap applications
        mq = self.client.get("/api/manager/queue?mismatch_only=true&limit=25", headers=mhdr).json()
        self.assertGreater(mq["total"], 0)
        for row in mq["applications"]:
            self.assertGreater(float(row["mismatch_pct"]), 25.0)
        # 3. Clean UI copy, masked IDs, privacy email masking, IST greeting, Help/Portfolio nav
        js = self.client.get("/static/app.js").text
        self.assertIn("istGreeting", js)
        self.assertIn("maskEmail", js)
        self.assertIn("scoreChipClass", js)
        self.assertIn("•••• ${last4}", js)
        self.assertIn("nav_help", js)
        self.assertIn("nav_portfolio", js)
        self.assertIn("fmtDecisionTime(ev.timestamp)", js)
        self.assertNotIn("Server-side cursor pagination", js)
        self.assertNotIn("O(1) precomputed aggregates active", js)
        self.assertNotIn("SYNTHETIC 10K", open("store.py").read())
        self.assertNotIn("Deterministic Python engine", open("store.py").read())
        # 4. Hints free of internal jargon
        hints = self.client.get("/static/hints.js").text
        self.assertNotIn("Firestore", hints)
        self.assertNotIn("PENDING_REVIEW", hints)
        # 5. Homepage navigation, footer links, and reconciled stats
        hp = self.client.get("/static/phase8_home.js").text
        self.assertIn('id="how-it-works"', hp)
        self.assertIn('id="samples"', hp)
        self.assertIn('id="faq"', hp)
        self.assertIn("pub-nav-links", hp)
        self.assertIn("pub-footer-links", hp)
        self.assertIn("66869", hp)
        self.assertIn("eligAppsTxt", hp)
        # 6. Translations cover nav_help & nav_portfolio across all 13 languages
        tr = self.client.get("/static/translations.js").text
        for code in ("en", "hi", "te", "ta", "kn", "ml", "mr", "bn", "gu", "pa", "or", "as", "ur"):
            self.assertIn(f"{code}: {{ nav_help:", tr)

    def test_phase11_27_reqa_parity_fixes(self) -> None:
        # 1. Admin & Manager donuts match byte-for-byte + Indian Crore grouping
        ahdr = self._login("admin@demo.easyloan.ai")
        mhdr = self._login("manager@demo.easyloan.ai")
        ao = self.client.get("/api/admin/overview?period=ytd", headers=ahdr).json()
        ma = self.client.get("/api/manager/analytics?period=ytd", headers=mhdr).json()
        self.assertEqual(ao["status_breakdown"], ma["status_breakdown"])
        self.assertIn(",", ao["kpis"]["total_recommended_display"])
        # 2. Synthetic inspect drawer score & date match the queue row exactly
        q = self.client.get("/api/manager/queue?limit=25", headers=mhdr).json()
        sc_row = next(r for r in q["applications"] if r["id"].startswith("sc-app-"))
        det = self.client.get(f"/api/applications/{sc_row['id']}", headers=mhdr).json()
        self.assertEqual(det["engine_output"]["total_score"], sc_row["score"])
        self.assertEqual(det["submitted_at"][:10], sc_row["submitted_date"])
        self.assertEqual(det["audit_trail"][0]["timestamp"][:10], sc_row["submitted_date"])
        # 3. Ravi /api/score without explicit demo_id infers canonical checklist (49% / 2/7)
        sr = self.client.post("/api/score", json={
            "business_name": "Ravi Traders",
            "months_analyzed": 6, "positive_cashflow_months": 3, "inflow_volatility_cv": 0.35,
            "avg_monthly_inflow": 220000, "avg_monthly_outflow": 185000, "existing_monthly_emi": 25000,
            "top_customer_share_pct": 48, "top_3_customers_share_pct": 78,
            "cheque_bounces_6m": 4, "avg_monthly_balance": 28000,
            "gst_sales_annual": 2600000, "bank_deposits_annual": 2280000,
            "docs_submitted_count": 2, "pdf_tampering_flags": 0,
        }).json()
        self.assertEqual(sr["checklist"]["verified_count"], 2)
        self.assertEqual(sr["checklist"]["readiness_pct"], 49)
        # 4. Demo login canonical identities (no 'Demo Bank Manager' / 'Demo Business Owner')
        do = self.client.post("/api/auth/demo", json={"role": "business_owner"}).json()["user"]
        dm = self.client.post("/api/auth/demo", json={"role": "bank_manager"}).json()["user"]
        self.assertEqual(do["display_name"], "Lakshmi Narayana Rao")
        self.assertEqual(dm["display_name"], "Anitha Reddy")
        # 5. Frontend parity assertions
        js = self.client.get("/static/app.js").text
        hp = self.client.get("/static/phase8_home.js").text
        tr = self.client.get("/static/translations.js").text
        self.assertIn("easyloan_lang", js)
        self.assertIn("6m Inflow Total", js)
        self.assertIn("DECLINED: 'Rejected'", js)
        self.assertIn("gap: '6.7%'", hp)
        self.assertIn("aria-label", hp)
        self.assertIn("Search applications, owners", tr)
        self.assertNotIn("Search 12,000+", tr)

    def test_phase11_28_qa_run3_fixes(self) -> None:
        js = self.client.get("/static/app.js").text
        p6 = self.client.get("/static/phase6_ui.js").text
        # 1. Counters count up once per session across both landing & dashboards
        self.assertIn("_seenCounters.has(key)", p6)
        self.assertNotIn("if (!inDashboard && _seenCounters.has(key))", p6)
        # 2. Session switch clears search, Cmd-K, filters, and stale toasts
        self.assertIn("state.cmdkQuery = '';", js)
        self.assertIn("state.adminAppsLang = '';", js)
        self.assertIn("state.mgrQueueLang = '';", js)
        self.assertIn("state.lastToastMsg = '';", js)
        # 3. My Application scopes strictly to the active business (no cross-business leak)
        self.assertNotIn("Other Demo Account Submissions", js)
        self.assertIn("No submitted bank file yet for", js)
        # 4. Held 62 chip explicitly shows 'HOLD' so it's distinct from amber 41
        self.assertIn("· HOLD", js)
        # 5. Sidebar badge never falls back to live-only analytics.held_count (=3)
        self.assertNotIn("state.analytics && state.analytics.held_count", js)
        # 6. Topbar search opens Cmd-K dropdown & keeps language filter selects synced
        self.assertIn("topSearchEl.onfocus", js)
        self.assertIn("mqLangKeep.value = state.mgrQueueLang", js)
        self.assertIn("aaLangKeep.value = state.adminAppsLang", js)
        # 7. Store skips blank owner docs and QuickDeals remains 62 HELD
        from demo_data import get_demo_by_id
        from risk_engine import score_business
        qd = score_business(get_demo_by_id("quickdeals-wholesale"))
        self.assertEqual(qd["total_score"], 62)
        self.assertTrue(qd["held"])

    def test_phase11_29_qa_run4_fixes(self) -> None:
        # 1. Public /health hides internal weights, collections, counts, providers, model & scale
        pub_h = self.client.get("/health").json()
        self.assertEqual(pub_h["status"], "ok")
        for secret_key in ("weights", "scale", "gemini_model"):
            self.assertNotIn(secret_key, pub_h)
        self.assertNotIn("collections", pub_h.get("persistence", {}))
        self.assertNotIn("providers", pub_h.get("auth", {}))
        # Admin /api/admin/health requires super_admin auth and returns full diagnostics
        self.assertEqual(self.client.get("/api/admin/health").status_code, 401)
        ahdr = self._login("admin@demo.easyloan.ai")
        adm_h = self.client.get("/api/admin/health", headers=ahdr).json()
        self.assertIn("weights", adm_h)
        self.assertIn("scale", adm_h)
        self.assertIn("gemini_model", adm_h)
        # 2. Admin Applications Today (IST) returns >0 applications (no Today=0 bug)
        from datetime import datetime, timedelta, timezone
        today_ist = datetime.now(timezone(timedelta(hours=5, minutes=30))).strftime("%Y-%m-%d")
        t_res = self.client.get(
            f"/api/admin/applications?limit=25&date_from={today_ist}&date_to={today_ist}",
            headers=ahdr,
        ).json()
        self.assertGreater(t_res["total"], 0)
        # 3. Frontend security, flash-free boot, show/hide password, FAQ chevron, gender-aware avatars
        js = self.client.get("/static/app.js").text
        av = self.client.get("/static/avatars.js").text
        p6 = self.client.get("/static/phase6_ui.js").text
        css = self.client.get("/static/styles.css").text
        icons = self.client.get("/static/icons.js").text
        self.assertIn("enforceRouteAccess", js)
        self.assertIn("parseHashRoute", js)
        self.assertIn("hashchange", js)
        self.assertIn("data-pw-toggle", js)
        self.assertIn("Admin access is invite-only", js)
        self.assertNotIn("toast('Signed out')", js)
        self.assertIn("guessGender", av)
        self.assertIn("window.__elSeenCounters", p6)
        self.assertIn(".faq-item[open] summary svg", css)
        self.assertIn("'eye-off'", icons)

    def test_monumental_landing_footer(self) -> None:
        hp = self.client.get("/static/phase8_home.js").text
        css = self.client.get("/static/styles.css").text
        self.assertIn("pub-footer-monument", hp)
        self.assertIn("pub-footer-wordmark", hp)
        self.assertIn('<span class="wf-main">EasyLoan</span><span class="wf-ai">AI</span>', hp)
        self.assertNotIn("wf-space", hp)
        self.assertNotIn("wf-lift-a", hp)
        self.assertNotIn("wf-lift-i", hp)
        footer_start = hp.index('<footer class="pub-footer pub-footer-monument"')
        footer_end = hp.index("</footer>", footer_start)
        footer_block = hp[footer_start:footer_end]
        self.assertNotIn("ELMoneyBagLogo", footer_block)
        self.assertIn(".pub-footer-monument", css)
        self.assertIn(".pub-footer-wordmark", css)
        self.assertIn("@media (max-width: 900px)", css)
        self.assertIn("@media (max-width: 640px)", css)

    def test_phase11_31_routing_legal_and_monuments(self) -> None:
        lm_r = self.client.get("/static/lang_monuments.js")
        self.assertEqual(lm_r.status_code, 200)
        lm = lm_r.text
        for code in ("en", "hi", "te", "ta", "kn", "ml", "mr", "bn", "gu", "pa", "or", "as", "ur"):
            self.assertIn(f"code: '{code}'", lm)
        for monument in (
            "India Gate", "Taj Mahal", "Charminar", "Meenakshi", "Mysore Palace",
            "Houseboat", "Gateway of India", "Howrah Bridge", "Rani ki Vav",
            "Golden Temple", "Konark", "Kamakhya", "Jama Masjid",
        ):
            self.assertIn(monument, lm)
        idx = self.client.get("/").text
        self.assertIn("/static/lang_monuments.js", idx)
        js = self.client.get("/static/app.js").text
        self.assertIn("LANDING_ANCHORS", js)
        self.assertIn("INFO_PAGES", js)
        self.assertIn("pushState", js)
        self.assertIn("popstate", js)
        self.assertIn("ELLangMonuments", js)
        self.assertIn("state.adminOverview.language_counts", js)
        hp = self.client.get("/static/phase8_home.js").text
        self.assertIn("renderInfoPage", hp)
        for page in ("terms", "privacy", "how-to-use", "fair-terms"):
            self.assertIn(f'data-info="{page}"', hp)

    def test_phase11_32_real_user_identity_and_smooth_ui(self) -> None:
        # 1. auth.py stores & returns photo_url for Google users
        auth_src = open("auth.py").read()
        self.assertIn('"photo_url"', auth_src)
        self.assertIn("fallback_name", auth_src)
        self.assertIn("fallback_photo", auth_src)
        # 2. Left arrow icon exists
        icons = self.client.get("/static/icons.js").text
        self.assertIn("'arrow-left'", icons)
        # 3. Info pages stack Back to Home above eyebrow & expose in-place swap helpers
        hp = self.client.get("/static/phase8_home.js").text
        self.assertIn("info-back-row", hp)
        self.assertIn("ELIcon('arrow-left', 14)", hp)
        self.assertIn("infoHeaderPane", hp)
        self.assertIn("infoGridPane", hp)
        self.assertIn("renderInfoHeader", hp)
        self.assertIn("renderInfoGrid", hp)
        # 4. Real-user identity takes priority, demo cards don't clear currentResult, silent swap wired
        js = self.client.get("/static/app.js").text
        self.assertIn("function isDemoUser(", js)
        self.assertIn("if (u && u.role === 'business_owner' && !isDemoUser(u))", js)
        self.assertIn("function swapInfoPageInPlace(", js)
        self.assertIn("silent: true", js)
        self.assertIn("prefetchRemainingDemos", js)
        # 5. CSS fixes double black border & adds fade animation
        css = self.client.get("/static/styles.css").text
        self.assertIn(".info-back-row", css)
        self.assertIn(".info-pane-fade", css)
        self.assertNotIn(".demo-card:hover { transform: translateY(-2px); border-color: var(--text);", css)

    def test_render_owner_overview_no_activeIdent_tdz(self) -> None:
        js = self.client.get("/static/app.js").text
        start = js.index("function buildOwnerOverviewParts()")
        end = js.index("function renderOwnerApplication()", start)
        fn_body = js[start:end]
        decl_idx = fn_body.index("const activeIdent = resolveActiveApplicantIdentity();")
        first_ref_idx = fn_body.index("activeIdent")
        kpi_idx = fn_body.index("const kpiRow =")
        self.assertLess(decl_idx, kpi_idx)
        self.assertEqual(decl_idx + len("const "), first_ref_idx)
        # Ensure only one declaration of activeIdent inside renderOwnerOverview
        self.assertEqual(fn_body.count("const activeIdent ="), 1)
        # Ensure handleGoogleSignIn runs navigate() outside Firebase try/catch
        gs_start = js.index("async function handleGoogleSignIn()")
        gs_end = js.index("async function handleForgot(", gs_start)
        gs_body = js[gs_start:gs_end]
        catch_idx = gs_body.index("catch (")
        nav_idx = gs_body.index("await navigate(routeForRole(state.user.role));")
        self.assertGreater(nav_idx, catch_idx)

    def test_phase11_34_demo_cards_stationary_zero_jerk(self) -> None:
        js = self.client.get("/static/app.js").text
        css = self.client.get("/static/styles.css").text
        for token in (
            "function buildOwnerOverviewParts(",
            "function patchOwnerOverviewInPlace(",
            'id="ownerTopSlot"',
            'id="ownerDemoSlot"',
            'id="ownerChartsSlot"',
            "owner-hero-row",
        ):
            self.assertIn(token, js)
        self.assertIn(".owner-hero-row .welcome-banner", css)
        self.assertIn("height: 226px;", css)
        self.assertIn("min-height: 146px;", css)
        self.assertIn(".no-replay .stagger-item", css)
        hover_line = next(l for l in css.splitlines() if l.strip().startswith(".demo-card:hover {"))
        self.assertNotIn("translateY", hover_line)

    def test_phase11_35_landing_card_gloss_and_textures(self) -> None:
        hp = self.client.get("/static/phase8_home.js").text
        css = self.client.get("/static/styles.css").text
        for cls in (
            "story-card spotlight-card",
            "outcome-tile spotlight-card",
            "testimonial-card spotlight-card",
            "sample-card spotlight-card",
        ):
            self.assertIn(cls, hp)
        marker = "PHASE 11.35: LANDING CARD GLOSS, AMBIENT LIGHTS & MICRO-DOTS"
        self.assertIn(marker, css)
        block = css[css.index(marker):]
        for selector in (
            ".ab-dark.spotlight-card::before",
            ".story-card::after",
            ".outcome-tile::after",
            ".ab-card::after",
            ".testimonial-card::after",
            ".sample-card::after",
            ".closing-cta::before",
            ".closing-cta::after",
            ".info-card::after",
        ):
            self.assertIn(selector, block)
        self.assertNotIn(".ab-card::before", block)

    def test_phase11_36_info_pill_sliding_transition(self) -> None:
        hp = self.client.get("/static/phase8_home.js").text
        js = self.client.get("/static/app.js").text
        css = self.client.get("/static/styles.css").text
        self.assertIn("info-pill-thumb", hp)
        self.assertIn('role="tab"', hp)
        self.assertIn("function syncInfoPillThumbs(", js)
        self.assertIn("translate3d(", js)
        swap_start = js.index("function swapInfoPageInPlace(")
        swap_end = js.index("function scrollToLandingSection(", swap_start)
        swap_body = js[swap_start:swap_end]
        self.assertIn("syncInfoPillThumbs(true)", swap_body)
        for token in (
            ".info-pill-thumb",
            "380ms cubic-bezier(0.22, 1, 0.36, 1)",
            ".info-pill-thumb.no-anim",
            "#infoHeaderPane",
            "@keyframes infoGridFade",
        ):
            self.assertIn(token, css)

    def test_phase11_37_first_time_product_tour(self) -> None:
        import re
        tr = self.client.get("/static/tour.js")
        self.assertEqual(tr.status_code, 200)
        tour_js = tr.text
        for token in (
            "window.ELTour",
            "maybeStartFirstLogin",
            "easyloan_tour_v3_done::",
            "owner: [",
            "manager: [",
            "admin: [",
            "window.scrollTo",
            "Calculation Hints",
        ):
            self.assertIn(token, tour_js)
        self.assertNotIn("scrollIntoView", tour_js)
        clean = re.sub(r"/\*[\s\S]*?\*/", "", tour_js)
        clean = re.sub(r"//[^\n]*", "", clean)
        jargon = re.findall(r"\b(python|gemini|llm|firestore|deterministic)\b", clean, re.IGNORECASE)
        self.assertEqual(jargon, [], f"Found tech jargon in tour.js: {jargon}")

        idx = self.client.get("/").text
        self.assertIn("/static/tour.js", idx)
        icons = self.client.get("/static/icons.js").text
        self.assertIn("'compass'", icons)
        js = self.client.get("/static/app.js").text
        for token in (
            "tourReplayBtn",
            "menuTakeTour",
            "data-start-tour",
            "window.ELTour.maybeStartFirstLogin(",
        ):
            self.assertIn(token, js)
        css = self.client.get("/static/styles.css").text
        for token in (
            ".tour-spotlight",
            ".tour-card",
            ".tour-trigger-btn",
            ".tour-hint-tip",
            ".tour-dot",
        ):
            self.assertIn(token, css)

    def test_phase11_38_detailed_multitab_product_tour(self) -> None:
        import re
        tour_js = self.client.get("/static/tour.js").text
        for token in (
            "registerBridge",
            "stepSeq",
            "tour-bullets",
            "tour-progress-fill",
            "tour-section-lbl",
        ):
            self.assertIn(token, tour_js)
        self.assertNotIn("scrollIntoView", tour_js)
        clean = re.sub(r"/\*[\s\S]*?\*/", "", tour_js)
        clean = re.sub(r"//[^\n]*", "", clean)
        jargon = re.findall(r"\b(python|gemini|llm|firestore|deterministic)\b", clean, re.IGNORECASE)
        self.assertEqual(jargon, [], f"Found tech jargon in tour.js: {jargon}")

        # Split role sections and verify detailed multi-tab coverage
        owner_s = tour_js[tour_js.index("owner: ["):tour_js.index("manager: [")]
        mgr_s = tour_js[tour_js.index("manager: ["):tour_js.index("admin: [")]
        adm_s = tour_js[tour_js.index("admin: ["):tour_js.index("  let bridge")]
        for tab in ("overview", "application", "documents", "samples", "help"):
            self.assertIn(f"subTab: '{tab}'", owner_s)
        for tab in ("analytics", "queue", "portfolio", "decisions", "help"):
            self.assertIn(f"subTab: '{tab}'", mgr_s)
        for tab in ("analytics", "applications", "managers", "owners", "decisions", "samples", "languages", "settings"):
            self.assertIn(f"subTab: '{tab}'", adm_s)
        for section, name in ((owner_s, "owner"), (mgr_s, "manager"), (adm_s, "admin")):
            self.assertGreaterEqual(section.count("bullets: ["), 11, f"{name} needs >=11 detailed steps")
            self.assertGreaterEqual(section.count("tip: "), 11, f"{name} needs >=11 tips")

        app_js = self.client.get("/static/app.js").text
        self.assertIn("window.ELTour.registerBridge(", app_js)
        self.assertIn("bypassDebounce", app_js)
        css = self.client.get("/static/styles.css").text
        for token in (".tour-progress-fill", ".tour-section-lbl", ".tour-bullets", ".tour-body"):
            self.assertIn(token, css)

    def test_phase11_39_unified_all_users_product_tour(self) -> None:
        import re
        tour_js = self.client.get("/static/tour.js").text
        for token in (
            "const ROLE_ORDER = ['owner', 'manager', 'admin'];",
            "buildUnifiedPlaylist",
            "tour-chapters",
            "data-tour-chapter",
            "Continue to ",
            "Finish Full Tour",
            "snapshotSession",
            "ensureRoleAndTab",
            "restoreSession",
        ):
            self.assertIn(token, tour_js)
        self.assertIn("CHAPTER_META[nextStep.role].label", tour_js)
        self.assertIn("Continue to Bank Manager →", tour_js)
        self.assertIn("Continue to Admin →", tour_js)
        self.assertNotIn("scrollIntoView", tour_js)
        clean = re.sub(r"/\*[\s\S]*?\*/", "", tour_js)
        clean = re.sub(r"//[^\n]*", "", clean)
        jargon = re.findall(r"\b(python|gemini|llm|firestore|deterministic)\b", clean, re.IGNORECASE)
        self.assertEqual(jargon, [], f"Found tech jargon in tour.js: {jargon}")

        app_js = self.client.get("/static/app.js").text
        for token in ("snapshotSession", "ensureRoleAndTab", "restoreSession", "opts.fromTour"):
            self.assertIn(token, app_js)
        css = self.client.get("/static/styles.css").text
        for token in (".tour-chapters", ".tour-ch-btn.active", ".tour-ch-btn.done", ".tour-switching-pill"):
            self.assertIn(token, css)

    def test_phase11_40_auth_section_3_login_story_carousel(self) -> None:
        import re
        hp = self.client.get("/static/phase8_home.js").text
        for token in (
            "LOGIN_STORY_SLIDES",
            "bindLoginStoryCarousel",
            "authStoryCarousel",
            "authSlidePrev",
            "authSlideNext",
            "data-auth-slide",
            "auth3-fluted-bg",
            "auth3-mockup-shell",
            "01 / THE PROBLEM",
            "02 / HOW IT WORKS",
            "03 / FAIR SCORE",
            "04 / 13 INDIAN LANGUAGES",
            "05 / REAL BANK MANAGERS",
        ):
            self.assertIn(token, hp)
        clean = re.sub(r"/\*[\s\S]*?\*/", "", hp)
        clean = re.sub(r"//[^\n]*", "", clean)
        jargon = re.findall(r"\b(python|gemini|llm|firestore|deterministic)\b", clean, re.IGNORECASE)
        self.assertEqual(jargon, [], f"Found tech jargon in phase8_home.js: {jargon}")

        js = self.client.get("/static/app.js").text
        for token in (
            "auth3-section",
            "auth3-grid",
            "auth3-left",
            "bindLoginStoryCarousel",
            "Admin access is invite-only",
            "ELGoogleGLogo",
            "just_exploring",
            "data-pw-toggle",
            "form-lbl",
            "login-links-row",
        ):
            self.assertIn(token, js)
        css = self.client.get("/static/styles.css").text
        for token in (
            ".auth3-section",
            ".auth3-fluted-bg",
            ".auth3-mockup-shell",
            ".auth3-slide.active",
            ".auth3-dot.active",
        ):
            self.assertIn(token, css)

    def test_phase11_41_tour_zero_overlap_exhaustive(self) -> None:
        import json
        import json
        import subprocess

        css = self.client.get("/static/styles.css").text
        switch_idx = css.index(".tour-card.is-switching {")
        switch_block = css[switch_idx:switch_idx + 80]
        self.assertNotIn("0.72", switch_block)
        self.assertIn("opacity: 1;", switch_block)
        self.assertIn("max-height: min(352px", css)
        self.assertIn(".card-hint-btn.tour-hint-pulse", css)

        tour_js = self.client.get("/static/tour.js").text
        self.assertIn("_computeLayout: computeNonOverlappingLayout", tour_js)
        self.assertIn("scrollTargetForClearPlacement", tour_js)
        self.assertIn("clearHintPulses", tour_js)

        node_script = r"""
const fs = require('fs');
const vm = require('vm');
const src = fs.readFileSync('static/tour.js', 'utf8');
const sandbox = {
  window: { innerWidth: 1440, innerHeight: 735, scrollY: 0, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false }), localStorage: { getItem: () => null, setItem() {}, removeItem() {}, length: 0, key: () => null } },
  document: { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, body: { contains: () => false, appendChild() {} }, createElement: () => ({}) },
  setTimeout, clearTimeout, requestAnimationFrame: (f) => f(), cancelAnimationFrame() {},
};
vm.runInNewContext(src, sandbox);
const layoutFn = sandbox.window.ELTour._computeLayout;
const viewports = [
  [1920, 1080], [1440, 900], [1440, 735], [1280, 720], [768, 1024], [390, 844],
];
const shapes = [
  ['hint-btn', 20, 20],
  ['topbar-right', 420, 44],
  ['sidebar', 248, 680],
  ['hero-banner', 1120, 226],
  ['kpi-row', 1120, 152],
  ['upload-zone', 1120, 110],
  ['demo-cards', 1120, 156],
  ['charts-grid', 1120, 420],
  ['table-25-rows', 1120, 1400],
  ['lang-grid', 1120, 1100],
];
const failures = [];
let checked = 0;
for (const [vw, vh] of viewports) {
  const cardW = Math.min(416, vw - 24);
  const cardH = Math.min(352, Math.max(180, vh - 180));
  const yPositions = [82, 290, Math.max(82, vh - 190)];
  for (const [name, w, h] of shapes) {
    const rw = Math.min(w, vw - 24);
    const rx = name === 'sidebar' ? 0 : (name === 'topbar-right' ? vw - rw - 16 : (name === 'hint-btn' ? Math.min(vw - 80, 420) : Math.max(12, vw > 960 ? 276 : 12)));
    for (const ry of yPositions) {
      const rect = { left: rx, top: ry, right: rx + rw, bottom: ry + h, width: rw, height: h };
      const { spot, card } = layoutFn(rect, cardW, cardH, vw, vh);
      checked += 1;
      const ox = Math.max(0, Math.min(spot.left + spot.width, card.left + card.width) - Math.max(spot.left, card.left));
      const oy = Math.max(0, Math.min(spot.top + spot.height, card.top + card.height) - Math.max(spot.top, card.top));
      const area = ox * oy;
      const sepX = Math.max(spot.left - (card.left + card.width), card.left - (spot.left + spot.width));
      const sepY = Math.max(spot.top - (card.top + card.height), card.top - (spot.top + spot.height));
      const maxSep = Math.max(sepX, sepY);
      if (area > 0.01) failures.push({ vw, vh, name, ry, reason: 'overlap', area, spot, card });
      else if (maxSep < 10) failures.push({ vw, vh, name, ry, reason: 'gap<10', maxSep, spot, card });
      if (card.left < 8 || card.top < 8 || card.left + card.width > vw - 8 || card.top + card.height > vh - 8) {
        failures.push({ vw, vh, name, ry, reason: 'card-oob', card });
      }
      if (spot.left < 4 || spot.top < 4 || spot.left + spot.width > vw - 4 || spot.top + spot.height > vh - 4 || spot.width < 24 || spot.height < 24) {
        failures.push({ vw, vh, name, ry, reason: 'spot-oob', spot });
      }
    }
  }
}
console.log(JSON.stringify({ checked, failures }));
if (failures.length) process.exit(1);
"""
        proc = subprocess.run(["node", "-e", node_script], capture_output=True, text=True, check=False)
        self.assertEqual(proc.returncode, 0, f"Layout failures: {proc.stdout}\n{proc.stderr}")
        parsed = json.loads(proc.stdout.strip())
        self.assertEqual(parsed["checked"], 180)
        self.assertEqual(parsed["failures"], [])

        # Verify all 3 tour role demo accounts and primary tab APIs return HTTP 200
        self.assertEqual(self.client.get("/api/owner/analytics?demo_id=sri-lakshmi-kirana").status_code, 200)
        mtok = self._login("manager@demo.easyloan.ai")
        self.assertEqual(self.client.get("/api/manager/analytics", headers=mtok).status_code, 200)
        self.assertEqual(self.client.get("/api/manager/queue", headers=mtok).status_code, 200)
        atok = self._login("admin@demo.easyloan.ai")
        for ep in ("/api/admin/overview", "/api/admin/applications", "/api/admin/managers", "/api/admin/owners", "/api/decisions"):
            self.assertEqual(self.client.get(ep, headers=atok).status_code, 200, f"Failed {ep}")

    def test_phase11_42_all_portfolio_and_dashboard_cards_have_hints(self) -> None:
        import json
        import json
        import subprocess

        node_script = r"""
const fs = require('fs');
const vm = require('vm');
const src = fs.readFileSync('static/hints.js', 'utf8');
const sandbox = {
  window: { addEventListener() {} },
  document: { querySelectorAll: () => [], getElementById: () => null },
  requestAnimationFrame: (f) => f(),
};
vm.runInNewContext(src, sandbox);
const hints = sandbox.window.ELHints.CARD_HINTS;
const labels = [
  'Portfolio Value',
  'Portfolio Score',
  'Avg Decision Time',
  'Held Files',
  'Portfolio Risk Profile',
  'Approval Rate by Business Type',
  'Credit Score',
  'Safe Loan Amount',
  'Monthly Surplus',
  'Doc Readiness',
  'Document Checklist Readiness',
  'Application Journey',
  'Pending Review',
  'Approved This Month',
  'Held for Verification',
  'Total Applications',
  'Active Users (10K)',
  'Held (GST Verify)',
];
const missing = labels.filter((l) => !hints.some((h) => h.match.test(l)));
console.log(JSON.stringify({ checked: labels.length, missing }));
if (missing.length) process.exit(1);
"""
        proc = subprocess.run(["node", "-e", node_script], capture_output=True, text=True, check=False)
        self.assertEqual(proc.returncode, 0, f"Missing hints: {proc.stdout}\n{proc.stderr}")
        parsed = json.loads(proc.stdout.strip())
        self.assertEqual(parsed["checked"], 18)
        self.assertEqual(parsed["missing"], [])

    def test_phase11_43_smooth_bar_chart_transitions_and_tooltips(self) -> None:
        js = self.client.get("/static/app.js").text
        for token in (
            "adminVolumeChartSlot",
            "mgrVolumeChartSlot",
            "switchAdminPeriod",
            "switchManagerPeriod",
            "adminPeriodCache",
            "mgrPeriodCache",
            "periodSeq",
            "bars-animate",
        ):
            self.assertIn(token, js)
        p6 = self.client.get("/static/phase6_ui.js").text
        p7 = self.client.get("/static/phase7_ui.js").text
        self.assertIn("gb-tooltip", p6)
        self.assertIn("gb-tooltip", p7)
        css = self.client.get("/static/styles.css").text
        for token in (
            ".chart-swap-slot.is-updating",
            ".no-replay .chart-swap-slot.bars-animate .gb-bar",
            "@keyframes gbBarRise",
            ".gb-col:hover .gb-tooltip",
        ):
            self.assertIn(token, css)

        atok = self._login("admin@demo.easyloan.ai")
        self.assertEqual(len(self.client.get("/api/admin/overview?period=6m", headers=atok).json()["monthly_stacked"]), 6)
        self.assertEqual(len(self.client.get("/api/admin/overview?period=ytd", headers=atok).json()["monthly_stacked"]), 12)
        mtok = self._login("manager@demo.easyloan.ai")
        self.assertEqual(len(self.client.get("/api/manager/analytics?period=6m", headers=mtok).json()["monthly_series"]), 6)
        self.assertEqual(len(self.client.get("/api/manager/analytics?period=ytd", headers=mtok).json()["monthly_series"]), 12)

    def test_phase11_44_qa_run5_release_readiness(self) -> None:
        import json
        import time
        import app as app_mod
        from demo_data import get_demo_by_id
        from risk_engine import score_business

        ahdr = self._login("admin@demo.easyloan.ai")
        mhdr = self._login("manager@demo.easyloan.ai")

        # P0-1: Check Eligibility & Playground CTA open Sign In instead of silent demo login
        hp = self.client.get("/static/phase8_home.js").text
        self.assertIn('data-nav="login">${ELIcon(\'store\', 15)}${esc(t(\'btn_try_now\'))}', hp)
        self.assertIn('id="pgOpenDemoBtn" data-nav="login"', hp)

        # P0-2: Multilingual memo richness, native script, Indian grouping & caching
        eo_slk = score_business(get_demo_by_id("sri-lakshmi-kirana"))
        for lang_code in ("en", "hi", "te", "ur"):
            r1 = self.client.post("/api/memo", json={"engine_output": eo_slk, "language": lang_code})
            self.assertEqual(r1.status_code, 200)
            m = r1.json()
            self.assertGreaterEqual(len(m["owner_explanation"]), 120, f"Too short memo for {lang_code}")
            self.assertNotIn("risk_engine.py", m["officer_memo"])
            if lang_code != "en":
                self.assertGreaterEqual(sum(1 for ch in m["owner_explanation"] if ord(ch) > 127), 15)
            t0 = time.time()
            r2 = self.client.post("/api/memo", json={"engine_output": eo_slk, "language": lang_code})
            self.assertEqual(r2.status_code, 200)
            self.assertLess(time.time() - t0, 0.25)

        tr = self.client.get("/static/translations.js").text
        for k in ("nav_how_it_works", "pg_title", "owner_hold_no_offer_title", "mgr_pending_verify_banner", "help_owner_q1"):
            self.assertIn(k, tr)

        # P0-3: Public /health minimal liveness; /api/admin/health strictly Admin-only
        self.assertEqual(self.client.get("/health").json(), {"status": "ok"})
        self.assertEqual(self.client.get("/api/admin/health").status_code, 401)
        self.assertEqual(self.client.get("/api/admin/health", headers=mhdr).status_code, 403)
        self.assertEqual(self.client.get("/api/admin/health", headers=ahdr).status_code, 200)

        # P0-4: Personal Google accounts without a business are excluded; with business are masked
        app_mod.store.upsert_user({
            "uid": "qa-pers-nobiz", "display_name": "SharathChandra Kondru",
            "email": "kondrusharathchandra@gmail.com", "role": "business_owner",
            "provider": "google", "is_synthetic": False, "is_demo": False,
        })
        app_mod.store.upsert_user({
            "uid": "qa-pers-biz", "display_name": "Sharath Test",
            "email": "sharathtest99@gmail.com", "role": "business_owner",
            "business_name": "Test Kirana Store",
            "provider": "google", "is_synthetic": False, "is_demo": False,
        })
        owners_resp = self.client.get("/api/admin/owners?limit=50", headers=ahdr).json()["owners"]
        owners_blob = json.dumps(owners_resp)
        self.assertNotIn("SharathChandra", owners_blob)
        self.assertNotIn("kondrusharathchandra@gmail.com", owners_blob)
        biz_row = next((o for o in owners_resp if o.get("uid") == "qa-pers-biz"), None)
        self.assertIsNotNone(biz_row)
        self.assertIn("•••", biz_row["display_name"])
        self.assertIn("•••@gmail.com", biz_row["email"])

        # P0-5: Self-asserted Bank Manager signup gets PENDING_VERIFICATION and cannot record decisions
        pm_reg = self.client.post("/api/auth/signup/manager", json={
            "full_name": "Unverified Officer", "email": "unverified.mgr@testbank.in",
            "password": "password123", "bank_name": "Test Bank", "branch": "Main",
            "city": "Hyderabad", "employee_id": "TB-999", "manager_role": "loan_officer", "mobile": "9998887776",
        })
        self.assertEqual(pm_reg.status_code, 200)
        self.assertEqual(pm_reg.json()["user"]["verification_status"], "PENDING_VERIFICATION")
        pm_hdr = {"Authorization": f"Bearer {pm_reg.json()['token']}"}
        self.assertEqual(
            self.client.post("/api/applications/sri-lakshmi-kirana/decision", headers=pm_hdr, json={"decision": "APPROVED", "reason": "Self test"}).status_code,
            403,
        )

        # P1-1..P1-13: Totals parity, Ravi searchable, deduplication, UI guards, avatar gender, tour start
        ps = self.client.get("/api/public/stats").json()
        ao = self.client.get("/api/admin/overview", headers=ahdr).json()
        ma = self.client.get("/api/manager/analytics", headers=mhdr).json()
        self.assertEqual(ps["total_applications"], ao["kpis"]["total_applications"])
        self.assertEqual(ps["total_applications"], ma["kpis"]["total_applications"])
        self.assertEqual(ps["eligible_and_approved"], ao["status_breakdown"]["APPROVED"] + ao["status_breakdown"]["CONDITIONAL"])
        self.assertEqual(ps["eligible_and_approved"], ma["status_breakdown"]["APPROVED"] + ma["status_breakdown"]["CONDITIONAL"])

        ravi_owners = self.client.get("/api/admin/owners?q=Ravi&limit=10", headers=ahdr).json()["owners"]
        self.assertTrue(any("Ravi Kumar" in o.get("display_name", "") and "Ravi Traders" in (o.get("business_name") or "") for o in ravi_owners))

        all_own = self.client.get("/api/admin/owners?limit=25", headers=ahdr).json()["owners"]
        lakshmi_dups = [o for o in all_own if o.get("display_name") == "Lakshmi Narayana Rao" and o.get("business_name") == "Sri Lakshmi Kirana"]
        self.assertLessEqual(len(lakshmi_dups), 1)

        people = ao["loan_requesting_people"]
        self.assertEqual(sum(1 for p in people if p["business_name"] == "Sri Lakshmi Kirana"), 1)
        self.assertEqual(sum(1 for p in people if p["business_name"] == "QuickDeals Wholesale"), 1)

        js = self.client.get("/static/app.js").text
        p6 = self.client.get("/static/phase6_ui.js").text
        av = self.client.get("/static/avatars.js").text
        tr_js = self.client.get("/static/tour.js").text
        for tok in ("syncShellBadges", "instantLocalOfficerMemo", "document.addEventListener('change'", "owner_hold_no_offer_title", "sessionSeq", "ver ·"):
            self.assertIn(tok, js)
        self.assertIn("data-counter-id", p6)
        self.assertIn("noReplay", p6)
        self.assertNotIn("Browse 1L Apps", js)
        self.assertNotIn("Open 1L Queue", js)
        self.assertIn("BIZ_PHOTO_MAP", av)
        self.assertIn("lakshmi narayana", av)
        self.assertIn("firstIndexForRole(normalizedRole)", tr_js)
        self.assertIn("easyloan_tour_v2_done", tr_js)

        # Canonical scores invariant
        expected = {
            "sri-lakshmi-kirana": (88, False),
            "ananya-textiles": (68, False),
            "city-mobile-accessories": (64, False),
            "ravi-traders": (41, False),
            "quickdeals-wholesale": (62, True),
        }
        for did, (sc, held) in expected.items():
            res = score_business(get_demo_by_id(did))
            self.assertEqual(res["total_score"], sc)
            self.assertEqual(res["held"], held)

    def test_phase11_45_qa_run6_final_release_readiness(self) -> None:
        """QA Run 6 release checks: totals parity, status merge, audit cap, cache-control, i18n & switcher."""
        from demo_data import get_demo_by_id
        from risk_engine import score_business
        from store import _dedup_live_apps_for_display

        # 1. Status merge & deduplication: APPROVED submission wins over PENDING_REVIEW canonical seed
        sample_dup = [
            {
                "id": "sri-lakshmi-kirana",
                "business_name": "Sri Lakshmi Kirana",
                "owner_email": "demo.owner@easyloan.ai",
                "is_synthetic": True,
                "queue_status": "PENDING_REVIEW",
                "label": "SAMPLE DEMO",
                "manager_decision": None,
                "audit_trail": [{"action": "APPLICATION_SCORED", "actor": "EasyLoan AI", "note": "Scored", "timestamp": "2026-12-28T00:00:00Z"}],
                "engine_output": score_business(get_demo_by_id("sri-lakshmi-kirana")),
            },
            {
                "id": "app-5dfbefc9",
                "business_name": "Sri Lakshmi Kirana",
                "owner_email": "demo.owner@easyloan.ai",
                "is_synthetic": False,
                "queue_status": "APPROVED",
                "label": "OWNER SUBMITTED",
                "manager_decision": {"decision": "APPROVED", "reason": "Phase 3 live E2E verification — clean 6m cash", "decided_at": "2026-12-28T08:53:24Z"},
                "audit_trail": [{"action": "MANAGER_APPROVED", "actor": "Anitha Reddy", "note": "Phase 3 live E2E verification — clean 6m cash", "timestamp": "2026-12-28T08:53:24Z"}],
                "engine_output": score_business(get_demo_by_id("sri-lakshmi-kirana")),
            },
        ]
        merged = _dedup_live_apps_for_display(sample_dup)
        self.assertEqual(len(merged), 1)
        self.assertEqual(merged[0]["id"], "sri-lakshmi-kirana")
        self.assertEqual(merged[0]["queue_status"], "APPROVED")
        self.assertEqual(merged[0]["label"], "Sample Business")
        self.assertNotIn("Phase 3", merged[0]["manager_decision"]["reason"])

        # 2. Totals parity across public stats, admin overview, admin apps, manager analytics, manager queue
        ahdr = {"Authorization": f"Bearer {self.client.post('/api/auth/login', json={'identifier': 'admin@demo.easyloan.ai', 'password': 'demo1234'}).json()['token']}"}
        mhdr = {"Authorization": f"Bearer {self.client.post('/api/auth/login', json={'identifier': 'manager@demo.easyloan.ai', 'password': 'demo1234'}).json()['token']}"}
        ps = self.client.get("/api/public/stats").json()
        ao = self.client.get("/api/admin/overview", headers=ahdr).json()
        aa = self.client.get("/api/admin/applications?limit=25", headers=ahdr).json()
        ma = self.client.get("/api/manager/analytics", headers=mhdr).json()
        mq = self.client.get("/api/manager/queue?limit=25", headers=mhdr).json()
        self.assertEqual(ps["total_applications"], ao["kpis"]["total_applications"])
        self.assertEqual(ps["total_applications"], aa["total"])
        self.assertEqual(ps["total_applications"], ma["kpis"]["total_applications"])
        self.assertEqual(ps["total_applications"], mq["total"])

        # 3. Cache-Control: no-cache on / and /static/*
        self.assertEqual(self.client.get("/").headers.get("cache-control"), "no-cache")
        self.assertEqual(self.client.get("/static/app.js").headers.get("cache-control"), "no-cache")

        # 4. Global language switcher, persistence, role-switch isolation & zero counter lag
        js = self.client.get("/static/app.js").text
        p6 = self.client.get("/static/phase6_ui.js").text
        html = self.client.get("/").text
        self.assertIn("?v=1145", html)
        self.assertIn("applyGlobalLanguage", js)
        self.assertIn("langMenuPopover", js)
        self.assertIn("langSelDirect.onchange", js)
        self.assertIn("langSelDirect.oninput", js)
        self.assertIn("easyloan_active_demo", js)
        self.assertIn("if (inDashboard || _seenCounters.has(key) || noReplay)", p6)
        self.assertIn("(isDemoUser(state.user) && role !== 'owner')", js)
        self.assertIn("isDemoUser(baseUser) && role !== 'owner'", js)

    def test_ga4_gtag_and_spa_page_view(self) -> None:
        """GA4 Measurement ID G-ZMKEWXDP1S sits right after <head> and tracks sanitized SPA page_views."""
        from demo_data import get_demo_by_id
        from risk_engine import score_business

        html = self.client.get("/").text
        head_idx = html.index("<head>")
        after_head = html[head_idx + len("<head>"):head_idx + 400].lstrip()
        self.assertTrue(
            after_head.startswith('<script async src="https://www.googletagmanager.com/gtag/js?id=G-ZMKEWXDP1S"></script>'),
            f"gtag snippet must appear immediately after <head>, got: {after_head[:120]!r}",
        )
        self.assertIn("gtag('config', 'G-ZMKEWXDP1S');", after_head)

        js = self.client.get("/static/app.js").text
        self.assertIn("function trackPageView(", js)
        self.assertIn("window.gtag('event', 'page_view'", js)

        # Canonical demo scores untouched
        expected = {
            "sri-lakshmi-kirana": (88, False),
            "ananya-textiles": (68, False),
            "city-mobile-accessories": (64, False),
            "ravi-traders": (41, False),
            "quickdeals-wholesale": (62, True),
        }
        for did, (sc, held) in expected.items():
            res = score_business(get_demo_by_id(did))
            self.assertEqual(res["total_score"], sc)
            self.assertEqual(res["held"], held)

    def test_ga4_privacy_safe_engagement_events(self) -> None:
        """Verify all 15 GA4 engagement events, strict PII stripping, 1s dedupe, and unchanged scores."""
        import json
        import subprocess
        from demo_data import get_demo_by_id
        from risk_engine import score_business

        js = self.client.get("/static/app.js").text
        hp = self.client.get("/static/phase8_home.js").text
        combined = js + "\n" + hp
        required_events = [
            "demo_login_click",
            "check_eligibility_click",
            "sample_pack_download",
            "sample_pack_test",
            "document_upload_started",
            "document_upload_completed",
            "score_viewed",
            "memo_language_switch",
            "whatif_slider_used",
            "queue_filter_used",
            "inspect_opened",
            "decision_clicked",
            "language_picker_change",
            "faq_opened",
            "outbound_link_click",
        ]
        for ev in required_events:
            self.assertIn(f"'{ev}'", combined, f"Missing GA4 event: {ev}")

        # Run Node sandbox extracting the exact helper block from app.js to prove PII stripping & 1s dedupe
        start = js.index("  const _GA_ALLOWED_EVENTS = new Set([")
        end = js.index("  // ==================== ACTIONS ====================", start)
        snippet = js[start:end] + "\nconst _GA_ALLOWED_ROUTES = new Set(['landing','login','owner','manager','admin','info','404']);\n"
        node_script = (
            "const calls = [];\n"
            "const window = { gtag: (...a) => calls.push(a) };\n"
            + snippet
            + "const ok1 = trackEvent('demo_login_click', { role: 'applicant', email: 'secret@gmail.com', name: 'Ravi Kumar', phone: '9876543210', gstin: '36ABCDE1234F1Z5', pan: 'ABCDE1234F', application_id: 'app-999', search_text: 'kirana', filename: 'my_bank.pdf', amount: 1490000 });\n"
            + "const ok2 = trackEvent('demo_login_click', { role: 'applicant', email: 'other@gmail.com' });\n"
            + "const bad = trackEvent('evil_custom_event', { role: 'applicant' });\n"
            + "const ok3 = trackEvent('memo_language_switch', { language: 'te', email: 'x@y.com' });\n"
            + "const ok4 = trackEvent('queue_filter_used', { filter_type: 'status', search_text: 'secret query' });\n"
            + "const ok5 = trackEvent('decision_clicked', { decision: 'approve', dataset_label: 'demo', application_id: 'app-123' });\n"
            + "const ok6 = trackEvent('sample_pack_test', { pack_slug: 'secret_personal_file.pdf' });\n"
            + "console.log(JSON.stringify({ ok1, ok2, bad, ok3, ok4, ok5, ok6, calls }));\n"
        )
        proc = subprocess.run(["node", "-e", node_script], capture_output=True, text=True, check=True)
        out = json.loads(proc.stdout)
        self.assertTrue(out["ok1"])
        self.assertFalse(out["ok2"], "Duplicate event within 1s must be suppressed")
        self.assertFalse(out["bad"], "Unlisted event name must be rejected")
        blob = json.dumps(out["calls"]).lower()
        for pii in ("secret@gmail.com", "ravi kumar", "9876543210", "36abcde1234f1z5", "abcde1234f", "app-999", "my_bank.pdf", "1490000", "secret query", "app-123", "secret_personal_file.pdf", "x@y.com"):
            self.assertNotIn(pii, blob, f"PII leaked into gtag call: {pii}")
        self.assertEqual(out["calls"][0], ["event", "demo_login_click", {"role": "applicant"}])
        self.assertEqual(out["calls"][1], ["event", "memo_language_switch", {"language": "te"}])
        self.assertEqual(out["calls"][2], ["event", "queue_filter_used", {"filter_type": "status"}])
        self.assertEqual(out["calls"][3], ["event", "decision_clicked", {"decision": "approve", "dataset_label": "demo"}])
        self.assertEqual(out["calls"][4], ["event", "sample_pack_test", {}])

        # Canonical demo scores unchanged
        expected = {
            "sri-lakshmi-kirana": (88, False),
            "ananya-textiles": (68, False),
            "city-mobile-accessories": (64, False),
            "ravi-traders": (41, False),
            "quickdeals-wholesale": (62, True),
        }
        for did, (sc, held) in expected.items():
            res = score_business(get_demo_by_id(did))
            self.assertEqual(res["total_score"], sc)
            self.assertEqual(res["held"], held)

    def test_iphone_mobile_compatibility(self) -> None:
        """Verify iPhone/iOS viewport, safe-area, 16px anti-zoom, slide-over drawer, and unchanged scores."""
        from demo_data import get_demo_by_id
        from risk_engine import score_business

        html = self.client.get("/").text
        css = self.client.get("/static/styles.css").text
        js = self.client.get("/static/app.js").text
        icons = self.client.get("/static/icons.js").text

        self.assertIn("viewport-fit=cover", html)
        self.assertIn("apple-mobile-web-app-capable", html)
        self.assertIn("100dvh", css)
        self.assertIn("safe-area-inset-bottom", css)
        self.assertIn("safe-area-inset-top", css)
        self.assertIn("font-size: 16px !important;", css)
        self.assertIn(".mobile-menu-btn", css)
        self.assertIn(".sidebar.mobile-open", css)
        self.assertIn("mobileMenuBtn", js)
        self.assertIn("mobileSideBackdrop", js)
        self.assertIn("'menu':", icons)
        self.assertIn("#adminAppsResults table { min-width: 880px; }", css)
        self.assertIn("#mqResults table { min-width: 820px; }", css)
        self.assertIn(".decisions-table { min-width: 760px; }", css)
        self.assertIn(".table-wrap th { white-space: nowrap;", css)

        # Canonical demo scores untouched
        expected = {
            "sri-lakshmi-kirana": (88, False),
            "ananya-textiles": (68, False),
            "city-mobile-accessories": (64, False),
            "ravi-traders": (41, False),
            "quickdeals-wholesale": (62, True),
        }
        for did, (sc, held) in expected.items():
            res = score_business(get_demo_by_id(did))
            self.assertEqual(res["total_score"], sc)
            self.assertEqual(res["held"], held)


if __name__ == "__main__":
    unittest.main()