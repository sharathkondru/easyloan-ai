/* EasyLoan AI — Phase 4 Full Design System Application Controller
 * Screens: Landing, Split Login, Owner Sidebar Dashboard, Manager Sidebar Dashboard + Slide-Over Drawer
 */
(function () {
  const TOKEN_KEY = 'easyloan_token';
  const USER_KEY = 'easyloan_user';

  const state = {
    route: 'landing',         // landing | login | owner | manager
    subTab: 'overview',       // owner: overview|application|documents|samples|settings ; manager: analytics|queue|decisions|settings
    lang: 'en',
    search: '',
    health: null,
    authConfig: null,
    analytics: null,
    token: localStorage.getItem(TOKEN_KEY) || null,
    user: JSON.parse(localStorage.getItem(USER_KEY) || 'null'),
    loginRole: 'business_owner',
    demos: [],
    samples: [],
    activeDemoId: 'sri-lakshmi-kirana',
    activeBusinessData: null,
    currentResult: null,
    memo: null,
    memoTab: 'owner',
    selectedFiles: [],
    extractStage: 0,          // 0 idle, 1 reading, 2 extracting, 3 scored
    ownerApps: [],
    managerApps: [],
    decisions: [],
    queueFilter: 'ALL',
    drawerApp: null,
    drawerTab: 'factors',     // factors | docs | memo
    drawerMemo: null,
    avatarMenuOpen: false,
  };

  function t(key) {
    const d = (window.EASYLOAN_I18N && window.EASYLOAN_I18N[state.lang]) || {};
    const en = (window.EASYLOAN_I18N && window.EASYLOAN_I18N.en) || {};
    return d[key] || en[key] || key;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtINR(n) {
    const v = Math.round(Number(n || 0));
    if (v >= 100000) return `Rs ${(v / 100000).toFixed(1)} lakh`;
    return `Rs ${v.toLocaleString('en-IN')}`;
  }

  function authHeaders(extra = {}) {
    const h = { ...extra };
    if (state.token) h.Authorization = `Bearer ${state.token}`;
    return h;
  }

  function toast(msg, isError = false) {
    const stack = document.getElementById('toastStack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' error' : '');
    el.innerHTML = `${ELIcon(isError ? 'alert-triangle' : 'check-circle', 16)}<span>${esc(msg)}</span>`;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 4200);
  }

  function saveSession(token, user) {
    state.token = token;
    state.user = user;
    if (token && user) {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }

  function applyDirAndLang() {
    const meta = (window.EASYLOAN_LANGUAGES || []).find((l) => l.code === state.lang) || { dir: 'ltr' };
    document.documentElement.lang = state.lang;
    document.documentElement.dir = meta.dir || 'ltr';
  }

  function brandMark() {
    return `
      <span class="brand" data-nav="landing" tabindex="0" role="button" aria-label="EasyLoan AI Home">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="26" height="26" rx="8" fill="#141414"/>
          <path d="M15.8 5.5L8.5 15.2H13.7L12.2 22.5L19.5 12.8H14.3L15.8 5.5Z" fill="#C7302B"/>
        </svg>
        <span class="brand-name">EasyLoan <span>AI</span></span>
      </span>`;
  }

  function langPickerHTML() {
    const opts = (window.EASYLOAN_LANGUAGES || [])
      .map((l) => `<option value="${l.code}" ${l.code === state.lang ? 'selected' : ''}>${esc(l.native)}</option>`)
      .join('');
    return `
      <label class="lang-select-wrap" aria-label="Select Indian language">
        ${ELIcon('languages', 15)}
        <select id="globalLangSelect">${opts}</select>
      </label>`;
  }

  function modeChipHTML() {
    if (!state.health) return `<span class="chip"><span class="pill-dot"></span>${esc(t('mode_checking'))}</span>`;
    if (state.health.gemini_configured) {
      return `<span class="chip live"><span class="pill-dot"></span>${esc(t('mode_live'))} · ${esc(state.health.gemini_model)}</span>`;
    }
    return `<span class="chip"><span class="pill-dot"></span>${esc(t('mode_demo'))}</span>`;
  }

  function statusChip(st) {
    const s = String(st || '').toUpperCase();
    if (s === 'APPROVED' || s === 'VERIFIED') return `<span class="chip chip-green">${ELIcon('check-circle', 13)}${esc(s)}</span>`;
    if (s === 'HOLD' || s === 'REJECTED' || s === 'DECLINED' || s === 'MISSING') return `<span class="chip chip-red">${ELIcon('alert-triangle', 13)}${esc(s)}</span>`;
    return `<span class="chip chip-amber">${ELIcon('clock', 13)}${esc(s || 'PENDING')}</span>`;
  }

  function miniSparkline(values, color = '#141414') {
    const max = Math.max(1, ...values);
    const pts = values.map((v, i) => `${(i * 56) / Math.max(1, values.length - 1)},${26 - (v / max) * 20}`).join(' ');
    return `<svg width="60" height="30" viewBox="0 0 60 30" fill="none" aria-hidden="true"><polyline points="${pts}" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function miniScoreRing(score, held) {
    const c = 2 * Math.PI * 22;
    const off = c * (1 - Math.max(0, Math.min(100, Number(score || 0))) / 100);
    const stroke = held ? '#C7302B' : '#141414';
    return `
      <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="28" r="22" fill="none" stroke="#ECE9E2" stroke-width="5"/>
        <circle cx="28" cy="28" r="22" fill="none" stroke="${stroke}" stroke-width="5" stroke-linecap="round"
                stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 28 28)"/>
        <text x="28" y="32" text-anchor="middle" font-size="13" font-weight="700" fill="#141414">${esc(score)}</text>
      </svg>`;
  }

  function factorIcon(key) {
    const map = {
      cashflow_stability: 'gauge',
      repayment_capacity: 'wallet',
      customer_concentration: 'users',
      banking_discipline: 'landmark',
      documentation_integrity: 'shield-check',
    };
    return ELIcon(map[key] || 'file-text', 16);
  }

  function formatFactorMetrics(f) {
    const m = f.metrics || {};
    switch (f.key) {
      case 'cashflow_stability': return `CV ${m.inflow_volatility_cv} · ${m.positive_cashflow_months}/${m.months_analyzed} surplus months`;
      case 'repayment_capacity': return `Inflow ${fmtINR(m.avg_monthly_inflow)} · Outflow ${fmtINR(m.avg_monthly_outflow)} · EMI ${fmtINR(m.existing_monthly_emi)} · Surplus ${fmtINR(m.verified_monthly_surplus)}`;
      case 'customer_concentration': return `Top 1: ${m.top_customer_share_pct}% · Top 3: ${m.top_3_customers_share_pct}%`;
      case 'banking_discipline': return `Bounces (6m): ${m.cheque_bounces_6m} · Avg Balance: ${fmtINR(m.avg_monthly_balance)}`;
      case 'documentation_integrity': return `GST ${fmtINR(m.gst_sales_annual)} vs Bank ${fmtINR(m.bank_deposits_annual)} · Gap ${Math.round(m.gst_bank_mismatch_pct)}% · ${m.docs_submitted_count}/3 docs`;
      default: return '';
    }
  }

  function riskDonutHTML(riskMix) {
    const entries = [
      { key: 'LOW', label: 'Low Risk', color: '#141414', val: Number(riskMix.LOW || 0) },
      { key: 'MEDIUM', label: 'Medium Risk', color: '#5C5954', val: Number(riskMix.MEDIUM || 0) },
      { key: 'HIGH', label: 'High Risk', color: '#B0A99F', val: Number(riskMix.HIGH || 0) },
      { key: 'HOLD', label: 'Hold / Flagged', color: '#C7302B', val: Number(riskMix.HOLD || 0) + Number(riskMix.VERY_HIGH || 0) },
    ];
    const total = Math.max(1, entries.reduce((s, e) => s + e.val, 0));
    const circ = 2 * Math.PI * 52;
    let offset = 0;
    const segs = entries.map((e) => {
      const len = (e.val / total) * circ;
      const seg = `<circle cx="68" cy="68" r="52" fill="none" stroke="${e.color}" stroke-width="16" stroke-dasharray="${len.toFixed(2)} ${(circ - len).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 68 68)"/>`;
      offset += len;
      return seg;
    }).join('');
    const legend = entries.map((e) => `
      <div class="legend-item">
        <span><span class="legend-dot" style="background:${e.color};"></span>${esc(e.label)}</span>
        <strong>${e.val}</strong>
      </div>`).join('');
    return `
      <div class="donut-wrap">
        <svg width="136" height="136" viewBox="0 0 136 136" aria-label="Portfolio Risk Mix Donut">
          <circle cx="68" cy="68" r="52" fill="none" stroke="#ECE9E2" stroke-width="16"/>
          ${segs}
          <text x="68" y="65" text-anchor="middle" font-size="22" font-weight="700" fill="#141414">${total}</text>
          <text x="68" y="82" text-anchor="middle" font-size="10.5" fill="#5C5954">MSMEs</text>
        </svg>
        <div class="donut-legend">${legend}</div>
      </div>`;
  }

  function barListHTML(obj, fmt, redKeys = []) {
    const entries = Object.entries(obj || {});
    if (!entries.length) return `<div class="card-sub">No records yet.</div>`;
    const max = Math.max(1, ...entries.map(([, v]) => Number(v || 0)));
    return entries.map(([k, v]) => `
      <div class="chart-row">
        <span class="chart-lbl">${esc(k)}</span>
        <div class="chart-track"><div class="chart-fill ${redKeys.includes(k) ? 'red' : ''}" style="width:${(Number(v || 0) / max) * 100}%"></div></div>
        <span class="chart-val">${esc(fmt ? fmt(v) : v)}</span>
      </div>`).join('');
  }

  // ==================== 1. LANDING VIEW ====================
  function renderLanding() {
    const totalApps = (state.analytics && state.analytics.total_received) || (state.health && state.health.persistence && state.health.persistence.applications_count) || 12;
    const sampleCards = state.samples.map((s) => `
      <div class="sample-card">
        <div class="demo-head">
          <strong class="demo-title">${esc(s.title)}</strong>
          <span class="chip ${s.expected_status === 'HOLD' ? 'chip-red' : 'chip-green'}">${s.expected_score}/100</span>
        </div>
        <div class="demo-sub">${esc(s.filename)} · ${esc(s.expected_offer)}</div>
        <div style="display:flex;gap:8px;margin-top:auto;padding-top:6px;">
          <a class="btn btn-outline btn-sm" href="${esc(s.download_url)}" download="${esc(s.filename)}">${ELIcon('download', 14)}${esc(t('btn_download'))}</a>
          <button type="button" class="btn btn-sm" data-run-sample="${esc(s.filename)}">${ELIcon('scan-line', 14)}${esc(t('btn_test_sample'))}</button>
        </div>
      </div>`).join('');

    return `
      <header class="pub-header">
        <div class="pub-header-inner">
          ${brandMark()}
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            ${langPickerHTML()}
            ${modeChipHTML()}
            <button type="button" class="btn btn-outline btn-sm" data-nav="login">${ELIcon('users', 15)}${esc(t('btn_signin'))}</button>
          </div>
        </div>
      </header>

      <section class="hero-wash">
        <div class="landing-wrap">
          <div class="hero-grid">
            <div>
              <div class="eyebrow">${esc(t('landing_eyebrow'))}</div>
              <h1 class="hero-title">${esc(t('hero_headline'))}</h1>
              <p class="hero-desc">${esc(t('hero_sub'))}</p>
              <div class="hero-ctas">
                <button type="button" class="btn btn-accent" data-demo="business_owner">${ELIcon('store', 17)}${esc(t('btn_demo_owner'))}</button>
                <button type="button" class="btn" data-demo="bank_manager">${ELIcon('landmark', 17)}${esc(t('btn_demo_manager'))}</button>
                <button type="button" class="btn btn-outline" data-nav="login">${esc(t('btn_signin'))}${ELIcon('arrow-right', 15)}</button>
              </div>
              <p class="hero-note">${esc(t('hero_note'))}</p>
            </div>
            <div>${ELIllustrations.kiranaHero()}</div>
          </div>
        </div>
      </section>

      <div class="landing-wrap">
        <section class="section-pad">
          <div class="story-3">
            <article class="story-card">
              <div class="story-step">01 / PROBLEM</div>
              <h3>${esc(t('beat1_title'))}</h3>
              <p>${esc(t('beat1_desc'))}</p>
            </article>
            <article class="story-card">
              <div class="story-step">02 / SOLUTION</div>
              <h3>${esc(t('beat2_title'))}</h3>
              <p>${esc(t('beat2_desc'))}</p>
            </article>
            <article class="story-card">
              <div class="story-step">03 / IMPACT</div>
              <h3>${esc(t('beat3_title'))}</h3>
              <p>${esc(t('beat3_desc'))}</p>
            </article>
          </div>
          <div class="source-strip">${esc(t('source_line'))}</div>

          <div class="live-stats">
            <div class="stat-tile"><strong>Rs 30L Cr</strong><span>${esc(t('stat_gap'))}</span></div>
            <div class="stat-tile"><strong>~33%</strong><span>${esc(t('stat_trade'))}</span></div>
            <div class="stat-tile"><strong>13</strong><span>${esc(t('stat_langs'))}</span></div>
            <div class="stat-tile"><strong>${totalApps} MSMEs</strong><span>${esc(t('stat_apps'))}</span></div>
          </div>
        </section>

        <section class="section-pad" style="padding-top:8px;">
          <div class="card-head">
            <div>
              <h2 class="card-title">${ELIcon('file-text', 18)}${esc(t('step_samples'))}</h2>
              <p class="card-sub">${esc(t('samples_sub'))}</p>
            </div>
          </div>
          <div class="sample-3">${sampleCards}</div>
        </section>

        <footer class="pub-footer">
          <span>${esc(t('source_line'))}</span>
          <span>${esc(t('footer_note'))}</span>
        </footer>
      </div>`;
  }

  // ==================== 2. SPLIT-SCREEN LOGIN ====================
  function renderLogin() {
    const fbNote = state.authConfig && state.authConfig.firebase_setup_note ? `<p class="card-sub" style="margin-top:12px;">${esc(state.authConfig.firebase_setup_note)}</p>` : '';
    return `
      <div class="login-screen">
        <aside class="login-left">
          <div>
            ${brandMark()}
            <h1>${esc(t('login_left_title'))}</h1>
            <p>${esc(t('login_left_sub'))}</p>
          </div>
          <div style="display:flex;justify-content:center;">${ELIllustrations.loginBrand()}</div>
          <div class="source-strip" style="margin-top:0;background:#fff;">${esc(t('source_line'))}</div>
        </aside>

        <main class="login-right">
          <div class="login-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
              <button type="button" class="btn btn-ghost btn-sm" data-nav="landing">${ELIcon('home', 14)}${esc(t('nav_home'))}</button>
              ${langPickerHTML()}
            </div>
            <h2>${esc(t('login_title'))}</h2>
            <p class="sub">${esc(t('login_sub'))}</p>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;">
              <button type="button" class="btn btn-accent" data-demo="business_owner">${ELIcon('store', 15)}${esc(t('btn_demo_owner'))}</button>
              <button type="button" class="btn" data-demo="bank_manager">${ELIcon('landmark', 15)}${esc(t('btn_demo_manager'))}</button>
            </div>

            <button type="button" class="btn btn-outline btn-full" id="googleLoginBtn">
              ${ELIcon('shield-check', 16)}${esc(t('login_google'))}
            </button>

            <div class="divider">${esc(t('login_or'))}</div>

            <form id="loginForm" style="display:flex;flex-direction:column;gap:10px;">
              <div class="kpi-label" style="margin-bottom:0;">${esc(t('login_role_lbl'))}</div>
              <div class="role-cards" role="radiogroup" aria-label="Role selector">
                <button type="button" class="role-card ${state.loginRole === 'business_owner' ? 'active' : ''}" data-pick-role="business_owner">
                  ${ELAvatar('business_owner', 40, 'Business Owner')}
                  <strong>${esc(t('role_owner_title'))}</strong>
                  <small>${esc(t('role_owner_desc'))}</small>
                </button>
                <button type="button" class="role-card ${state.loginRole === 'bank_manager' ? 'active' : ''}" data-pick-role="bank_manager">
                  ${ELAvatar('bank_manager', 40, 'Bank Manager')}
                  <strong>${esc(t('role_mgr_title'))}</strong>
                  <small>${esc(t('role_mgr_desc'))}</small>
                </button>
              </div>
              <input class="input" id="loginName" type="text" placeholder="${esc(t('login_name_ph'))}" aria-label="Full name" />
              <input class="input" id="loginEmail" type="email" required placeholder="${esc(t('login_email_ph'))}" aria-label="Email address" />
              <input class="input" id="loginPass" type="password" required minlength="6" placeholder="${esc(t('login_pass_ph'))}" aria-label="Password" />
              <button type="submit" class="btn btn-full" style="margin-top:4px;">${esc(t('login_submit'))}</button>
            </form>
            ${fbNote}
          </div>
        </main>
      </div>`;
  }

  // ==================== SHARED DASHBOARD SHELL ====================
  function renderShell(role, navItems, bodyHTML) {
    const user = state.user || {
      uid: role === 'manager' ? 'demo-manager' : 'demo-owner',
      display_name: role === 'manager' ? 'Demo Bank Manager' : 'Demo Business Owner',
      email: role === 'manager' ? 'demo.manager@easyloan.ai' : 'demo.owner@easyloan.ai',
      role: role === 'manager' ? 'bank_manager' : 'business_owner',
      is_demo: true,
    };
    const avatarKey = role === 'manager' ? 'bank_manager' : 'business_owner';

    const sideButtons = navItems.map((it) => `
      <button type="button" class="side-item ${state.subTab === it.id ? 'active' : ''}" data-subtab="${it.id}">
        ${ELIcon(it.icon, 18)}<span>${esc(t(it.labelKey))}</span>
      </button>`).join('');

    const bottomButtons = navItems.slice(0, 5).map((it) => `
      <button type="button" class="${state.subTab === it.id ? 'active' : ''}" data-subtab="${it.id}" aria-label="${esc(t(it.labelKey))}">
        ${ELIcon(it.icon, 18)}<span>${esc(t(it.labelKey))}</span>
      </button>`).join('');

    const menuHTML = state.avatarMenuOpen ? `
      <div class="avatar-menu" role="menu">
        <div class="avatar-menu-head">
          <strong>${esc(user.display_name || user.email)}</strong>
          <small>${esc(user.email)}</small>
        </div>
        <button type="button" class="menu-item" data-demo="business_owner">${ELIcon('store', 15)}${esc(t('btn_demo_owner'))}</button>
        <button type="button" class="menu-item" data-demo="bank_manager">${ELIcon('landmark', 15)}${esc(t('btn_demo_manager'))}</button>
        <button type="button" class="menu-item" data-subtab="settings">${ELIcon('settings', 15)}${esc(t('nav_settings'))}</button>
        <button type="button" class="menu-item" id="menuSignOut">${ELIcon('log-out', 15)}${esc(t('btn_signout'))}</button>
      </div>` : '';

    return `
      <div class="app-shell">
        <aside class="sidebar" aria-label="Sidebar navigation">
          <div style="padding:4px 8px;">${brandMark()}</div>
          <div class="sidebar-profile">
            ${ELAvatar(avatarKey, 40, user.display_name)}
            <div style="min-width:0;">
              <strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(user.display_name)}</strong>
              <span>${role === 'manager' ? esc(t('role_mgr_title')) : esc(t('role_owner_title'))}</span>
            </div>
          </div>
          <nav class="side-nav">${sideButtons}</nav>
          <div style="border-top:1px solid var(--border);padding-top:12px;display:flex;flex-direction:column;gap:4px;">
            <button type="button" class="side-item" data-demo="${role === 'manager' ? 'business_owner' : 'bank_manager'}">
              ${ELIcon(role === 'manager' ? 'store' : 'landmark', 17)}
              <span>${role === 'manager' ? esc(t('btn_demo_owner')) : esc(t('btn_demo_manager'))}</span>
            </button>
            <button type="button" class="side-item" id="sideSignOut">${ELIcon('log-out', 17)}<span>${esc(t('btn_signout'))}</span></button>
          </div>
        </aside>

        <div class="main-col">
          <header class="topbar">
            <div class="search-box">
              ${ELIcon('search', 16)}
              <input id="topbarSearch" type="search" value="${esc(state.search)}" placeholder="${esc(t('search_ph'))}" aria-label="Search" />
            </div>
            <div class="topbar-right">
              ${langPickerHTML()}
              ${modeChipHTML()}
              <button type="button" class="avatar-btn" id="avatarMenuBtn" aria-label="Account menu" aria-expanded="${state.avatarMenuOpen}">
                ${ELAvatar(avatarKey, 34, user.display_name)}
              </button>
              ${menuHTML}
            </div>
          </header>

          <main class="dash-content">${bodyHTML}</main>
        </div>

        <nav class="mobile-nav" aria-label="Mobile navigation">${bottomButtons}</nav>
      </div>`;
  }

  // ==================== 3. OWNER DASHBOARD SCREENS ====================
  function renderOwnerBody() {
    if (state.subTab === 'application') return renderOwnerApplication();
    if (state.subTab === 'documents') return renderOwnerDocuments();
    if (state.subTab === 'samples') return renderOwnerSamples();
    if (state.subTab === 'settings') return renderSettings('owner');
    return renderOwnerOverview();
  }

  function renderOwnerOverview() {
    const res = state.currentResult;
    const rec = res && res.loan_recommendation;
    const chk = res && res.checklist;
    const q = state.search.trim().toLowerCase();
    const visibleDemos = state.demos.filter((d) => !q || `${d.business_name} ${d.sector} ${d.location}`.toLowerCase().includes(q));

    const kpiRow = res ? `
      <div class="kpi-4">
        <div class="kpi-card">
          <div>
            <div class="kpi-label">${esc(t('kpi_score'))}</div>
            <div class="kpi-num ${res.held ? 'accent' : ''}">${res.total_score}/100</div>
            <div class="kpi-sub">${esc(res.risk_band)} Risk</div>
          </div>
          ${miniScoreRing(res.total_score, res.held)}
        </div>
        <div class="kpi-card">
          <div>
            <div class="kpi-label">${esc(t('kpi_loan'))}</div>
            <div class="kpi-num">${rec ? esc(rec.recommended_amount_display) : 'Held / None'}</div>
            <div class="kpi-sub">${rec ? `${rec.tenure_months}m · ${rec.annual_interest_rate_pct}% p.a.` : `Gap ${Math.round(res.gst_bank_mismatch_pct)}%`}</div>
          </div>
          ${miniSparkline([12, 18, 16, 22, 24, 28], res.held ? '#C7302B' : '#141414')}
        </div>
        <div class="kpi-card">
          <div>
            <div class="kpi-label">${esc(t('kpi_docs'))}</div>
            <div class="kpi-num">${chk ? chk.readiness_pct : 0}%</div>
            <div class="kpi-sub">${chk ? `${chk.verified_count}/${chk.total_documents} verified` : '—'}</div>
          </div>
          ${ELIcon('clipboard-check', 24)}
        </div>
        <div class="kpi-card">
          <div>
            <div class="kpi-label">${esc(t('kpi_status'))}</div>
            <div style="margin-top:6px;">${statusChip(res.held ? 'HOLD' : res.status)}</div>
            <div class="kpi-sub">${esc(res.business_name)}</div>
          </div>
          ${ELAvatar(state.activeDemoId || res.business_name, 42, res.business_name)}
        </div>
      </div>` : `<div class="kpi-4">${Array(4).fill('<div class="kpi-card"><div class="skeleton" style="width:100%;height:48px;"></div></div>').join('')}</div>`;

    const demoCards = visibleDemos.map((d) => {
      const p = d.preview;
      return `
        <button type="button" class="demo-card ${state.activeDemoId === d.id ? 'active' : ''}" data-select-demo="${esc(d.id)}">
          <div class="demo-head">
            ${ELAvatar(d.id, 38, d.owner_name || d.business_name)}
            <span class="chip ${p.held ? 'chip-red' : 'chip-green'}">${p.total_score}/100</span>
          </div>
          <div>
            <div class="demo-title">${esc(d.business_name)}</div>
            <div class="demo-sub">${esc(d.sector)} · ${esc(d.location)}</div>
          </div>
          <div class="demo-foot" style="color:${p.held ? 'var(--accent)' : 'var(--text)'};">
            ${p.held ? `HELD · ${Math.round(p.gst_bank_mismatch_pct)}% gap` : (p.loan_recommendation ? `${p.loan_recommendation.recommended_amount_display} / ${p.loan_recommendation.tenure_months}m` : p.status)}
          </div>
        </button>`;
    }).join('');

    const stepperHTML = state.extractStage > 0 ? `
      <div class="stepper">
        <span class="step-pill ${state.extractStage > 1 ? 'done' : 'active'}">${ELIcon('file-text', 13)}1. Reading PDF</span>
        <span class="step-pill ${state.extractStage > 2 ? 'done' : (state.extractStage === 2 ? 'active' : '')}">${ELIcon('scan-line', 13)}2. Gemini Cited Extraction</span>
        <span class="step-pill ${state.extractStage === 3 ? 'done' : ''}">${ELIcon('shield-check', 13)}3. Python 0-100 Score</span>
      </div>` : '';

    const factorRows = res ? (res.factors || []).map((f) => {
      const pct = Math.max(0, Math.min(100, (f.score / f.max_score) * 100));
      const red = res.held && f.key === 'documentation_integrity';
      return `
        <div class="factor-row">
          <div class="factor-top">
            <span class="factor-name">${factorIcon(f.key)}${esc(f.label)}</span>
            <strong>${f.score} / ${f.max_score}</strong>
          </div>
          <div class="bar-bg"><div class="bar-fg ${red ? 'red' : ''}" style="width:${pct}%"></div></div>
          <div class="factor-meta">
            <span>${esc(formatFactorMetrics(f))}</span>
            <span class="src-badge">${esc(f.source_page || '—')}</span>
          </div>
        </div>`;
    }).join('') : '';

    const offerDetail = res ? (res.held ? `
      <div class="hold-alert">
        <strong>HOLD for Verification — No Loan Offer Issued</strong>
        ${esc(res.decision_summary)}
      </div>` : (rec ? `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div class="stat-tile" style="padding:14px;"><span>Recommended Offer</span><strong style="font-size:20px;">${esc(rec.recommended_amount_display)}</strong></div>
        <div class="stat-tile" style="padding:14px;"><span>Tenure & Rate</span><strong style="font-size:20px;">${rec.tenure_months}m @ ${rec.annual_interest_rate_pct}%</strong></div>
        <div class="stat-tile" style="padding:14px;"><span>Est. Monthly EMI</span><strong style="font-size:18px;">${esc(fmtINR(rec.estimated_monthly_emi))}</strong></div>
        <div class="stat-tile" style="padding:14px;"><span>Verified Surplus</span><strong style="font-size:18px;">${esc(fmtINR(rec.verified_monthly_surplus))}</strong></div>
      </div>` : `<p class="card-sub">${esc(res.decision_summary)}</p>`)) : '';

    const quickLangs = ['en', 'hi', 'te', 'ta', 'ur'].map((code) => {
      const m = window.EASYLOAN_LANGUAGES.find((l) => l.code === code);
      return `<button type="button" class="${state.lang === code ? 'active' : ''}" data-quick-lang="${code}">${esc(m ? m.native : code)}</button>`;
    }).join('');

    const memoText = state.memo
      ? (state.memoTab === 'officer'
          ? state.memo.officer_memo
          : (state.memo.owner_explanation || (state.memo.owner_explanations || {})[state.lang] || (state.memo.owner_explanations || {}).en || ''))
      : '';

    return `
      <div class="page-head">
        <div>
          <h1>${esc(t('nav_overview'))}</h1>
          <p>${esc(t('step_demos'))} · Upload statements or pick a synthetic MSME</p>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-subtab="samples">${ELIcon('download', 14)}${esc(t('nav_samples'))}</button>
      </div>

      ${kpiRow}

      <div class="card" style="padding:18px 20px;">
        <div class="upload-zone" id="uploadZone" role="button" tabindex="0" aria-label="Upload financial documents">
          <input type="file" id="ownerFileInput" multiple accept=".pdf,.csv,.json,.txt" hidden />
          <div style="display:flex;align-items:center;gap:14px;">
            <div class="upload-icon-box">${ELIcon('upload', 22)}</div>
            <div>
              <div style="font-weight:700;font-size:14px;">${esc(t('upload_title'))}</div>
              <div class="card-sub">${esc(t('upload_sub'))}</div>
              <div class="file-chips">${state.selectedFiles.map((f) => `<span class="chip">${esc(f.name)}</span>`).join('')}</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="chooseFilesBtn">${esc(t('btn_choose'))}</button>
            <button type="button" class="btn btn-accent btn-sm" id="runExtractBtn" ${state.selectedFiles.length ? '' : 'disabled'}>${ELIcon('scan-line', 15)}${esc(t('btn_analyze'))}</button>
          </div>
        </div>
        ${stepperHTML}
      </div>

      <div class="demo-5">${demoCards}</div>

      ${res ? `
      <div class="grid-main-side">
        <div class="card">
          <div class="card-head">
            <div style="display:flex;align-items:center;gap:10px;">
              ${ELAvatar(state.activeDemoId || res.business_name, 44, res.business_name)}
              <div>
                <h2 class="card-title">${esc(res.business_name)}</h2>
                <p class="card-sub">${esc(res.sector)} · ${esc(res.location)}</p>
              </div>
            </div>
          </div>
          ${offerDetail}
          ${(res.flags || []).length ? `<div style="margin-top:12px;display:flex;flex-direction:column;gap:6px;">${res.flags.map((fl) => `<div class="hold-alert">${esc(fl)}</div>`).join('')}</div>` : ''}
          <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border);">
            <div class="kpi-label">${esc(t('submit_title'))}</div>
            <input class="input" id="ownerSubmitNote" placeholder="${esc(t('submit_note_ph'))}" style="margin:6px 0 10px;" />
            <button type="button" class="btn btn-accent btn-full" id="ownerSubmitBtn">${ELIcon('clipboard-check', 16)}${esc(t('btn_submit'))}</button>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">${ELIcon('gauge', 18)}${esc(t('factors_title'))}</h2>
              <p class="card-sub">${esc(t('factors_sub'))}</p>
            </div>
            <span class="chip ${res.held ? 'chip-red' : ''}">${esc(t('mismatch_lbl'))}: ${Math.round(res.gst_bank_mismatch_pct)}%</span>
          </div>
          ${factorRows}
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">${ELIcon('languages', 18)}${esc(t('memo_title'))}</h2>
            <p class="card-sub">${esc(t('memo_sub'))}</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <div class="segmented">
              <button type="button" class="${state.memoTab === 'owner' ? 'active' : ''}" data-memo-tab="owner">${esc(t('tab_owner'))}</button>
              <button type="button" class="${state.memoTab === 'officer' ? 'active' : ''}" data-memo-tab="officer">${esc(t('tab_officer'))}</button>
            </div>
            <div class="segmented">${quickLangs}</div>
            <button type="button" class="btn btn-outline btn-sm" id="regenMemoBtn">${ELIcon('refresh-cw', 13)}${esc(t('btn_regen'))}</button>
          </div>
        </div>
        <div class="memo-box" dir="${state.memoTab === 'owner' && state.lang === 'ur' ? 'rtl' : 'ltr'}">${state.memo ? esc(memoText) : '<div class="skeleton" style="width:78%;margin-bottom:8px;"></div><div class="skeleton" style="width:94%;"></div>'}</div>
      </div>` : ''}
    `;
  }

  function renderOwnerApplication() {
    const apps = state.ownerApps;
    if (!apps.length) {
      return `
        <div class="page-head">
          <div><h1>${esc(t('timeline_title'))}</h1><p>${esc(t('timeline_sub'))}</p></div>
          <button type="button" class="btn btn-accent btn-sm" data-subtab="overview">${ELIcon('store', 14)}${esc(t('nav_overview'))}</button>
        </div>
        <div class="empty-box">
          ${ELIllustrations.emptyState()}
          <strong>${esc(t('timeline_empty'))}</strong>
          <button type="button" class="btn btn-sm" data-subtab="overview">${esc(t('nav_overview'))}</button>
        </div>`;
    }
    const cards = apps.map((a) => {
      const eo = a.engine_output;
      const steps = (a.audit_trail || []).map((ev) => {
        const dotCls = ev.action.includes('APPROVED') ? 'green' : (ev.action.includes('HOLD') || ev.action.includes('REJECTED') ? 'accent' : '');
        return `<li><span class="dot ${dotCls}"></span><strong>${esc(ev.action)}</strong> · <span class="card-sub">${esc(ev.actor)}</span><div>${esc(ev.note)}</div><div class="card-sub" style="font-family:monospace;font-size:11px;">${esc(ev.timestamp)}</div></li>`;
      }).join('');
      return `
        <div class="card">
          <div class="card-head">
            <div class="cell-person">
              ${ELAvatar(a.id, 42, a.business_name)}
              <div>
                <h2 class="card-title">${esc(a.business_name)}</h2>
                <p class="card-sub">${esc(a.id)} · ${esc(a.label)} · Score ${eo.total_score}/100 · ${eo.loan_recommendation ? esc(eo.loan_recommendation.recommended_amount_display) : 'No offer while held'}</p>
              </div>
            </div>
            ${statusChip(a.queue_status)}
          </div>
          <ul class="timeline">${steps}</ul>
        </div>`;
    }).join('');
    return `
      <div class="page-head">
        <div><h1>${esc(t('timeline_title'))}</h1><p>${esc(t('timeline_sub'))}</p></div>
        <button type="button" class="btn btn-outline btn-sm" id="refreshOwnerAppsBtn">${ELIcon('refresh-cw', 14)}Refresh</button>
      </div>
      ${cards}`;
  }

  function renderOwnerDocuments() {
    const chk = state.currentResult && state.currentResult.checklist;
    const rows = chk ? chk.items.map((it, i) => `
      <tr>
        <td>${i + 1}</td>
        <td><strong>${esc(it.name)}</strong><div class="card-sub">${esc(it.category)}</div></td>
        <td>${statusChip(it.status)}</td>
        <td class="masked-id">${esc(it.masked_id || '—')}</td>
        <td>${esc(it.missing_hint ? `${it.missing_hint} (${it.score_impact})` : it.score_impact)}</td>
      </tr>`).join('') : '';
    return `
      <div class="page-head">
        <div><h1>${esc(t('checklist_title'))}</h1><p>${esc(t('checklist_sub'))}</p></div>
        ${chk ? `<span class="chip chip-green">${ELIcon('shield-check', 14)}Readiness: ${chk.readiness_pct}%</span>` : ''}
      </div>
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Document</th><th>Status</th><th>Masked ID</th><th>Impact / Missing</th></tr></thead>
            <tbody>${rows || '<tr><td colspan="5">Select a business in Overview first.</td></tr>'}</tbody>
          </table>
        </div>
      </div>`;
  }

  function renderOwnerSamples() {
    const cards = state.samples.map((s) => `
      <div class="sample-card">
        <div class="demo-head">
          <strong class="demo-title">${esc(s.title)}</strong>
          <span class="chip ${s.expected_status === 'HOLD' ? 'chip-red' : 'chip-green'}">${s.expected_score}/100</span>
        </div>
        <div class="demo-sub">${esc(s.filename)} · ${esc(s.expected_offer)}</div>
        <div style="display:flex;gap:8px;margin-top:auto;padding-top:6px;">
          <a class="btn btn-outline btn-sm" href="${esc(s.download_url)}" download="${esc(s.filename)}">${ELIcon('download', 14)}${esc(t('btn_download'))}</a>
          <button type="button" class="btn btn-accent btn-sm" data-run-sample="${esc(s.filename)}">${ELIcon('scan-line', 14)}${esc(t('btn_test_sample'))}</button>
        </div>
      </div>`).join('');
    return `
      <div class="page-head">
        <div><h1>${esc(t('step_samples'))}</h1><p>${esc(t('samples_sub'))}</p></div>
      </div>
      <div class="sample-3">${cards}</div>`;
  }

  // ==================== 4. MANAGER DASHBOARD SCREENS ====================
  function renderManagerBody() {
    if (state.subTab === 'queue') return renderManagerQueue();
    if (state.subTab === 'decisions') return renderManagerDecisions();
    if (state.subTab === 'settings') return renderSettings('manager');
    return renderManagerAnalytics();
  }

  function renderManagerAnalytics() {
    const an = state.analytics;
    if (!an) return `<div class="kpi-5">${Array(5).fill('<div class="kpi-card"><div class="skeleton" style="width:100%;height:48px;"></div></div>').join('')}</div>`;
    const flags = (an.mismatch_flags || []).map((f) => `
      <div class="hold-alert" style="margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <div><strong>${esc(f.business_name)} · ${Math.round(f.mismatch_pct)}% mismatch</strong>Score ${f.score}/100 · ${esc(f.status)}</div>
        <button type="button" class="btn btn-outline btn-sm" data-open-drawer="${esc(f.id)}">${esc(t('btn_inspect'))}</button>
      </div>`).join('') || `<div class="card-sub">No GST vs Bank mismatch flags above 25%.</div>`;

    return `
      <div class="page-head">
        <div><h1>${esc(t('nav_analytics'))}</h1><p>Live portfolio risk telemetry · Database: <strong>${esc(an.persistence_mode)}</strong></p></div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-outline btn-sm" id="refreshMgrBtn">${ELIcon('refresh-cw', 14)}Refresh</button>
          <button type="button" class="btn btn-accent btn-sm" data-subtab="queue">${ELIcon('clipboard-check', 14)}${esc(t('nav_queue'))}</button>
        </div>
      </div>

      <div class="kpi-5">
        <div class="kpi-card">
          <div><div class="kpi-label">${esc(t('mgr_kpi_received'))}</div><div class="kpi-num">${an.total_received}</div></div>
          ${miniSparkline([4, 6, 8, 9, 11, an.total_received])}
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">${esc(t('mgr_kpi_approved'))}</div><div class="kpi-num">${an.approved_count} / ${an.conditional_count}</div></div>
          ${miniSparkline([2, 3, 4, 5, 6, an.approved_count], '#136C36')}
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">${esc(t('mgr_kpi_held'))}</div><div class="kpi-num accent">${an.held_count}</div></div>
          ${miniSparkline([1, 1, 2, 1, 2, an.held_count], '#C7302B')}
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">${esc(t('mgr_kpi_avg'))}</div><div class="kpi-num">${an.avg_score}</div></div>
          ${miniScoreRing(Math.round(an.avg_score), false)}
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">${esc(t('mgr_kpi_value'))}</div><div class="kpi-num" style="font-size:21px;">${esc(an.total_recommended_loan_display)}</div></div>
          ${miniSparkline([25, 38, 49, 60, 71, 86])}
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-head"><h2 class="card-title">${ELIcon('bar-chart-3', 18)}${esc(t('chart_dist'))}</h2></div>
          ${barListHTML(an.score_distribution, null, ['0-39'])}
        </div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">${ELIcon('gauge', 18)}${esc(t('chart_risk'))}</h2></div>
          ${riskDonutHTML(an.portfolio_risk_mix || {})}
        </div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">${ELIcon('languages', 18)}${esc(t('chart_lang'))}</h2></div>
          ${barListHTML(an.language_counts, null, [])}
        </div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">${ELIcon('wallet', 18)}${esc(t('chart_band'))}</h2></div>
          ${barListHTML(an.avg_amount_by_score_band, fmtINR, [])}
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h2 class="card-title">${ELIcon('alert-triangle', 18)}${esc(t('flags_title'))}</h2></div>
        ${flags}
      </div>`;
  }

  function renderManagerQueue() {
    const q = state.search.trim().toLowerCase();
    const list = state.managerApps.filter((a) => {
      const matchFilter = state.queueFilter === 'ALL' || a.queue_status === state.queueFilter;
      const matchSearch = !q || `${a.business_name} ${a.sector} ${a.location} ${a.queue_status} ${a.language}`.toLowerCase().includes(q);
      return matchFilter && matchSearch;
    });
    const rows = list.map((a) => {
      const eo = a.engine_output;
      const gap = Math.round(eo.gst_bank_mismatch_pct || 0);
      return `
        <tr>
          <td>
            <div class="cell-person">
              ${ELAvatar(a.id, 38, a.business_name)}
              <div>
                <strong>${esc(a.business_name)}</strong>
                <div class="card-sub">${esc(a.label)} · ${esc(a.language)} · ${esc(a.sector)}</div>
              </div>
            </div>
          </td>
          <td><strong>${eo.total_score}/100</strong></td>
          <td>${eo.loan_recommendation ? esc(eo.loan_recommendation.recommended_amount_display) : '—'}</td>
          <td>${eo.held ? `<span class="chip chip-red">${ELIcon('alert-triangle', 13)}${gap}%</span>` : `${gap}%`}</td>
          <td>${statusChip(a.queue_status)}</td>
          <td><button type="button" class="btn btn-outline btn-sm" data-open-drawer="${esc(a.id)}">${esc(t('btn_inspect'))}${ELIcon('chevron-right', 14)}</button></td>
        </tr>`;
    }).join('');

    const filters = ['ALL', 'PENDING_REVIEW', 'HOLD', 'APPROVED', 'REJECTED'].map((f) => `
      <button type="button" class="${state.queueFilter === f ? 'active' : ''}" data-qfilter="${f}">${f === 'PENDING_REVIEW' ? 'Pending' : f.charAt(0) + f.slice(1).toLowerCase()}</button>`).join('');

    return `
      <div class="page-head">
        <div><h1>${esc(t('queue_title'))}</h1><p>${state.managerApps.length} applications in live queue</p></div>
        <div class="segmented">${filters}</div>
      </div>
      <div class="card">
        ${list.length ? `
          <div class="table-wrap">
            <table>
              <thead><tr><th>Business</th><th>Score</th><th>Recommended</th><th>GST–Bank Gap</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>` : `<div class="empty-box">${ELIllustrations.emptyState()}<strong>${esc(t('queue_empty'))}</strong></div>`}
      </div>`;
  }

  function renderManagerDecisions() {
    const rows = state.decisions.map((d) => `
      <tr>
        <td><strong>${esc(d.business_name)}</strong><div class="card-sub">${esc(d.application_id)}</div></td>
        <td>${statusChip(d.decision)}</td>
        <td>${d.score_at_decision}/100</td>
        <td>${esc(d.reason)}</td>
        <td><strong>${esc(d.manager_name)}</strong><div class="card-sub">${esc(d.manager_id)}</div></td>
        <td style="font-family:monospace;font-size:11.5px;">${esc(d.timestamp)}</td>
      </tr>`).join('');
    return `
      <div class="page-head">
        <div><h1>${esc(t('decisions_title'))}</h1><p>${esc(t('decisions_sub'))}</p></div>
        <button type="button" class="btn btn-outline btn-sm" id="refreshDecBtn">${ELIcon('refresh-cw', 14)}Refresh</button>
      </div>
      <div class="card">
        ${rows ? `
          <div class="table-wrap">
            <table>
              <thead><tr><th>Application</th><th>Decision</th><th>Score</th><th>Reason</th><th>Manager</th><th>Timestamp</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>` : `<div class="empty-box">${ELIllustrations.emptyState()}<strong>${esc(t('decisions_empty'))}</strong></div>`}
      </div>`;
  }

  function renderSettings(role) {
    const h = state.health || {};
    const p = h.persistence || {};
    return `
      <div class="page-head">
        <div><h1>${esc(t('settings_title'))}</h1><p>${esc(t('settings_sub'))}</p></div>
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-head"><h2 class="card-title">${ELIcon('settings', 18)}Profile & Language</h2></div>
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
            ${ELAvatar(role === 'manager' ? 'bank_manager' : 'business_owner', 52, 'User')}
            <div>
              <strong>${esc((state.user && state.user.display_name) || 'Demo User')}</strong>
              <div class="card-sub">${esc((state.user && state.user.email) || '')} · Role: ${esc(role)}</div>
            </div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
            <button type="button" class="btn btn-outline btn-sm" data-demo="business_owner">${ELIcon('store', 14)}${esc(t('btn_demo_owner'))}</button>
            <button type="button" class="btn btn-outline btn-sm" data-demo="bank_manager">${ELIcon('landmark', 14)}${esc(t('btn_demo_manager'))}</button>
            <button type="button" class="btn btn-sm" id="settingsSignOut">${ELIcon('log-out', 14)}${esc(t('btn_signout'))}</button>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">${ELIcon('shield-check', 18)}Live Platform Telemetry</h2></div>
          <div class="card-sub" style="line-height:1.9;">
            <div>Version: <strong>${esc(h.version || '3.0.0')}</strong></div>
            <div>Database Mode: <strong>${esc(p.mode || 'in_memory')}</strong> (${esc((p.collections || []).join(', '))})</div>
            <div>Gemini Engine: <strong>${h.gemini_configured ? `LIVE (${esc(h.gemini_model)})` : 'Synthetic Fallback'}</strong></div>
            <div>Auth Mode: <strong>${esc((state.authConfig && state.authConfig.mode) || 'session_fallback')}</strong></div>
          </div>
        </div>
      </div>`;
  }

  // ==================== SLIDE-OVER APPLICATION DRAWER ====================
  function renderDrawer() {
    const root = document.getElementById('drawerRoot');
    const rec = state.drawerApp;
    if (!rec) { root.innerHTML = ''; return; }
    const eo = rec.engine_output;

    let tabBody = '';
    if (state.drawerTab === 'factors') {
      tabBody = (eo.factors || []).map((f) => `
        <div class="factor-row">
          <div class="factor-top"><span class="factor-name">${factorIcon(f.key)}${esc(f.label)}</span><strong>${f.score}/${f.max_score}</strong></div>
          <div class="factor-meta"><span>${esc(formatFactorMetrics(f))}</span><span class="src-badge">${esc(f.source_page || '—')}</span></div>
        </div>`).join('') + `<pre class="json-box">${esc(JSON.stringify(rec.extracted_json || {}, null, 2))}</pre>`;
    } else if (state.drawerTab === 'docs') {
      const items = (rec.checklist && rec.checklist.items) || [];
      tabBody = `<div class="table-wrap"><table><thead><tr><th>Doc</th><th>Status</th><th>Masked ID</th></tr></thead><tbody>${items.map((i) => `<tr><td><strong>${esc(i.name)}</strong></td><td>${statusChip(i.status)}</td><td class="masked-id">${esc(i.masked_id || '—')}</td></tr>`).join('')}</tbody></table></div>`;
    } else {
      tabBody = state.drawerMemo
        ? `<div class="memo-box">${esc(state.drawerMemo.officer_memo || '')}</div>`
        : `<div class="skeleton" style="width:100%;height:90px;"></div>`;
    }

    const auditItems = (rec.audit_trail || []).slice().reverse().map((ev) => `
      <li><span class="dot ${ev.action.includes('APPROVED') ? 'green' : (ev.action.includes('HOLD') || ev.action.includes('REJECTED') ? 'accent' : '')}"></span>
      <strong>${esc(ev.action)}</strong> · <span class="card-sub">${esc(ev.actor)}</span>
      <div>${esc(ev.note)}</div>
      <div class="card-sub" style="font-family:monospace;font-size:11px;">${esc(ev.timestamp)}</div></li>`).join('');

    root.innerHTML = `
      <div class="drawer-backdrop" id="drawerBackdrop" role="dialog" aria-modal="true" aria-label="Application details">
        <div class="drawer">
          <div class="drawer-head">
            <div class="cell-person">
              ${ELAvatar(rec.id, 42, rec.business_name)}
              <div>
                <strong style="font-size:16px;">${esc(rec.business_name)}</strong>
                <div class="card-sub">${esc(rec.sector)} · Score ${eo.total_score}/100 · ${esc(rec.label)}</div>
              </div>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="closeDrawerBtn" aria-label="Close drawer">${ELIcon('x', 18)}</button>
          </div>
          <div class="drawer-body">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
              <div class="segmented">
                <button type="button" class="${state.drawerTab === 'factors' ? 'active' : ''}" data-dtab="factors">${esc(t('drawer_tab_factors'))}</button>
                <button type="button" class="${state.drawerTab === 'docs' ? 'active' : ''}" data-dtab="docs">${esc(t('drawer_tab_docs'))}</button>
                <button type="button" class="${state.drawerTab === 'memo' ? 'active' : ''}" data-dtab="memo">${esc(t('drawer_tab_memo'))}</button>
              </div>
              ${statusChip(rec.queue_status)}
            </div>
            ${tabBody}

            <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border);">
              <div class="kpi-label">${esc(t('decision_title'))}</div>
              <textarea class="textarea" id="drawerReason" rows="3" placeholder="${esc(t('decision_reason_ph'))}"></textarea>
              <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm" data-decide="APPROVED">${ELIcon('check-circle', 14)}${esc(t('btn_approve'))}</button>
                <button type="button" class="btn btn-accent btn-sm" data-decide="HOLD">${ELIcon('alert-triangle', 14)}${esc(t('btn_hold'))}</button>
                <button type="button" class="btn btn-outline btn-sm" data-decide="REJECTED">${ELIcon('x', 14)}${esc(t('btn_reject'))}</button>
              </div>
            </div>

            <div style="margin-top:20px;">
              <div class="kpi-label">${esc(t('audit_title'))}</div>
              <ul class="timeline">${auditItems}</ul>
            </div>
          </div>
        </div>
      </div>`;

    document.getElementById('closeDrawerBtn').onclick = () => { state.drawerApp = null; renderDrawer(); };
    document.getElementById('drawerBackdrop').onclick = (e) => { if (e.target.id === 'drawerBackdrop') { state.drawerApp = null; renderDrawer(); } };
    root.querySelectorAll('[data-dtab]').forEach((b) => {
      b.onclick = async () => {
        state.drawerTab = b.dataset.dtab;
        renderDrawer();
        if (state.drawerTab === 'memo' && !state.drawerMemo) {
          const r = await fetch('/api/memo', {
            method: 'POST',
            headers: authHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ engine_output: eo, language: rec.language || 'en' }),
          });
          state.drawerMemo = await r.json();
          renderDrawer();
        }
      };
    });
    root.querySelectorAll('[data-decide]').forEach((b) => {
      b.onclick = () => submitDecision(b.dataset.decide);
    });
  }

  // ==================== RENDER & EVENT BINDING ====================
  function render() {
    applyDirAndLang();
    const root = document.getElementById('appRoot');
    if (state.route === 'landing') {
      root.innerHTML = renderLanding();
    } else if (state.route === 'login') {
      root.innerHTML = renderLogin();
    } else if (state.route === 'owner') {
      const nav = [
        { id: 'overview', icon: 'layout-dashboard', labelKey: 'nav_overview' },
        { id: 'application', icon: 'clipboard-check', labelKey: 'nav_my_app' },
        { id: 'documents', icon: 'file-text', labelKey: 'nav_documents' },
        { id: 'samples', icon: 'folder-open', labelKey: 'nav_samples' },
        { id: 'settings', icon: 'settings', labelKey: 'nav_settings' },
      ];
      root.innerHTML = renderShell('owner', nav, renderOwnerBody());
    } else {
      const nav = [
        { id: 'analytics', icon: 'bar-chart-3', labelKey: 'nav_analytics' },
        { id: 'queue', icon: 'clipboard-check', labelKey: 'nav_queue' },
        { id: 'decisions', icon: 'shield-check', labelKey: 'nav_decisions' },
        { id: 'settings', icon: 'settings', labelKey: 'nav_settings' },
      ];
      root.innerHTML = renderShell('manager', nav, renderManagerBody());
    }
    bindEvents();
    renderDrawer();
  }

  function bindEvents() {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.onclick = () => navigate(el.dataset.nav);
    });
    document.querySelectorAll('[data-demo]').forEach((el) => {
      el.onclick = () => demoSignIn(el.dataset.demo);
    });
    document.querySelectorAll('[data-subtab]').forEach((el) => {
      el.onclick = () => switchSubTab(el.dataset.subtab);
    });
    document.querySelectorAll('[data-select-demo]').forEach((el) => {
      el.onclick = () => selectDemo(el.dataset.selectDemo);
    });
    document.querySelectorAll('[data-run-sample]').forEach((el) => {
      el.onclick = () => runSample(el.dataset.runSample);
    });
    document.querySelectorAll('[data-open-drawer]').forEach((el) => {
      el.onclick = () => openDrawer(el.dataset.openDrawer);
    });
    document.querySelectorAll('[data-qfilter]').forEach((el) => {
      el.onclick = () => { state.queueFilter = el.dataset.qfilter; render(); };
    });
    document.querySelectorAll('[data-memo-tab]').forEach((el) => {
      el.onclick = () => { state.memoTab = el.dataset.memoTab; render(); };
    });
    document.querySelectorAll('[data-quick-lang]').forEach((el) => {
      el.onclick = async () => {
        state.lang = el.dataset.quickLang;
        render();
        if (state.currentResult) await loadMemo(state.currentResult);
      };
    });
    document.querySelectorAll('[data-pick-role]').forEach((el) => {
      el.onclick = () => { state.loginRole = el.dataset.pickRole; render(); };
    });

    const langSel = document.getElementById('globalLangSelect');
    if (langSel) {
      langSel.onchange = async () => {
        state.lang = langSel.value;
        render();
        if (state.currentResult) await loadMemo(state.currentResult);
      };
    }

    const searchEl = document.getElementById('topbarSearch');
    if (searchEl) {
      searchEl.oninput = () => {
        state.search = searchEl.value;
        const pos = searchEl.selectionStart;
        render();
        const again = document.getElementById('topbarSearch');
        if (again) { again.focus(); again.setSelectionRange(pos, pos); }
      };
    }

    const avBtn = document.getElementById('avatarMenuBtn');
    if (avBtn) avBtn.onclick = () => { state.avatarMenuOpen = !state.avatarMenuOpen; render(); };

    ['menuSignOut', 'sideSignOut', 'settingsSignOut'].forEach((id) => {
      const b = document.getElementById(id);
      if (b) b.onclick = () => { saveSession(null, null); state.avatarMenuOpen = false; navigate('landing'); toast('Signed out'); };
    });

    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.onsubmit = handleEmailLogin;
    const gBtn = document.getElementById('googleLoginBtn');
    if (gBtn) gBtn.onclick = () => toast('Google OAuth activates once Firebase Web App keys are added; use Email or 1-click Demo.', true);

    const uz = document.getElementById('uploadZone');
    const fi = document.getElementById('ownerFileInput');
    const choose = document.getElementById('chooseFilesBtn');
    const runExt = document.getElementById('runExtractBtn');
    if (uz && fi) {
      uz.onclick = () => fi.click();
      uz.ondragover = (e) => { e.preventDefault(); uz.classList.add('dragover'); };
      uz.ondragleave = () => uz.classList.remove('dragover');
      uz.ondrop = (e) => { e.preventDefault(); uz.classList.remove('dragover'); state.selectedFiles = Array.from(e.dataTransfer.files || []); render(); };
      fi.onchange = (e) => { state.selectedFiles = Array.from(e.target.files || []); render(); };
    }
    if (choose && fi) choose.onclick = (e) => { e.stopPropagation(); fi.click(); };
    if (runExt) runExt.onclick = (e) => { e.stopPropagation(); if (state.selectedFiles.length) extractFiles(state.selectedFiles); };

    const subBtn = document.getElementById('ownerSubmitBtn');
    if (subBtn) subBtn.onclick = submitOwnerApp;
    const regBtn = document.getElementById('regenMemoBtn');
    if (regBtn) regBtn.onclick = () => { if (state.currentResult) loadMemo(state.currentResult); };
    const refOwner = document.getElementById('refreshOwnerAppsBtn');
    if (refOwner) refOwner.onclick = loadOwnerApps;
    const refMgr = document.getElementById('refreshMgrBtn');
    if (refMgr) refMgr.onclick = loadManagerData;
    const refDec = document.getElementById('refreshDecBtn');
    if (refDec) refDec.onclick = loadDecisions;
  }

  // ==================== ACTIONS & DATA FETCHERS ====================
  async function navigate(route, sub) {
    state.route = route;
    state.avatarMenuOpen = false;
    state.drawerApp = null;
    if (sub) state.subTab = sub;
    else if (route === 'owner') state.subTab = 'overview';
    else if (route === 'manager') state.subTab = 'analytics';
    render();
    if (route === 'owner') {
      if (!state.currentResult && state.demos.length) await selectDemo(state.demos[0].id);
      if (state.subTab === 'application') await loadOwnerApps();
    } else if (route === 'manager') {
      await loadManagerData();
    }
  }

  async function switchSubTab(tab) {
    state.subTab = tab;
    state.avatarMenuOpen = false;
    render();
    if (state.route === 'owner' && tab === 'application') await loadOwnerApps();
    if (state.route === 'manager') {
      if (tab === 'decisions') await loadDecisions();
      else await loadManagerData();
    }
  }

  async function demoSignIn(role) {
    try {
      const r = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await r.json();
      saveSession(data.token, data.user);
      toast(`Entered as ${data.user.display_name}`);
      await navigate(role === 'bank_manager' ? 'manager' : 'owner');
    } catch (e) {
      toast('Could not start demo session', true);
    }
  }

  async function handleEmailLogin(ev) {
    ev.preventDefault();
    try {
      const r = await fetch('/api/auth/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          display_name: document.getElementById('loginName').value.trim(),
          email: document.getElementById('loginEmail').value.trim(),
          password: document.getElementById('loginPass').value,
          role: state.loginRole,
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.detail || 'Sign in failed');
      saveSession(data.token, data.user);
      toast(`Welcome, ${data.user.display_name}`);
      await navigate(data.user.role === 'bank_manager' ? 'manager' : 'owner');
    } catch (e) {
      toast(e.message, true);
    }
  }

  async function selectDemo(id) {
    state.activeDemoId = id;
    state.activeBusinessData = null;
    state.extractStage = 0;
    const r = await fetch('/api/score', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ demo_id: id }),
    });
    state.currentResult = await r.json();
    state.memo = null;
    render();
    await loadMemo(state.currentResult);
  }

  async function loadMemo(result) {
    state.memo = null;
    render();
    const r = await fetch('/api/memo', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ engine_output: result, language: state.lang }),
    });
    state.memo = await r.json();
    render();
  }

  async function extractFiles(files) {
    try {
      state.extractStage = 1;
      render();
      const fd = new FormData();
      files.forEach((f) => fd.append('files', f));
      state.extractStage = 2;
      render();
      const extR = await fetch('/api/extract', { method: 'POST', headers: authHeaders(), body: fd });
      const extData = await extR.json();
      if (!extR.ok) throw new Error(extData.detail || 'Extraction failed');
      state.activeDemoId = null;
      state.activeBusinessData = extData.extracted || extData;
      const scR = await fetch('/api/score', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(state.activeBusinessData),
      });
      state.currentResult = await scR.json();
      state.extractStage = 3;
      toast(`Extracted & scored ${state.currentResult.business_name}: ${state.currentResult.total_score}/100`);
      render();
      await loadMemo(state.currentResult);
    } catch (e) {
      state.extractStage = 0;
      toast(e.message || 'Extraction error', true);
      render();
    }
  }

  async function runSample(filename) {
    const s = state.samples.find((x) => x.filename === filename);
    if (!s) return;
    if (state.route !== 'owner' || state.subTab !== 'overview') {
      state.route = 'owner';
      state.subTab = 'overview';
      render();
    }
    const pdfR = await fetch(s.download_url);
    const blob = await pdfR.blob();
    const file = new File([blob], s.filename, { type: 'application/pdf' });
    state.selectedFiles = [file];
    await extractFiles([file]);
  }

  async function submitOwnerApp() {
    const noteEl = document.getElementById('ownerSubmitNote');
    const payload = state.activeDemoId
      ? { demo_id: state.activeDemoId, language: state.lang, owner_notes: noteEl ? noteEl.value : '' }
      : { business_data: state.activeBusinessData, language: state.lang, owner_notes: noteEl ? noteEl.value : '' };
    const r = await fetch('/api/applications', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    const rec = await r.json();
    if (!r.ok) { toast(rec.detail || 'Submission failed', true); return; }
    toast(`Submitted ${rec.business_name} (${rec.id}) to Bank Queue`);
    await switchSubTab('application');
  }

  async function loadOwnerApps() {
    const r = await fetch('/api/applications?scope=mine', { headers: authHeaders() });
    const d = await r.json();
    state.ownerApps = d.applications || [];
    render();
  }

  async function loadManagerData() {
    const [anR, appsR, decR] = await Promise.all([
      fetch('/api/analytics', { headers: authHeaders() }),
      fetch('/api/applications', { headers: authHeaders() }),
      fetch('/api/decisions', { headers: authHeaders() }),
    ]);
    state.analytics = await anR.json();
    state.managerApps = (await appsR.json()).applications || [];
    state.decisions = (await decR.json()).decisions || [];
    render();
  }

  async function loadDecisions() {
    const r = await fetch('/api/decisions', { headers: authHeaders() });
    state.decisions = (await r.json()).decisions || [];
    render();
  }

  async function openDrawer(appId) {
    state.drawerTab = 'factors';
    state.drawerMemo = null;
    const r = await fetch(`/api/applications/${encodeURIComponent(appId)}`, { headers: authHeaders() });
    if (!r.ok) { toast('Could not load application', true); return; }
    state.drawerApp = await r.json();
    renderDrawer();
  }

  async function submitDecision(decision) {
    if (!state.drawerApp) return;
    const reason = (document.getElementById('drawerReason') || {}).value || '';
    if (!reason.trim()) { toast('Please enter a decision reason for the audit log.', true); return; }
    const r = await fetch(`/api/applications/${encodeURIComponent(state.drawerApp.id)}/decision`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        decision,
        reason: reason.trim(),
        manager_name: (state.user && state.user.display_name) || 'Branch Manager',
      }),
    });
    const data = await r.json();
    if (!r.ok) { toast(data.detail || 'Decision failed', true); return; }
    toast(`Recorded ${decision} for ${data.business_name}`);
    await loadManagerData();
    await openDrawer(data.id);
  }

  // ==================== BOOT & HASH ROUTING ====================
  async function boot() {
    render();
    const [hR, dR, sR, aR, anR] = await Promise.all([
      fetch('/health'),
      fetch('/api/demos'),
      fetch('/api/samples'),
      fetch('/api/auth/config'),
      fetch('/api/analytics'),
    ]);
    state.health = await hR.json();
    state.demos = (await dR.json()).demos || [];
    state.samples = (await sR.json()).samples || [];
    state.authConfig = await aR.json();
    state.analytics = await anR.json();

    const hash = (window.location.hash || '').replace(/^#/, '');
    if (hash === 'login') {
      await navigate('login');
    } else if (hash === 'owner' || hash.startsWith('owner/')) {
      const sub = hash.split('/')[1] || 'overview';
      await navigate('owner', sub);
    } else if (hash === 'manager/drawer') {
      await navigate('manager', 'queue');
      if (state.managerApps.length) await openDrawer(state.managerApps[0].id);
    } else if (hash === 'manager' || hash.startsWith('manager/')) {
      const sub = hash.split('/')[1] || 'analytics';
      await navigate('manager', sub);
    } else {
      render();
    }
  }

  boot();
})();
