/* EasyLoan AI — Phase 5 Controller (Minimals.cc Addendum + 3-Role Auth + Admin Oversight) */
(function () {
  const TOKEN_KEY = 'easyloan_token';
  const USER_KEY = 'easyloan_user';
  const ACTIVE_DEMO_KEY = 'easyloan_active_demo';

  const state = {
    route: 'landing',        // landing | login | owner | manager | admin
    subTab: 'overview',
    lang: (() => { try { return localStorage.getItem('easyloan_lang') || 'en'; } catch (_) { return 'en'; } })(),
    langMenuOpen: false,
    mobileMenuOpen: false,
    search: '',
    health: null,
    publicStats: null,
    authConfig: null,
    sessionSeq: 0,
    analytics: null,
    adminOverview: null,
    adminPeriod: '6m',
    adminPeriodCache: {},
    mgrPeriodCache: {},
    periodSeq: 0,
    adminOwners: [],
    adminPeopleSearch: '',
    adminPeopleFilter: 'ALL',
    adminPeoplePage: 1,
    adminMgrSearch: '',
    adminMgrPage: 1,
    token: localStorage.getItem(TOKEN_KEY) || null,
    user: JSON.parse(localStorage.getItem(USER_KEY) || 'null'),
    loginRole: 'business_owner',
    authMode: 'signin',      // signin | signup | forgot
    authError: '',
    authNotice: '',
    demos: [],
    samples: [],
    activeDemoId: (() => { try { return localStorage.getItem(ACTIVE_DEMO_KEY) || 'sri-lakshmi-kirana'; } catch (_) { return 'sri-lakshmi-kirana'; } })(),
    activeBusinessData: null,
    currentResult: null,
    memo: null,
    memoTab: 'owner',
    memoReqSeq: 0,
    selectedFiles: [],
    extractStage: 0,
    ownerApps: [],
    ownerAppsLoaded: false,
    managerApps: [],
    decisions: [],
    queueFilter: 'ALL',
    queuePage: 1,
    drawerApp: null,
    drawerReadOnly: false,
    drawerTab: 'factors',
    drawerMemo: null,
    avatarMenuOpen: false,
    notifOpen: false,
    notifications: [],
    unreadNotifs: 0,
    cmdkOpen: false,
    cmdkQuery: '',
    cmdkResults: null,
    adminAppsCursor: null,
    adminAppsData: null,
    adminAppsSearch: '',
    adminAppsStatus: '',
    adminAppsLang: '',
    adminAppsDateFrom: '',
    adminAppsDateTo: '',
    adminAppsPreset: 'all',
    adminOwnersCursor: null,
    adminOwnersData: null,
    adminOwnersSearch: '',
    adminMgrsCursor: null,
    adminMgrsData: null,
    adminMgrsSearch: '',
    adminMgrsBank: '',
    lastLatencyMs: null,
    langSpin: false,
    demoAccExpanded: false,
    scrollByRoute: {},
    mountedRole: null,
    ownerAnalytics: null,
    ownerScoreCache: {},
    ownerAnalyticsCache: {},
    ownerMemoCache: {},
    memoInFlightKey: null,
    lastNavTs: 0,
    lastToastMsg: '',
    lastToastTs: 0,
    inFlight: {},
    animatedViews: {},
    prefetchedDemos: false,
    switchSeq: 0,
    switchAbort: null,
    memoAbort: null,
    toastTimer: null,
    whatIfAmt: null,
    whatIfTenure: 36,
    mgrAnalyticsV7: null,
    mgrPeriod: '6m',
    mgrQueueData: null,
    mgrQueueCursor: null,
    mgrQueueSearch: '',
    mgrQueueStatus: '',
    mgrQueueLang: '',
    mgrQueueBand: '',
    mgrQueueMismatchOnly: false,
    mgrQueueDateFrom: '',
    mgrQueueDateTo: '',
    mgrQueuePreset: 'all',
    decDateFrom: '',
    decDateTo: '',
    decPreset: 'all',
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

  function fmtDecisionTime(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 16).replace('T', ' ');
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()];
    let hr = d.getHours();
    const ampm = hr >= 12 ? 'PM' : 'AM';
    hr = hr % 12 || 12;
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${d.getDate()} ${mon} ${d.getFullYear()}, ${hr}:${min} ${ampm}`;
  }

  function fmtShortDate(iso) {
    if (!iso) return '—';
    const parts = String(iso).slice(0, 10).split('-');
    if (parts.length !== 3) return String(iso).slice(0, 10);
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(parts[1]) - 1] || parts[1];
    return `${Number(parts[2])} ${mon} ${parts[0]}`;
  }

  function istNowParts() {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', hour12: false,
      }).formatToParts(new Date());
      const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
      return { y: Number(map.year), m: Number(map.month), d: Number(map.day), h: Number(map.hour) % 24 };
    } catch (_) {
      const now = new Date(Date.now() + 5.5 * 3600 * 1000);
      return { y: now.getUTCFullYear(), m: now.getUTCMonth() + 1, d: now.getUTCDate(), h: now.getUTCHours() };
    }
  }

  function istGreeting(name) {
    const { h } = istNowParts();
    const first = String(name || '').trim().split(/\s+/)[0] || '';
    const sal = (h >= 5 && h < 12) ? 'Good morning'
      : (h >= 12 && h < 17) ? 'Good afternoon'
        : (h >= 17 && h < 21) ? 'Good evening'
          : 'Welcome back';
    return first ? `${sal}, ${first}` : sal;
  }

  function datePresetRange(preset) {
    const { y, m, d } = istNowParts();
    const end = new Date(Date.UTC(y, m - 1, d));
    const pad = (n) => String(n).padStart(2, '0');
    const fmt = (dt) => `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
    if (preset === 'today') return { from: fmt(end), to: fmt(end) };
    if (preset === '7d') { const s = new Date(end); s.setUTCDate(s.getUTCDate() - 6); return { from: fmt(s), to: fmt(end) }; }
    if (preset === '30d') { const s = new Date(end); s.setUTCDate(s.getUTCDate() - 29); return { from: fmt(s), to: fmt(end) }; }
    if (preset === '90d') { const s = new Date(end); s.setUTCDate(s.getUTCDate() - 89); return { from: fmt(s), to: fmt(end) }; }
    if (preset === 'ytd') return { from: `${y}-01-01`, to: fmt(end) };
    return { from: '', to: '' };
  }

  function dateFilterBarHTML(prefix, df, dt, activePreset) {
    const presets = [
      ['all', 'All'], ['today', 'Today'], ['7d', '7d'], ['30d', '30d'], ['90d', '90d'], ['ytd', 'YTD'],
    ];
    const hasDates = !!(df || dt);
    return `
      <div class="date-filter-bar" role="group" aria-label="Filter by date range">
        <div class="date-presets" data-preset-group="${prefix}">
          <span class="date-preset-thumb" aria-hidden="true"></span>
          ${presets.map(([id, lbl]) => `<button type="button" class="date-preset-btn ${(activePreset || 'all') === id ? 'active' : ''}" data-date-preset="${id}" data-date-scope="${prefix}">${lbl}</button>`).join('')}
        </div>
        <div class="date-range-pill">
          ${ELIcon('calendar', 14)}
          <input type="date" class="date-input" id="${prefix}DateFrom" value="${esc(df || '')}" aria-label="From date" />
          <span class="date-sep">&rarr;</span>
          <input type="date" class="date-input" id="${prefix}DateTo" value="${esc(dt || '')}" aria-label="To date" />
          <button type="button" class="date-clear-btn ${hasDates ? '' : 'hidden'}" id="${prefix}DateClear" data-date-clear="${prefix}" title="Clear date filter" aria-label="Clear dates">&times;</button>
        </div>
      </div>`;
  }

  function syncSegmentedThumb(grp, animate = true) {
    if (!grp) return;
    let thumb = grp.querySelector('.seg-thumb');
    let justCreated = false;
    if (!thumb) {
      thumb = document.createElement('span');
      thumb.className = 'seg-thumb no-anim';
      thumb.setAttribute('aria-hidden', 'true');
      grp.insertBefore(thumb, grp.firstChild);
      justCreated = true;
    }
    const active = grp.querySelector('button.active');
    if (!active) { thumb.style.opacity = '0'; return; }
    if (!animate || justCreated) thumb.classList.add('no-anim');
    thumb.style.width = `${active.offsetWidth}px`;
    thumb.style.transform = `translateX(${active.offsetLeft}px)`;
    thumb.style.opacity = '1';
    if (!animate || justCreated) {
      requestAnimationFrame(() => requestAnimationFrame(() => thumb.classList.remove('no-anim')));
    }
  }

  function syncAllSegmentedThumbs() {
    document.querySelectorAll('.segmented').forEach((grp) => syncSegmentedThumb(grp, true));
  }

  function syncInfoPillThumbs(animate = true) {
    document.querySelectorAll('.info-pill-nav').forEach((grp) => {
      let thumb = grp.querySelector('.info-pill-thumb');
      let justCreated = false;
      if (!thumb) {
        thumb = document.createElement('span');
        thumb.className = 'info-pill-thumb no-anim';
        thumb.setAttribute('aria-hidden', 'true');
        grp.insertBefore(thumb, grp.firstChild);
        justCreated = true;
      }
      const active = grp.querySelector('.info-pill.active');
      if (!active) { thumb.style.opacity = '0'; return; }
      const snap = !animate || justCreated || thumb.dataset.ready !== '1';
      if (snap) thumb.classList.add('no-anim');
      else thumb.classList.remove('no-anim');
      thumb.style.width = `${active.offsetWidth}px`;
      thumb.style.height = `${active.offsetHeight}px`;
      thumb.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
      thumb.style.opacity = '1';
      thumb.dataset.ready = '1';
      if (snap) {
        requestAnimationFrame(() => requestAnimationFrame(() => thumb.classList.remove('no-anim')));
      }
    });
  }

  function syncDatePresetThumbs() {
    document.querySelectorAll('.date-presets').forEach((grp) => {
      const thumb = grp.querySelector('.date-preset-thumb');
      const active = grp.querySelector('.date-preset-btn.active');
      if (!thumb) return;
      if (active) {
        thumb.style.width = `${active.offsetWidth}px`;
        thumb.style.transform = `translateX(${active.offsetLeft}px)`;
        thumb.style.opacity = '1';
      } else {
        thumb.style.opacity = '0';
      }
    });
    syncAllSegmentedThumbs();
    syncInfoPillThumbs(false);
  }

  function fmtMasked(val) {
    const s = String(val || '').replace(/[^A-Za-z0-9]/g, '');
    if (!s || s === '—') return '—';
    const last4 = s.slice(-4);
    return `•••• ${last4}`;
  }

  function maskEmail(email) {
    const e = String(email || '').trim();
    if (!e || !e.includes('@')) return e || '—';
    const [local, dom] = e.split('@');
    const lowDom = (dom || '').toLowerCase();
    // Keep clearly synthetic demo/partner domains readable; mask personal providers
    if (['demo.easyloan.ai', 'easyloan.ai', 'msme.in', 'partnerbank.in'].some((d) => lowDom === d || lowDom.endsWith('.' + d))) {
      return e;
    }
    const prefix = local ? local.slice(0, 1) : '';
    return `${prefix}•••@${dom}`;
  }

  function friendlyStatus(st) {
    const s = String(st || '').toUpperCase();
    const keyMap = {
      APPROVED: 'status_approved',
      CONDITIONAL: 'status_conditional',
      PENDING_REVIEW: 'status_pending',
      HOLD: 'status_hold',
      REJECTED: 'status_rejected',
      ADMIN_VIEWED: 'status_admin_viewed',
    };
    if (keyMap[s]) {
      const tr = t(keyMap[s]);
      if (tr && tr !== keyMap[s]) return tr;
    }
    const map = {
      APPROVED: 'Approved',
      CONDITIONAL: 'Conditional',
      PENDING_REVIEW: 'Pending Review',
      HOLD: 'Hold',
      REJECTED: 'Rejected',
      ADMIN_VIEWED: 'Admin Viewed',
      VERIFIED: 'Verified',
      UPLOADED: 'Uploaded',
      REVIEW: 'In Review',
      MISSING: 'Missing',
      DECLINED: 'Rejected',
      SCORED_BY_ENGINE: 'Application Scored',
      APPLICATION_SCORED: 'Application Scored',
      SUBMITTED_BY_OWNER: 'Submitted to Bank',
      MANAGER_APPROVED: 'Approved by Manager',
      MANAGER_HOLD: 'Held by Manager',
      MANAGER_REJECTED: 'Rejected by Manager',
    };
    return map[s] || s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function friendlyLabel(lbl) {
    const s = String(lbl || '').toUpperCase();
    if (!s || s === 'SYNTHETIC DEMO' || s === 'SAMPLE DEMO' || s === 'SYNTHETIC') return 'Sample Business';
    if (s === 'OWNER SUBMITTED' || s === 'SUBMITTED') return 'Applicant Submitted';
    if (s === 'PORTFOLIO') return 'Portfolio';
    return String(lbl || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function friendlyRiskBand(rb) {
    const s = String(rb || '').toUpperCase();
    return ({ LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High', VERY_HIGH: 'Very High', HOLD: 'Hold' })[s] || s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function friendlyRole(r) {
    const s = String(r || '').toLowerCase();
    if (s === 'super_admin') return 'Admin';
    if (s === 'bank_manager' || s === 'branch_manager') return 'Bank Manager';
    if (s === 'loan_officer') return 'Loan Officer';
    if (s === 'business_owner') return 'Business Applicant';
    return String(r || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function scoreChipClass(score, held) {
    const n = Number(score || 0);
    if (held || n < 40) return 'chip-red';
    if (n >= 75) return 'chip-green';
    return 'chip-amber';
  }

  function authHeaders(extra = {}) {
    const h = { ...extra };
    if (state.token) h.Authorization = `Bearer ${state.token}`;
    return h;
  }

  function isDemoUser(u = state.user) {
    if (!u) return true;
    if (u.is_demo || u.is_synthetic) return true;
    const em = String(u.email || '').toLowerCase();
    const uid = String(u.uid || '');
    return em.endsWith('@demo.easyloan.ai') || uid.startsWith('demo-') || uid.startsWith('seeded-');
  }

  function resolveActiveApplicantIdentity() {
    // 1. Real signed-in Google / Email applicant FIRST — never overwrite with demo names!
    const u = state.user;
    if (u && u.role === 'business_owner' && !isDemoUser(u)) {
      const previewDemo = (state.activeDemoId && window.ELIdentities && window.ELIdentities[state.activeDemoId]) || null;
      return {
        id: u.uid || 'applicant',
        owner_name: u.display_name || (u.email ? u.email.split('@')[0] : 'Business Applicant'),
        business_name: u.business_name || (state.currentResult && !state.currentResult.is_synthetic && state.currentResult.business_name) || 'My Business',
        photo_url: u.photo_url || '',
        is_real_user: true,
        preview_business_name: previewDemo ? previewDemo.business_name : '',
      };
    }
    // 2. Canonical match by activeDemoId (for demo/seeded switching)
    if (state.activeDemoId && window.ELIdentities && window.ELIdentities[state.activeDemoId]) {
      return window.ELIdentities[state.activeDemoId];
    }
    // 3. Match by activeBusinessData / currentResult business_name
    const bname = String((state.activeBusinessData && state.activeBusinessData.business_name) || (state.currentResult && state.currentResult.business_name) || '').toLowerCase();
    if (bname && window.ELIdentities) {
      const match = Object.values(window.ELIdentities).find((x) => x.business_name.toLowerCase() === bname);
      if (match) return match;
    }
    // 4. Default canonical demo identity
    return (window.ELIdentities && window.ELIdentities['sri-lakshmi-kirana']) || {
      id: 'sri-lakshmi-kirana',
      business_name: 'Sri Lakshmi Kirana',
      owner_name: 'Lakshmi Narayana Rao',
    };
  }

  function clearToasts() {
    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
      state.toastTimer = null;
    }
    const stack = document.getElementById('toastStack');
    if (stack) stack.innerHTML = '';
  }

  function toast(msg, isError = false, expectedSeq = null) {
    if (expectedSeq !== null && expectedSeq !== state.switchSeq) return;
    const now = Date.now();
    if (msg === state.lastToastMsg && (now - state.lastToastTs) < 1200) return;
    state.lastToastMsg = msg;
    state.lastToastTs = now;
    const stack = document.getElementById('toastStack');
    if (!stack) return;
    clearToasts();
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' error' : '');
    el.innerHTML = `${ELIcon(isError ? 'alert-triangle' : 'check-circle', 16)}<span>${esc(msg)}</span>`;
    stack.appendChild(el);
    state.toastTimer = setTimeout(() => { el.remove(); state.toastTimer = null; }, 2800);
  }

  function saveSession(token, user) {
    const prevUser = state.user;
    state.sessionSeq += 1;
    abortInFlightSwitch();
    clearToasts();
    state.lastToastMsg = '';
    state.authNotice = '';
    state.authError = '';
    state.langMenuOpen = false;
    state.mobileMenuOpen = false;
    state.search = '';
    state.cmdkOpen = false;
    state.cmdkQuery = '';
    state.cmdkResults = null;
    if (!user) {
      state.activeDemoId = 'sri-lakshmi-kirana';
      try { localStorage.removeItem(ACTIVE_DEMO_KEY); } catch (_) {}
    } else if (!isDemoUser(user)) {
      state.activeDemoId = null;
    } else if (prevUser && prevUser.role === user.role) {
      try { state.activeDemoId = localStorage.getItem(ACTIVE_DEMO_KEY) || 'sri-lakshmi-kirana'; } catch (_) { state.activeDemoId = 'sri-lakshmi-kirana'; }
    } else {
      state.activeDemoId = 'sri-lakshmi-kirana';
      try { localStorage.setItem(ACTIVE_DEMO_KEY, 'sri-lakshmi-kirana'); } catch (_) {}
    }
    state.activeBusinessData = null;
    state.currentResult = null;
    state.ownerAnalytics = null;
    state.memo = null;
    state.selectedFiles = [];
    state.whatIfAmt = null;
    state.whatIfTenure = null;
    state.adminAppsData = null;
    state.adminOwnersData = null;
    state.adminMgrsData = null;
    state.mgrQueueData = null;
    state.decisions = [];
    state.notifications = [];
    state.unreadNotifs = 0;
    state.adminAppsSearch = '';
    state.adminAppsStatus = '';
    state.adminAppsLang = '';
    state.adminAppsCursor = null;
    state.adminOwnersSearch = '';
    state.adminMgrsSearch = '';
    state.mgrQueueSearch = '';
    state.mgrQueueStatus = '';
    state.mgrQueueLang = '';
    state.mgrQueueBand = '';
    state.mgrQueueMismatchOnly = false;
    state.mgrQueueCursor = null;
    state.adminOverview = null;
    state.mgrAnalyticsV7 = null;
    state.adminPeriodCache = {};
    state.mgrPeriodCache = {};
    state.token = token;
    state.user = user;
    state.ownerApps = [];
    state.ownerAppsLoaded = false;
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
        ${ELMoneyBagLogo(30, 'moneybag-hover')}
        <span class="brand-name">EasyLoan <span>AI</span></span>
      </span>`;
  }

  function langPickerHTML() {
    const langs = window.EASYLOAN_LANGUAGES || [];
    const opts = langs
      .map((l) => `<option value="${l.code}" ${l.code === state.lang ? 'selected' : ''}>${esc(l.native)}</option>`)
      .join('');
    const popItems = langs
      .map((l) => `<button type="button" role="menuitem" class="lang-pop-item ${l.code === state.lang ? 'active' : ''}" data-quick-lang="${l.code}" data-lang-source="popover">${esc(l.native)}</button>`)
      .join('');
    return `
      <div class="lang-select-wrap" role="group" aria-label="Language switcher">
        <button type="button" class="lang-globe-btn" id="langMenuTrigger" aria-label="Open language menu" aria-haspopup="menu" aria-expanded="${state.langMenuOpen ? 'true' : 'false'}">
          ${ELIcon('languages', 15, state.langSpin ? 'anim-lang-spin' : '')}
        </button>
        <select id="globalLangSelect" aria-label="Select Indian language">${opts}</select>
        <div class="lang-popover ${state.langMenuOpen ? '' : 'hidden'}" id="langMenuPopover" role="menu">${popItems}</div>
      </div>`;
  }

  async function applyGlobalLanguage(nextLang, opts = {}) {
    const langs = window.EASYLOAN_LANGUAGES || [];
    const meta = langs.find((l) => l.code === nextLang);
    if (!meta) return;
    if (state.lang === nextLang && !opts.fromLangsTab) {
      state.langMenuOpen = false;
      const pEl = document.getElementById('langMenuPopover');
      const tEl = document.getElementById('langMenuTrigger');
      if (pEl) pEl.classList.add('hidden');
      if (tEl) tEl.setAttribute('aria-expanded', 'false');
      return;
    }
    state.lang = nextLang;
    state.langMenuOpen = false;
    try { localStorage.setItem('easyloan_lang', nextLang); } catch (_) {}
    applyDirAndLang();
    if (state.memo && state.memo.selected_language !== nextLang) state.memo = null;
    state.langSpin = true;
    render();
    const afterSel = document.getElementById('globalLangSelect');
    if (afterSel) {
      afterSel.value = nextLang;
      Array.from(afterSel.options).forEach((o) => { o.selected = o.value === nextLang; });
    }
    setTimeout(() => { state.langSpin = false; }, 450);
    if (opts.source === 'memo') {
      trackEvent('memo_language_switch', { language: nextLang });
    } else {
      trackEvent('language_picker_change', { language: nextLang });
    }
    if (opts.fromLangsTab) {
      toast(`${meta.native} · ${t('adm_langs_active')}`);
      return;
    }
    if (state.currentResult) await loadMemo(state.currentResult);
  }

  function modeChipHTML() {
    if (!state.health) return `<span class="chip"><span class="pill-dot"></span>${esc(t('mode_checking'))}</span>`;
    return `<span class="chip live">${ELIcon('shield-check', 13, 'anim-shield')}${esc(t('mode_live'))}</span>`;
  }

  function currentHeldCount() {
    if (state.route === 'admin') {
      return (state.adminOverview && state.adminOverview.kpis && typeof state.adminOverview.kpis.held_count === 'number')
        ? state.adminOverview.kpis.held_count : null;
    }
    if (state.route === 'manager') {
      return (state.mgrAnalyticsV7 && state.mgrAnalyticsV7.kpis && typeof state.mgrAnalyticsV7.kpis.held_count === 'number')
        ? state.mgrAnalyticsV7.kpis.held_count : null;
    }
    return null;
  }

  function syncShellBadges() {
    const held = currentHeldCount();
    const sideBadge = document.getElementById('sideHeldBadge');
    if (sideBadge) {
      if (held === null) {
        sideBadge.style.display = 'none';
      } else {
        sideBadge.style.display = '';
        sideBadge.textContent = held.toLocaleString('en-IN');
        sideBadge.title = `${held.toLocaleString('en-IN')} Held for Verification`;
      }
    }
    const notifChip = document.getElementById('notifHeldChip');
    if (notifChip) {
      notifChip.textContent = held === null ? 'Loading…' : `${held.toLocaleString('en-IN')} held`;
    }
  }

  function statusChip(st) {
    const s = String(st || '').toUpperCase();
    const lbl = friendlyStatus(s);
    if (s === 'APPROVED' || s === 'VERIFIED') return `<span class="chip chip-green chip-nowrap">${ELIcon('check-circle', 13)}${esc(lbl)}</span>`;
    if (s === 'HOLD' || s === 'REJECTED' || s === 'DECLINED' || s === 'MISSING') return `<span class="chip chip-red chip-nowrap">${ELIcon('alert-triangle', 13)}${esc(lbl)}</span>`;
    if (s === 'ADMIN_VIEWED') return `<span class="chip chip-nowrap">${ELIcon('eye', 13)}Admin Viewed</span>`;
    return `<span class="chip chip-amber chip-nowrap">${ELIcon('clock', 13)}${esc(lbl || 'Pending')}</span>`;
  }

  function miniSparkline(values, color = '#141414') {
    const max = Math.max(1, ...values);
    const pts = values.map((v, i) => `${(i * 54) / Math.max(1, values.length - 1)},${26 - (v / max) * 20}`).join(' ');
    return `<svg width="58" height="30" viewBox="0 0 58 30" fill="none" aria-hidden="true"><polyline points="${pts}" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function miniScoreRing(score, held) {
    const c = 2 * Math.PI * 22;
    const off = c * (1 - Math.max(0, Math.min(100, Number(score || 0))) / 100);
    const stroke = held ? '#C7302B' : '#141414';
    return `
      <svg width="54" height="54" viewBox="0 0 56 56" aria-hidden="true">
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

  function donutChartHTML(entries, centerLabel) {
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
        <svg width="136" height="136" viewBox="0 0 136 136" aria-label="${esc(centerLabel)}">
          <circle cx="68" cy="68" r="52" fill="none" stroke="#ECE9E2" stroke-width="16"/>
          ${segs}
          <text x="68" y="65" text-anchor="middle" font-size="22" font-weight="700" fill="#141414">${total}</text>
          <text x="68" y="82" text-anchor="middle" font-size="10.5" fill="#5C5954">${esc(centerLabel)}</text>
        </svg>
        <div class="donut-legend">${legend}</div>
      </div>`;
  }

  function stackedBarChartHTML(series) {
    const maxTot = Math.max(1, ...series.map((m) => m.approved + m.conditional + m.pending + m.held));
    const cols = series.map((m) => {
      const tot = m.approved + m.conditional + m.pending + m.held;
      const hPct = Math.max(8, Math.round((tot / maxTot) * 100));
      const pA = tot ? (m.approved / tot) * 100 : 0;
      const pC = tot ? (m.conditional / tot) * 100 : 0;
      const pP = tot ? (m.pending / tot) * 100 : 0;
      const pH = tot ? (m.held / tot) * 100 : 0;
      return `
        <div class="stacked-col" title="${m.month}: ${m.approved} Approved, ${m.conditional} Conditional, ${m.pending} Pending, ${m.held} Held">
          <div class="stacked-bar" style="height:${hPct}%;">
            <div class="seg-app" style="height:${pA}%;"></div>
            <div class="seg-cond" style="height:${pC}%;"></div>
            <div class="seg-pend" style="height:${pP}%;"></div>
            <div class="seg-hold" style="height:${pH}%;"></div>
          </div>
          <span class="stacked-lbl">${esc(m.month)}</span>
        </div>`;
    }).join('');
    return `
      <div class="stacked-chart">${cols}</div>
      <div class="stacked-legend">
        <span><span class="legend-dot" style="background:#141414;"></span>Approved</span>
        <span><span class="legend-dot" style="background:#6B6760;"></span>Conditional</span>
        <span><span class="legend-dot" style="background:#C5BFB5;"></span>Pending</span>
        <span><span class="legend-dot" style="background:#C7302B;"></span>Held</span>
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

  // ==================== 1. CONSUMER HOMEPAGE (ZERO TECH JARGON) ====================
  function renderLanding() {
    return window.ELPhase8.renderHomepage({
      t,
      brandMark,
      langPickerHTML,
      samples: state.samples,
      publicStats: state.publicStats,
    });
  }

  // ==================== 2. SPLIT-SCREEN LOGIN (MAROON-INK + REAL GOOGLE G + SEGREGATED DEMO) ====================
  function renderLogin() {
    const seeded = (state.authConfig && state.authConfig.seeded_demo_accounts) || [
      { email: 'owner@demo.easyloan.ai', password_hint: 'demo1234', role: 'business_owner', label: 'Business Applicant · Score 88' },
      { email: 'manager@demo.easyloan.ai', password_hint: 'demo1234', role: 'bank_manager', label: 'Bank Manager · Hyderabad Branch' },
      { email: 'admin@demo.easyloan.ai', password_hint: 'demo1234', role: 'super_admin', label: 'Admin · Oversight Desk' },
    ];
    const langOpts = (window.EASYLOAN_LANGUAGES || []).map((l) => `<option value="${l.code}" ${l.code === state.lang ? 'selected' : ''}>${esc(l.native)}</option>`).join('');

    let formBody = '';
    if (state.authMode === 'forgot') {
      formBody = `
        <form id="forgotForm" style="display:flex;flex-direction:column;gap:10px;">
          <input class="input" id="forgotIdent" type="text" required placeholder="Registered email or mobile number" />
          <button type="submit" class="btn btn-accent btn-full">${ELIcon('key-round', 15)}Send Reset Instructions</button>
          <button type="button" class="btn btn-ghost btn-sm" data-auth-mode="signin">Back to Sign In</button>
        </form>`;
    } else if (state.authMode === 'signup' && state.loginRole === 'business_owner') {
      formBody = `
        <form id="ownerSignupForm" style="display:flex;flex-direction:column;gap:8px;">
          <div class="form-grid-2">
            <input class="input" id="ownName" required placeholder="Full name *" />
            <input class="input" id="ownMobile" required placeholder="Mobile number *" />
          </div>
          <div class="form-grid-2">
            <input class="input" id="ownEmail" type="email" required placeholder="Email address *" />
            <div class="pw-wrap"><input class="input" id="ownPass" type="password" minlength="6" required placeholder="Password (min 6) *" /><button type="button" class="pw-toggle" data-pw-toggle="ownPass" aria-label="Show password">${ELIcon('eye', 16)}</button></div>
          </div>
          <div class="form-grid-2">
            <input class="input" id="ownBiz" required placeholder="Shop / Business name *" />
            <select class="input" id="ownType" aria-label="Business type">
              <option value="kirana">Kirana / Grocery</option>
              <option value="retail">Retail / Boutique</option>
              <option value="manufacturing">Manufacturing</option>
              <option value="services">Services</option>
              <option value="other">Other Small Business</option>
            </select>
          </div>
          <div class="form-grid-2">
            <input class="input" id="ownGstin" placeholder="GSTIN (optional, masked)" />
            <input class="input" id="ownUdyam" placeholder="Udyam No. (optional, masked)" />
          </div>
          <div class="form-grid-2">
            <input class="input" id="ownCity" placeholder="City" />
            <input class="input" id="ownState" placeholder="State" />
          </div>
          <select class="input" id="ownLang" aria-label="Preferred language">${langOpts}</select>
          <label style="display:flex;align-items:flex-start;gap:8px;font-size:12px;color:var(--muted);cursor:pointer;">
            <input type="checkbox" id="ownConsent" style="margin-top:3px;" />
            <span>I agree to review of my uploaded statements with my ID numbers masked.</span>
          </label>
          <button type="submit" class="btn btn-accent btn-full">${ELIcon('store', 15)}Create Business Applicant Account</button>
        </form>`;
    } else if (state.authMode === 'signup' && state.loginRole === 'bank_manager') {
      formBody = `
        <form id="mgrSignupForm" style="display:flex;flex-direction:column;gap:8px;">
          <div class="form-grid-2">
            <input class="input" id="mgrName" required placeholder="Full name *" />
            <input class="input" id="mgrMobile" required placeholder="Work mobile *" />
          </div>
          <div class="form-grid-2">
            <input class="input" id="mgrEmail" type="email" required placeholder="Work email *" />
            <div class="pw-wrap"><input class="input" id="mgrPass" type="password" minlength="6" required placeholder="Password (min 6) *" /><button type="button" class="pw-toggle" data-pw-toggle="mgrPass" aria-label="Show password">${ELIcon('eye', 16)}</button></div>
          </div>
          <div class="card-sub" style="font-size:11.5px;margin-top:-2px;">Bank manager requests are verified by your branch before live approvals are enabled.</div>
          <div class="form-grid-2">
            <input class="input" id="mgrBank" required placeholder="Bank name *" />
            <input class="input" id="mgrBranch" required placeholder="Branch *" />
          </div>
          <div class="form-grid-2">
            <input class="input" id="mgrCity" placeholder="City" />
            <input class="input" id="mgrEmpId" required placeholder="Employee ID *" />
          </div>
          <select class="input" id="mgrRole" aria-label="Bank role">
            <option value="loan_officer">Loan Officer</option>
            <option value="branch_manager">Bank Manager</option>
          </select>
          <input class="input" id="mgrInviteCode" placeholder="Branch invite code (optional)" />
          <button type="submit" class="btn btn-maroon btn-full">${ELIcon('landmark', 15)}Request Bank Manager Access</button>
        </form>`;
    } else {
      formBody = `
        <form id="loginForm" style="display:flex;flex-direction:column;gap:8px;">
          <div>
            <label class="form-lbl" for="loginIdent">Email or mobile number</label>
            <input class="input" id="loginIdent" type="text" required placeholder="you@business.in" />
          </div>
          <div>
            <label class="form-lbl" for="loginPass">Password</label>
            <div class="pw-wrap"><input class="input" id="loginPass" type="password" required minlength="6" placeholder="${esc(t('login_pass_ph'))}" /><button type="button" class="pw-toggle" data-pw-toggle="loginPass" aria-label="Show password">${ELIcon('eye', 16)}</button></div>
          </div>
          <div class="login-links-row">
            <button type="button" class="btn btn-ghost btn-sm" data-auth-mode="signup">${esc(t('tab_signup'))}</button>
            <button type="button" class="btn btn-ghost btn-sm" data-auth-mode="forgot">${esc(t('forgot_pw'))}</button>
          </div>
          <button type="submit" class="auth3-submit-btn">${esc(t('tab_signin'))}</button>
        </form>`;
    }

    const demoAccountsCollapsed = `
      <details class="faq-item" style="margin-top:8px;background:#fff;border-radius:10px;" ${state.demoAccExpanded ? 'open' : ''}>
        <summary style="padding:8px 11px;font-size:11.5px;">
          <span>${esc(t('demo_accounts_toggle'))}</span>
          ${ELIcon('chevron-down', 14)}
        </summary>
        <div style="padding:0 11px 9px;">
          ${seeded.map((a) => `
            <div class="demo-acc-row">
              <div style="min-width:0;">
                <strong style="display:block;font-size:11.5px;">${esc(a.email)}</strong>
                <span class="card-sub" style="font-size:10.5px;">${esc(a.label)} · pw: demo1234</span>
              </div>
              <button type="button" class="btn btn-outline btn-sm" data-seeded-login="${esc(a.email)}">${esc(t('btn_fill_login'))}</button>
            </div>`).join('')}
        </div>
      </details>`;

    return `
      <section class="auth3-section">
        <div class="auth3-grid">
          <main class="auth3-left">
            <div class="auth3-form-wrap">
              <div class="auth3-topbar">
                <button type="button" class="btn btn-ghost btn-sm" data-nav="landing" style="padding-inline-start:0;">${ELIcon('arrow-left', 14)}${esc(t('nav_home'))}</button>
                ${langPickerHTML()}
              </div>

              <h1 class="auth3-title">${state.authMode === 'signup' ? (state.loginRole === 'bank_manager' ? 'Request bank access' : 'Create an account') : (state.authMode === 'forgot' ? 'Reset password' : esc(t('login_title')))}</h1>
              <p class="auth3-sub">${state.authMode === 'signup' ? 'Choose your account type below — Admin access is invite-only.' : esc(t('login_sub'))}</p>

              <!-- 1) Google OAuth Button (Auth Section 3 top placement) -->
              <button type="button" class="auth3-google-btn" id="googleLoginBtn">
                ${ELGoogleGLogo(17)}<span>${state.authMode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}</span>
              </button>

              <div class="divider">or</div>

              ${state.authMode === 'signup' ? `
              <div class="role-cards-3" role="radiogroup" aria-label="Account type" style="grid-template-columns:1fr 1fr;margin-bottom:10px;">
                <button type="button" class="role-card ${state.loginRole === 'business_owner' ? 'active' : ''}" data-pick-role="business_owner">
                  ${ELAvatar('business_owner', 30, 'Business Applicant', 'applicant')}
                  <strong>${esc(t('role_owner_title'))}</strong>
                </button>
                <button type="button" class="role-card ${state.loginRole === 'bank_manager' ? 'active' : ''}" data-pick-role="bank_manager">
                  ${ELAvatar('bank_manager', 30, 'Bank Manager', 'manager')}
                  <strong>${esc(t('role_mgr_title'))}</strong>
                </button>
              </div>` : ''}

              ${state.authError ? `<div class="field-err" role="alert">${esc(state.authError)}</div>` : ''}
              ${state.authNotice ? `<div class="oversight-banner" role="status" style="margin:8px 0 10px;font-size:12px;">${ELIcon('shield-check', 15)}<span>${esc(state.authNotice)}</span></div>` : ''}

              <!-- 2) Sign In / Sign Up / Forgot Form -->
              ${formBody}
              ${state.authMode === 'signup' ? `<div style="text-align:center;margin-top:8px;"><button type="button" class="btn btn-ghost btn-sm" data-auth-mode="signin">Already have an account? Sign In</button></div>` : ''}

              <p class="auth3-terms">By continuing, you agree to our <a href="#terms" data-info="terms">Terms of Service</a> and <a href="#privacy" data-info="privacy">Privacy Policy</a>.</p>

              <!-- 3) Compact Segregated Demo Section -->
              <div class="divider">${esc(t('just_exploring'))}</div>
              <div class="demo-seg-box auth3-demo-box">
                <div class="auth3-demo-row">
                  <button type="button" class="btn btn-outline btn-sm" data-demo="business_owner">${ELIcon('store', 14)}<span>Business</span></button>
                  <button type="button" class="btn btn-outline btn-sm" data-demo="bank_manager">${ELIcon('landmark', 14)}<span>Bank Mgr</span></button>
                  <button type="button" class="btn btn-outline btn-sm" data-demo="super_admin">${ELIcon('shield-check', 14)}<span>Admin</span></button>
                </div>
                ${demoAccountsCollapsed}
              </div>
            </div>
          </main>

          ${window.ELPhase8.renderLoginLeftPanel({ brandMark, t })}
        </div>
      </section>`;
  }

  // ==================== SHARED MINIMALS.CC SHELL (GROUPED SIDEBAR + ⌘K TOPBAR) ====================
  function sidebarRoleBadgeHTML(role) {
    if (role === 'admin') {
      return `<span class="sidebar-role-badge role-admin" title="Admin" aria-label="Admin role">${ELIcon('shield-check', 12)}</span>`;
    }
    if (role === 'manager') {
      return `<span class="sidebar-role-badge role-manager" title="Bank Manager" aria-label="Bank Manager role">${ELIcon('landmark', 12)}</span>`;
    }
    return `<span class="sidebar-role-badge role-owner" title="Business Applicant" aria-label="Business Applicant role">${ELIcon('store', 12)}</span>`;
  }

  function renderShell(role, navGroups, bodyHTML) {
    const fallbackName = role === 'admin' ? 'Vikramaditya Sharma' : (role === 'manager' ? 'Anitha Reddy' : 'Lakshmi Narayana Rao');
    const appIdent = role === 'owner' ? resolveActiveApplicantIdentity() : null;
    const baseUser = state.user || {
      uid: role === 'admin' ? 'seeded-admin' : (role === 'manager' ? 'seeded-manager' : 'seeded-owner'),
      display_name: fallbackName,
      email: role === 'admin' ? 'admin@demo.easyloan.ai' : (role === 'manager' ? 'manager@demo.easyloan.ai' : 'owner@demo.easyloan.ai'),
      role: role === 'admin' ? 'super_admin' : (role === 'manager' ? 'bank_manager' : 'business_owner'),
      is_demo: true,
    };
    const user = (role === 'owner' && appIdent)
      ? { ...baseUser, uid: appIdent.id, display_name: appIdent.owner_name, business_name: appIdent.business_name }
      : baseUser;
    const avatarKey = (role === 'owner' && appIdent) ? appIdent.id : (user.uid || (role === 'admin' ? 'super_admin' : (role === 'manager' ? 'bank_manager' : 'business_owner')));
    const heldCount = currentHeldCount();

    const sideHTML = navGroups.map((g) => `
      <div class="side-group-lbl">${esc(t(g.groupKey))}</div>
      ${g.items.map((it) => `
        <button type="button" class="side-item ${state.subTab === it.id ? 'active' : ''}" data-subtab="${it.id}">
          ${ELIcon(it.icon, 18)}
          <span>${esc(t(it.labelKey))}</span>
          ${it.badgeSlot ? `<span class="nav-badge" id="sideHeldBadge" style="${it.badge === null ? 'display:none;' : ''}" title="${it.badge !== null ? esc(it.badge.toLocaleString('en-IN') + ' Held for Verification') : ''}" aria-label="${it.badge !== null ? esc(it.badge + ' held') : 'Held count'}">${it.badge !== null ? Number(it.badge).toLocaleString('en-IN') : ''}</span>` : (it.badge ? `<span class="nav-badge" title="${esc(it.badgeTitle || (it.badge.toLocaleString('en-IN') + ' Held for Verification'))}" aria-label="${esc(it.badgeTitle || (it.badge + ' held'))}">${Number(it.badge).toLocaleString('en-IN')}</span>` : '')}
        </button>`).join('')}`).join('');

    const flatItems = navGroups.flatMap((g) => g.items).slice(0, 5);
    const bottomButtons = flatItems.map((it) => `
      <button type="button" class="${state.subTab === it.id ? 'active' : ''}" data-subtab="${it.id}" aria-label="${esc(t(it.labelKey))}">
        ${ELIcon(it.icon, 18)}<span>${esc(t(it.labelKey))}</span>
      </button>`).join('');

    const unread = state.unreadNotifs || (heldCount > 0 ? 1 : 0);
    const notifRows = (state.notifications || []).map((n) => `
      <div class="notif-row" data-notif-route="${esc(n.target_route || '')}">
        <span style="color:${n.type === 'warning' ? 'var(--accent)' : (n.type === 'success' ? '#007867' : '#5C5954')};margin-top:2px;">
          ${ELIcon(n.type === 'warning' ? 'alert-triangle' : (n.type === 'success' ? 'check-circle' : 'activity'), 16)}
        </span>
        <div style="flex:1;min-width:0;">
          <strong style="display:block;font-size:12.5px;">${esc(n.title)}</strong>
          <span class="card-sub" style="display:block;font-size:11.5px;">${esc(n.subtitle)}</span>
          <span class="card-sub" style="font-size:10.5px;">${esc(n.time)}</span>
        </div>
      </div>`).join('');

    const notifHTML = `
      <div class="notif-panel ${state.notifOpen ? '' : 'hidden'}" id="notifDropdown" role="menu">
        <div class="avatar-menu-head" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div><strong>Notifications</strong><small>${unread} unread alert(s)</small></div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="chip" id="notifHeldChip">${heldCount === null ? 'Loading…' : `${heldCount.toLocaleString('en-IN')} held`}</span>
            <button type="button" class="btn btn-ghost btn-sm" id="notifCloseBtn" aria-label="Close notifications" style="padding:2px 6px;">${ELIcon('x', 14)}</button>
          </div>
        </div>
        <div id="notifDropdownBody">${notifRows || `<div class="card-sub" style="padding:10px;">GST vs Bank mismatch &gt;25% flags require verification.</div>`}</div>
      </div>`;

    const showRoleSwitchers = isDemoUser(baseUser) && role !== 'owner';
    const menuHTML = `
      <div class="avatar-menu ${state.avatarMenuOpen ? '' : 'hidden'}" id="avatarDropdown" role="menu">
        <div class="avatar-menu-head">
          <strong>${esc(user.display_name || user.email)}</strong>
          <small>${esc(user.email)}</small>
        </div>
        ${showRoleSwitchers ? `
        <button type="button" class="menu-item" data-seeded-login="owner@demo.easyloan.ai">${ELIcon('store', 15)}Switch: Business Applicant</button>
        <button type="button" class="menu-item" data-seeded-login="manager@demo.easyloan.ai">${ELIcon('landmark', 15)}Switch: Bank Manager</button>
        <button type="button" class="menu-item" data-seeded-login="admin@demo.easyloan.ai">${ELIcon('shield-check', 15)}Switch: Admin</button>` : ''}
        <button type="button" class="menu-item" id="menuTakeTour">${ELIcon('compass', 15)}Take Product Tour</button>
        <button type="button" class="menu-item" data-subtab="settings">${ELIcon('settings', 15)}${esc(t('nav_settings'))}</button>
        <button type="button" class="menu-item" id="menuSignOut">${ELIcon('log-out', 15)}${esc(t('btn_signout'))}</button>
      </div>`;

    return `
      <div class="app-shell">
        <div class="mobile-side-backdrop ${state.mobileMenuOpen ? 'open' : ''}" id="mobileSideBackdrop" aria-hidden="true"></div>
        <aside class="sidebar ${state.mobileMenuOpen ? 'mobile-open' : ''}" aria-label="Sidebar navigation">
          <div style="padding:4px 8px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
            ${brandMark()}
            <button type="button" class="icon-btn mobile-side-close" id="mobileSideCloseBtn" aria-label="Close menu">${ELIcon('x', 18)}</button>
          </div>
          <div class="sidebar-profile" title="${esc(user.display_name)}">
            ${sidebarRoleBadgeHTML(role)}
            ${ELAvatar(avatarKey, 40, user.display_name, role === 'admin' ? 'admin' : (role === 'manager' ? 'manager' : 'applicant'), (appIdent && appIdent.photo_url) || user.photo_url || '')}
            <div style="min-width:0;flex:1;">
              <strong class="side-user-name" title="${esc(user.display_name)}">${esc(user.display_name)}</strong>
              <span>${role === 'admin' ? esc(t('role_admin_title')) : (role === 'manager' ? esc(t('role_mgr_title')) : esc((appIdent && appIdent.business_name) || t('role_owner_title')))}</span>
            </div>
          </div>
          <nav class="side-nav">${sideHTML}</nav>
          <div style="border-top:1px solid var(--border);padding-top:10px;">
            <button type="button" class="side-item" id="sideSignOut">${ELIcon('log-out', 17)}<span>${esc(t('btn_signout'))}</span></button>
          </div>
        </aside>

        <div class="main-col">
          <header class="topbar">
            <button type="button" class="icon-btn mobile-menu-btn" id="mobileMenuBtn" aria-label="Open menu" aria-expanded="${state.mobileMenuOpen ? 'true' : 'false'}">${ELIcon('menu', 18)}</button>
            <div class="search-box">
              ${ELIcon('search', 16)}
              <input id="topbarSearch" type="search" value="${esc(state.search)}" placeholder="${esc(t('search_ph'))}" aria-label="Search" />
              <span class="kbd-chip">⌘K</span>
            </div>
            <div class="topbar-right">
              ${langPickerHTML()}
              ${modeChipHTML()}
              <button type="button" class="tour-trigger-btn" id="tourReplayBtn" title="Take a guided product tour" aria-label="Product Tour">
                ${ELIcon('compass', 15)}<span>Tour</span>
              </button>
              <button type="button" class="icon-btn" id="notifBtn" aria-label="Notifications">
                ${ELIcon('bell', 16, unread > 0 ? 'anim-bell' : '')}${unread > 0 ? '<span class="notif-dot"></span>' : ''}
              </button>
              <button type="button" class="icon-btn" data-subtab="settings" aria-label="Settings">${ELIcon('settings', 16)}</button>
              <button type="button" class="avatar-btn" id="avatarMenuBtn" aria-label="Account menu" aria-expanded="${state.avatarMenuOpen}">
                ${ELAvatar(avatarKey, 34, user.display_name, role === 'admin' ? 'admin' : (role === 'manager' ? 'manager' : 'applicant'), (appIdent && appIdent.photo_url) || user.photo_url || '')}
              </button>
              ${notifHTML}
              ${menuHTML}
            </div>
          </header>

          <main class="dash-content shell-content-swap" id="shellMain">${bodyHTML}${renderStatusFooter()}</main>
        </div>

        <nav class="mobile-nav" aria-label="Mobile navigation">${bottomButtons}</nav>
      </div>`;
  }

  function renderStatusFooter() {
    return `
      <footer class="app-status-footer">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span class="chip chip-green" style="padding:2px 8px;font-size:11px;">${ELIcon('shield-check', 12)}Private &amp; Secure</span>
          <span>ID numbers masked (last 4 only)</span>
          <span>13 Indian languages</span>
        </div>
        <span>EasyLoan AI · Fair Loans · Clear Terms · Illustrative 14% yearly rate</span>
      </footer>`;
  }

  function renderNotFound() {
    return `
      <div class="error-page page-enter">
        ${ELIllustrations.emptyState()}
        <h1 style="margin:0;font-size:28px;">${esc(t('not_found_title'))}</h1>
        <p class="card-sub" style="max-width:440px;font-size:14px;">${esc(t('not_found_desc'))}</p>
        <div style="display:flex;gap:10px;margin-top:8px;">
          <button type="button" class="btn btn-accent" data-nav="landing">${ELIcon('home', 16)}Go Home</button>
          <button type="button" class="btn btn-outline" data-nav="login">${ELIcon('users', 16)}Sign In</button>
        </div>
      </div>`;
  }

  function renderCmdK() {
    const root = document.getElementById('cmdkRoot');
    if (!root) return;
    if (!state.cmdkOpen) { root.innerHTML = ''; return; }
    const res = state.cmdkResults || { applications: [], owners: [], banks: [] };
    const appsHTML = (res.applications || []).map((a) => `
      <button type="button" class="cmdk-item" data-cmdk-app="${esc(a.id)}">
        <div class="cell-person">${ELAvatar(a.id, 28, a.business_name)}<div><strong style="font-size:13px;">${esc(a.business_name)}</strong><div class="card-sub">${esc(a.city)} · ${esc(a.id)}</div></div></div>
        <span class="chip ${scoreChipClass(a.score, a.status === 'HOLD')}">${a.score}/100${a.status === 'HOLD' ? ' · HOLD' : ''}</span>
      </button>`).join('');
    const ownersHTML = (res.owners || []).map((o) => `
      <button type="button" class="cmdk-item" data-cmdk-nav="admin/owners">
        <div><strong style="font-size:13px;">${esc(o.display_name)}</strong><div class="card-sub">${esc(o.business_name)} · ${esc(o.city)}</div></div>
        <span class="chip">Owner</span>
      </button>`).join('');
    const banksHTML = (res.banks || []).map((b) => `
      <button type="button" class="cmdk-item" data-cmdk-nav="admin/managers">
        <div style="display:flex;align-items:center;gap:8px;">${ELIcon('landmark', 15)}<strong style="font-size:13px;">${esc(b.bank_name)}</strong></div>
        <span class="chip">Partner Bank</span>
      </button>`).join('');

    root.innerHTML = `
      <div class="cmdk-backdrop" id="cmdkBackdrop" role="dialog" aria-modal="true" aria-label="Global Command Search">
        <div class="cmdk-modal">
          <div class="cmdk-input-row">
            ${ELIcon('search', 18)}
            <input id="cmdkInput" type="search" value="${esc(state.cmdkQuery)}" placeholder="${esc(t('cmdk_placeholder'))}" autofocus />
            <button type="button" class="btn btn-ghost btn-sm" id="cmdkCloseBtn">ESC</button>
          </div>
          <div class="cmdk-results">
            ${appsHTML ? `<div class="cmdk-group-lbl">Applications</div>${appsHTML}` : ''}
            ${ownersHTML ? `<div class="cmdk-group-lbl">Business Applicants (8,500+)</div>${ownersHTML}` : ''}
            ${banksHTML ? `<div class="cmdk-group-lbl">Partner Banks (25)</div>${banksHTML}` : ''}
            ${!appsHTML && !ownersHTML && !banksHTML ? `<div class="card-sub" style="padding:18px;text-align:center;">Type a business name (e.g. Kirana), city, owner, or bank name.</div>` : ''}
          </div>
        </div>
      </div>`;

    document.getElementById('cmdkCloseBtn').onclick = () => { state.cmdkOpen = false; renderCmdK(); };
    document.getElementById('cmdkBackdrop').onclick = (e) => { if (e.target.id === 'cmdkBackdrop') { state.cmdkOpen = false; renderCmdK(); } };
    const inp = document.getElementById('cmdkInput');
    if (inp) {
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
      inp.oninput = async () => {
        state.cmdkQuery = inp.value;
        await runGlobalSearch(state.cmdkQuery);
      };
    }
    root.querySelectorAll('[data-cmdk-app]').forEach((b) => {
      b.onclick = async () => {
        state.cmdkOpen = false;
        renderCmdK();
        await openDrawer(b.dataset.cmdkApp, state.route === 'admin');
      };
    });
    root.querySelectorAll('[data-cmdk-nav]').forEach((b) => {
      b.onclick = async () => {
        state.cmdkOpen = false;
        renderCmdK();
        const [rt, sub] = b.dataset.cmdkNav.split('/');
        await navigate(rt, sub);
      };
    });
  }

  // ==================== 3. SUPER ADMIN DASHBOARD (MINIMALS.CC SHELL) ====================
  function renderAdminBody() {
    if (state.subTab === 'applications') return renderAdminApplications();
    if (state.subTab === 'managers') return renderAdminManagers();
    if (state.subTab === 'owners') return renderAdminOwners();
    if (state.subTab === 'decisions') return renderManagerDecisions();
    if (state.subTab === 'samples') return renderOwnerSamples();
    if (state.subTab === 'languages') return renderAdminLanguages();
    if (state.subTab === 'settings') return renderSettings('admin');
    return renderAdminAnalytics();
  }

  function renderAdminAnalytics() {
    const ov = state.adminOverview;
    if (!ov) return `<div class="pastel-kpi-4">${Array(4).fill('<div class="pastel-kpi pastel-mint"><div class="skeleton" style="width:100%;height:78px;"></div></div>').join('')}</div>`;
    const k = ov.kpis;
    const st = ov.status_breakdown;
    const P6 = window.ELPhase6;

    const statusDonut = P6.colorfulDonutHTML([
      { label: 'Approved', color: '#00A76F', val: st.APPROVED || 0 },
      { label: 'Conditional', color: '#FFAB00', val: st.CONDITIONAL || 0 },
      { label: 'Pending', color: '#006C9C', val: st.PENDING_REVIEW || 0 },
      { label: 'Held (Verify)', color: '#C7302B', val: st.HOLD || 0 },
      { label: 'Rejected', color: '#637381', val: st.REJECTED || 0 },
    ], 'Applications');

    const activityFeed = (ov.loan_requesting_people || []).slice(0, 5).map((p, i) => `
      <div class="feed-item">
        ${ELAvatar(p.id, 38, p.owner_name)}
        <div class="feed-body">
          <strong>${esc(p.business_name)} · ${p.score}/100</strong>
          <span>${esc(p.owner_name)} · ${esc(p.city)} · ${esc(p.language.toUpperCase())} · ${esc(p.amount_display)}</span>
        </div>
        <span class="feed-time">${['2m ago', '11m ago', '24m ago', '1h ago', '2h ago'][i] || 'Today'}</span>
      </div>`).join('');

    const timelineColors = ['#00A76F', '#00B8D9', '#FFAB00', '#C7302B', '#7635DC'];
    const decTimeline = (state.decisions || []).slice(0, 5).map((d, i) => `
      <li><span class="dot" style="border-color:${timelineColors[i % timelineColors.length]};background:${timelineColors[i % timelineColors.length]};"></span>
      <strong>${esc(friendlyStatus(d.decision))} · ${esc(d.business_name)}</strong>
      <div class="card-sub">${esc(d.reason)}</div>
      <div class="card-sub" style="font-size:10.5px;">${esc(d.manager_name)} · ${esc(fmtDecisionTime(d.timestamp))}</div></li>`).join('') || `
      <li><span class="dot" style="border-color:#00A76F;background:#00A76F;"></span><strong>Sri Lakshmi Kirana · Score 88</strong><div class="card-sub">Low risk · Rs 14.9 lakh / 36m eligible</div></li>
      <li><span class="dot" style="border-color:#C7302B;background:#C7302B;"></span><strong>QuickDeals Wholesale · HELD</strong><div class="card-sub">GST Rs 55L vs Bank Rs 31L (44% gap)</div></li>
      <li><span class="dot" style="border-color:#FFAB00;background:#FFAB00;"></span><strong>Ananya Textiles · Score 68</strong><div class="card-sub">Conditional · 24m tenure</div></li>
      <li><span class="dot" style="border-color:#006C9C;background:#006C9C;"></span><strong>${(k.total_applications || 0).toLocaleString('en-IN')} Apps Indexed</strong><div class="card-sub">Instant portfolio summary active</div></li>`;

    return `
      <div class="page-head">
        <div>
          <h1>${esc(istGreeting((state.user && state.user.display_name) || 'Admin'))}</h1>
          <p>Platform Analytics across <strong>${(k.total_users || 10000).toLocaleString('en-IN')}</strong> users, <strong>${k.active_banks_count}</strong> partner banks &amp; <strong>${k.languages_used_count}</strong> Indian languages</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-accent btn-sm" id="adminExportCsvBtn" data-export-csv="1">${ELIcon('download', 14)}${esc(t('btn_export_csv'))}</button>
          <button type="button" class="btn btn-outline btn-sm" data-subtab="applications">${ELIcon('clipboard-check', 14)}${esc(t('adm_browse_all'))}</button>
        </div>
      </div>

      <!-- Row 1: 4 Colorful Pastel KPI Cards (Minimals.cc Reference Style) -->
      <div class="pastel-kpi-4">
        ${P6.pastelKpiCard('pastel-mint', 'clipboard-check', '+14.2%', true, t('kpi_total_apps'), (k.total_applications || 0).toLocaleString('en-IN'), k.total_applications, [48, 62, 55, 78, 72, 95, 88], '#007867', { counterId: 'adm-apps', hintKey: 'total applications' })}
        ${P6.pastelKpiCard('pastel-lav', 'users', '+8.6%', true, t('kpi_active_users'), (k.total_users || 10000).toLocaleString('en-IN'), k.total_users, [35, 58, 49, 72, 64, 84, 92], '#7635DC', { counterId: 'adm-users', hintKey: 'active users' })}
        ${P6.pastelKpiCard('pastel-amber', 'wallet', '+11.4%', true, t('kpi_portfolio_val'), k.total_recommended_display, Number((k.total_recommended_value || 0) / 10000000), [22, 40, 34, 58, 62, 74, 89], '#B76E00', { prefix: 'Rs ', suffix: ' Cr', decimals: 1, counterId: 'adm-val', hintKey: 'portfolio value' })}
        ${P6.pastelKpiCard('pastel-coral', 'alert-triangle', '-2.4%', false, t('kpi_held_verify'), (k.held_count || 0).toLocaleString('en-IN'), k.held_count, [70, 56, 68, 48, 60, 42, 46], '#B71D18', { counterId: 'adm-held', hintKey: 'held for verification' })}
      </div>

      <!-- Row 2: Colorful 4-Slice Donut (4 cols) + Grouped Vertical Monthly Bars (8 cols) -->
      <div class="grid-12">
        <div class="col-4">
          <div class="card stagger-item" data-hint-key="applications by status" style="height:100%;margin-bottom:0;--stagger-i:1;">
            <div class="card-head"><h2 class="card-title">${ELIcon('gauge', 17, 'anim-gauge')}${esc(t('adm_apps_by_status'))}</h2></div>
            ${statusDonut}
          </div>
        </div>
        <div class="col-8">
          <div class="card stagger-item" data-hint-key="monthly underwriting volume" style="height:100%;margin-bottom:0;--stagger-i:2;">
            <div class="card-head">
              <div>
                <h2 class="card-title">${ELIcon('bar-chart-3', 17)}${esc(t('adm_monthly_vol'))}</h2>
                <p class="card-sub">(+43%) vs prior period across 25 partner banks</p>
              </div>
              <div class="segmented">
                <button type="button" class="${state.adminPeriod === '6m' ? 'active' : ''}" data-admin-period="6m">6 Months</button>
                <button type="button" class="${state.adminPeriod === 'ytd' ? 'active' : ''}" data-admin-period="ytd">YTD (12m)</button>
              </div>
            </div>
            <div id="adminVolumeChartSlot" class="chart-swap-slot">${P6.groupedMonthlyBarsHTML(ov.monthly_stacked || [])}</div>
          </div>
        </div>
      </div>

      <!-- Row 3: Horizontal Comparison Bars (Top States, 7 cols) + 5-Axis Radar Chart (5 cols) -->
      <div class="grid-12">
        <div class="col-8">
          <div class="card stagger-item" data-hint-key="regional msme volume" style="height:100%;margin-bottom:0;--stagger-i:3;">
            <div class="card-head">
              <div>
                <h2 class="card-title">${ELIcon('building-2', 17)}${esc(t('adm_regional_vol'))}</h2>
                <p class="card-sub">Top Indian states ranked by total underwriting volume</p>
              </div>
              <span class="chip chip-green">${k.active_banks_count} Partner Banks</span>
            </div>
            ${P6.horizontalStatesHTML(ov.top_states || [])}
          </div>
        </div>
        <div class="col-4">
          <div class="card stagger-item" data-hint-key="risk factor profile" style="height:100%;margin-bottom:0;--stagger-i:4;">
            <div class="card-head"><h2 class="card-title">${ELIcon('shield-check', 17, 'anim-shield')}${esc(t('adm_risk_profile'))}</h2></div>
            ${P6.radarChartHTML(ov.radar_profile)}
          </div>
        </div>
      </div>

      <!-- Row 4: Activity Feed (8 cols) + Decision Timeline (4 cols) -->
      <div class="grid-12" id="adminTablesRow">
        <div class="col-8">
          <div class="card stagger-item" style="margin-bottom:0;--stagger-i:5;">
            <div class="card-head">
              <h2 class="card-title">${ELIcon('activity', 17)}${esc(t('adm_recent_feed'))}</h2>
              <button type="button" class="btn btn-outline btn-sm" data-subtab="applications">View all ${(k.total_applications || 0).toLocaleString('en-IN')} ${ELIcon('chevron-right', 13)}</button>
            </div>
            ${activityFeed}
          </div>
        </div>
        <div class="col-4">
          <div class="card stagger-item" style="margin-bottom:0;--stagger-i:6;">
            <div class="card-head">
              <h2 class="card-title">${ELIcon('clock', 17)}${esc(t('adm_audit_timeline'))}</h2>
              <span class="chip">${(ov.decisions_count || 0).toLocaleString('en-IN')}</span>
            </div>
            <ul class="timeline">${decTimeline}</ul>
          </div>
        </div>
      </div>

      ${ov.scale_meta ? `<div class="oversight-banner" style="margin-top:18px;">${ELIcon('shield-check', 16)}<span><strong>Data Source Note:</strong> ${esc(ov.scale_meta.data_source_note)}</span></div>` : ''}`;
  }

  function adminAppsResultsInner(pg) {
    const rows = (pg.applications || []).map((p) => `
      <tr style="cursor:pointer;" data-admin-inspect="${esc(p.id)}">
        <td><div class="cell-person">${ELAvatar(p.id, 34, p.owner_name || p.business_name)}<div><strong>${esc(p.business_name)}</strong><div class="card-sub">${esc(p.owner_name || 'Owner')} · ${esc(p.id)}</div></div></div></td>
        <td>${esc(p.city || 'India')} · <span class="chip" style="padding:1px 6px;font-size:10.5px;">${esc((p.language || 'en').toUpperCase())}</span></td>
        <td><strong>${p.score}/100</strong></td>
        <td>${esc(p.amount_display || '—')}</td>
        <td>${Math.round(p.mismatch_pct || 0)}%</td>
        <td class="date-cell">${esc(fmtShortDate(p.submitted_date))}</td>
        <td>${statusChip(p.status)}</td>
        <td><button type="button" class="btn btn-outline btn-sm" data-admin-inspect-btn="${esc(p.id)}">${ELIcon('eye', 14)}Inspect</button></td>
      </tr>`).join('');
    return (pg.applications || []).length ? `
      <div class="table-wrap"><table><thead><tr><th>Business / ID</th><th>City / Lang</th><th>Score</th><th>Offer</th><th>Gap</th><th>Date</th><th>Status</th><th>Action</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="table-footer">
        <span>Page <strong>${pg.page}</strong> of <strong>${pg.total_pages}</strong> · Total ${(pg.total || 0).toLocaleString('en-IN')} records</span>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-outline btn-sm" id="adminAppsPrev" ${pg.prev_cursor == null ? 'disabled' : ''}>Prev 25</button>
          <button type="button" class="btn btn-outline btn-sm" id="adminAppsNext" ${!pg.next_cursor ? 'disabled' : ''}>Next 25</button>
        </div>
      </div>` : `<div class="empty-box">${ELIllustrations.emptyState()}<strong>No applications match these filters.</strong></div>`;
  }

  function renderAdminApplications() {
    const pg = state.adminAppsData;
    if (!pg) return `<div class="card"><div class="skeleton" style="width:100%;height:260px;"></div></div>`;
    return `
      <div class="page-head">
        <div><h1>${esc(t('nav_admin_apps'))}</h1><p><strong id="adminAppsTotalLbl">${(pg.total || 0).toLocaleString('en-IN')}</strong> · ${esc(t('adm_apps_sub'))}</p></div>
        <button type="button" class="btn btn-accent btn-sm" id="adminExportCsvBtn">${ELIcon('download', 14)}${esc(t('btn_export_csv'))}</button>
      </div>
      <div class="card">
        ${dateFilterBarHTML('adminApps', state.adminAppsDateFrom, state.adminAppsDateTo, state.adminAppsPreset)}
        <div class="table-toolbar">
          <input class="input" id="adminAppsSearchInp" style="max-width:260px;" value="${esc(state.adminAppsSearch)}" placeholder="Search business, owner, city..." />
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <select class="input" id="adminAppsStatusSel" style="width:auto;">
              <option value="">All Statuses</option>
              ${['APPROVED', 'CONDITIONAL', 'HOLD', 'PENDING_REVIEW', 'REJECTED'].map((s) => `<option value="${s}" ${state.adminAppsStatus === s ? 'selected' : ''}>${esc(friendlyStatus(s))}</option>`).join('')}
            </select>
            <select class="input" id="adminAppsLangSel" style="width:auto;">
              <option value="">All Languages</option>
              ${(window.EASYLOAN_LANGUAGES || []).map((l) => `<option value="${l.code}" ${state.adminAppsLang === l.code ? 'selected' : ''}>${esc(l.native)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div id="adminAppsResults" class="table-results-pane">${adminAppsResultsInner(pg)}</div>
      </div>`;
  }

  function adminMgrsResultsInner(pg) {
    const rows = (pg.managers || []).map((m) => `
      <tr>
        <td><div class="cell-person">${ELAvatar(m.uid, 36, m.display_name)}<div><strong>${esc(m.display_name)}</strong><div class="card-sub">${esc(maskEmail(m.email))}</div></div></div></td>
        <td><strong>${esc(m.bank_name)}</strong><div class="card-sub">${esc(m.branch)} (${esc(m.city)})</div></td>
        <td>${esc(m.employee_id)}</td>
        <td>${esc(friendlyRole(m.manager_role))}</td>
        <td><strong>${m.decisions_count}</strong></td>
        <td><span class="chip chip-green">${m.approval_rate_pct}%</span></td>
      </tr>`).join('');
    return (pg.managers || []).length ? `
      <div class="table-wrap"><table><thead><tr><th>Manager</th><th>Bank / Branch</th><th>Employee ID</th><th>Role</th><th>Decisions</th><th>Approval Rate</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="table-footer">
        <span>Page <strong>${pg.page}</strong> of <strong>${pg.total_pages}</strong> · Total ${(pg.total || 0).toLocaleString('en-IN')} managers</span>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-outline btn-sm" id="adminMgrsPrev" ${pg.prev_cursor == null ? 'disabled' : ''}>Prev 25</button>
          <button type="button" class="btn btn-outline btn-sm" id="adminMgrsNext" ${!pg.next_cursor ? 'disabled' : ''}>Next 25</button>
        </div>
      </div>` : `<div class="empty-box">${ELIllustrations.emptyState()}<strong>No managers match this search.</strong></div>`;
  }

  function renderAdminManagers() {
    const pg = state.adminMgrsData;
    if (!pg) return `<div class="card"><div class="skeleton" style="width:100%;height:260px;"></div></div>`;
    return `
      <div class="page-head"><div><h1>${esc(t('nav_admin_managers'))}</h1><p><strong id="adminMgrsTotalLbl">${(pg.total || 0).toLocaleString('en-IN')}</strong> ${esc(t('adm_mgrs_sub'))}</p></div></div>
      <div class="card">
        <div class="table-toolbar">
          <input class="input" id="adminMgrsSearchInp" style="max-width:300px;" value="${esc(state.adminMgrsSearch)}" placeholder="Search manager, bank, branch..." />
        </div>
        <div id="adminMgrsResults" class="table-results-pane">${adminMgrsResultsInner(pg)}</div>
      </div>`;
  }

  function adminOwnersResultsInner(pg) {
    const rows = (pg.owners || []).map((o) => `
      <tr>
        <td><div class="cell-person">${ELAvatar(o.uid, 36, o.display_name)}<div><strong>${esc(o.display_name)}</strong><div class="card-sub">${esc(maskEmail(o.email))}</div></div></div></td>
        <td><strong>${esc(o.business_name || '—')}</strong><div class="card-sub">${esc(String(o.business_type || 'MSME').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()))}</div></td>
        <td>${esc(o.city || '—')}${o.state ? ', ' + esc(o.state) : ''}</td>
        <td class="masked-id">${esc(fmtMasked(o.gstin_masked))}</td>
        <td class="masked-id">${esc(fmtMasked(o.udyam_masked))}</td>
        <td><span class="chip">${esc((o.preferred_language || 'en').toUpperCase())}</span></td>
      </tr>`).join('');
    return (pg.owners || []).length ? `
      <div class="table-wrap"><table><thead><tr><th>Owner</th><th>Business</th><th>Location</th><th>GSTIN (Masked)</th><th>Udyam (Masked)</th><th>Language</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="table-footer">
        <span>Page <strong>${pg.page}</strong> of <strong>${pg.total_pages}</strong> · Total ${(pg.total || 0).toLocaleString('en-IN')} owners</span>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-outline btn-sm" id="adminOwnersPrev" ${pg.prev_cursor == null ? 'disabled' : ''}>Prev 25</button>
          <button type="button" class="btn btn-outline btn-sm" id="adminOwnersNext" ${!pg.next_cursor ? 'disabled' : ''}>Next 25</button>
        </div>
      </div>` : `<div class="empty-box">${ELIllustrations.emptyState()}<strong>No business applicants match this search.</strong></div>`;
  }

  function renderAdminOwners() {
    const pg = state.adminOwnersData;
    if (!pg) return `<div class="card"><div class="skeleton" style="width:100%;height:260px;"></div></div>`;
    return `
      <div class="page-head"><div><h1>${esc(t('nav_admin_owners'))}</h1><p><strong id="adminOwnersTotalLbl">${(pg.total || 0).toLocaleString('en-IN')}</strong> ${esc(t('adm_owners_sub'))}</p></div></div>
      <div class="card">
        <div class="table-toolbar">
          <input class="input" id="adminOwnersSearchInp" style="max-width:300px;" value="${esc(state.adminOwnersSearch)}" placeholder="Search owner, business, city..." />
        </div>
        <div id="adminOwnersResults" class="table-results-pane">${adminOwnersResultsInner(pg)}</div>
      </div>`;
  }

  function renderAdminLanguages() {
    const counts = (state.adminOverview && state.adminOverview.language_counts)
      || (state.analytics && state.analytics.language_counts)
      || {};
    const monuments = window.ELLangMonuments || {};
    const cards = (window.EASYLOAN_LANGUAGES || []).map((l) => {
      const m = monuments[l.code] || {
        englishName: l.code.toUpperCase(),
        region: 'India',
        monument: 'Heritage',
        bgFrom: '#F7F5F2',
        bgTo: '#EFECE6',
        border: '#E5E0D8',
        ink: '#2B1B20',
        accent: '#C7302B',
        pattern: 'dots',
        svg: '',
      };
      const patClass = `lang-pat-${m.pattern || 'dots'}`;
      const appCount = Number(counts[l.code] || 0).toLocaleString('en-IN');
      return `
        <article class="lang-monument-card" style="--lm-bg1:${m.bgFrom};--lm-bg2:${m.bgTo};--lm-border:${m.border};--lm-ink:${m.ink};--lm-accent:${m.accent};">
          <div class="lang-pat ${patClass}" aria-hidden="true"></div>
          <div class="lang-monument-art" aria-hidden="true">${m.svg || ''}</div>
          <div class="lang-monument-top">
            <div>
              <div class="lang-native">${esc(l.native)}</div>
              <div class="lang-en">${esc(m.englishName)}</div>
            </div>
            <span class="lang-code-pill">${esc(l.code.toUpperCase())}${l.dir === 'rtl' ? ' · RTL' : ''}</span>
          </div>
          <div class="lang-monument-mid">
            <div class="lang-place">${esc(m.region)} · ${esc(m.monument)}</div>
            <div class="lang-count">${esc(appCount)} ${esc(t('adm_langs_apps_suffix'))}</div>
          </div>
          <div class="lang-monument-foot" style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
            <button type="button" class="btn btn-sm lang-preview-btn" data-quick-lang="${esc(l.code)}" data-lang-source="admin_preview">${esc(t('adm_langs_preview_btn'))} ${esc(l.native)}</button>
            ${l.code === state.lang ? `<span class="chip chip-green">${esc(t('adm_langs_active'))}</span>` : ''}
          </div>
        </article>`;
    }).join('');
    return `
      <div class="page-head">
        <div>
          <h1>${esc(t('adm_langs_title'))}</h1>
          <p>${esc(t('adm_langs_sub'))}</p>
        </div>
      </div>
      <div class="lang-monument-grid">${cards}</div>`;
  }

  // ==================== 4. OWNER DASHBOARD (UPGRADED TO ADDENDUM POSITIONS) ====================
  function renderOwnerBody() {
    if (state.subTab === 'application') return renderOwnerApplication();
    if (state.subTab === 'documents') return renderOwnerDocuments();
    if (state.subTab === 'samples') return renderOwnerSamples();
    if (state.subTab === 'help') return renderHelpView('owner');
    if (state.subTab === 'settings') return renderSettings('owner');
    return renderOwnerOverview();
  }

  function buildOwnerOverviewParts() {
    const res = state.currentResult;
    const activeIdent = resolveActiveApplicantIdentity();
    const rec = res && res.loan_recommendation;
    const chk = res && res.checklist;
    const q = state.search.trim().toLowerCase();
    const visibleDemos = state.demos.filter((d) => !q || `${d.business_name} ${d.sector} ${d.location}`.toLowerCase().includes(q));

    const demoCards = visibleDemos.map((d) => {
      const p = d.preview;
      return `
        <button type="button" class="demo-card ${state.activeDemoId === d.id ? 'active' : ''}" data-select-demo="${esc(d.id)}">
          <div class="demo-head">${ELAvatar(d.id, 38, d.owner_name || d.business_name)}<span class="chip ${scoreChipClass(p.total_score, p.held)}">${p.total_score}/100${p.held ? ' · HOLD' : ''}</span></div>
          <div><div class="demo-title">${esc(d.business_name)}</div><div class="demo-sub">${esc(d.sector)} · ${esc(d.location)}</div></div>
          <div class="demo-foot" style="color:${p.held ? 'var(--accent)' : 'var(--text)'};">${p.held ? `HELD · ${Math.round(p.gst_bank_mismatch_pct)}% gap` : (p.loan_recommendation ? `${p.loan_recommendation.recommended_amount_display} / ${p.loan_recommendation.tenure_months}m` : p.status)}</div>
        </button>`;
    }).join('');

    const stepperHTML = state.extractStage > 0 ? `
      <div class="stepper">
        <span class="step-pill ${state.extractStage > 1 ? 'done' : 'active'}">${ELIcon('file-text', 13)}1. Reading Papers</span>
        <span class="step-pill ${state.extractStage > 2 ? 'done' : (state.extractStage === 2 ? 'active' : '')}">${ELIcon('scan-line', 13)}2. Checking Figures</span>
        <span class="step-pill ${state.extractStage === 3 ? 'done' : ''}">${ELIcon('shield-check', 13)}3. Readiness Score</span>
      </div>` : '';

    const factorRows = res ? (res.factors || []).map((f) => {
      const pct = Math.max(0, Math.min(100, (f.score / f.max_score) * 100));
      const red = res.held && f.key === 'documentation_integrity';
      return `
        <div class="factor-row">
          <div class="factor-top"><span class="factor-name">${factorIcon(f.key)}${esc(f.label)}</span><strong>${f.score} / ${f.max_score}</strong></div>
          <div class="bar-bg"><div class="bar-fg ${red ? 'red' : ''}" style="width:${pct}%"></div></div>
          <div class="factor-meta"><span>${esc(formatFactorMetrics(f))}</span><span class="src-badge">${esc(f.source_page || '—')}</span></div>
        </div>`;
    }).join('') : '';

    const offerDetail = res ? (res.held
      ? `<div class="hold-alert"><strong>HOLD for Verification — No Loan Offer Issued</strong>${esc(res.decision_summary)}</div>`
      : (rec ? `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="stat-tile" style="padding:12px;"><span>Safe Offer</span><strong style="font-size:19px;">${esc(rec.recommended_amount_display)}</strong></div>
          <div class="stat-tile" style="padding:12px;"><span>Tenure &amp; Rate</span><strong style="font-size:19px;">${rec.tenure_months}m @ ${rec.annual_interest_rate_pct}%</strong></div>
          <div class="stat-tile" style="padding:12px;"><span>Est. EMI</span><strong style="font-size:17px;">${esc(fmtINR(rec.estimated_monthly_emi))}</strong></div>
          <div class="stat-tile" style="padding:12px;"><span>Verified Surplus</span><strong style="font-size:17px;">${esc(fmtINR(rec.verified_monthly_surplus))}</strong></div>
        </div>` : `<p class="card-sub">${esc(res.decision_summary)}</p>`)) : '';

    const quickLangs = ['en', 'hi', 'te', 'ta', 'ur'].map((code) => {
      const m = window.EASYLOAN_LANGUAGES.find((l) => l.code === code);
      return `<button type="button" class="${state.lang === code ? 'active' : ''}" data-quick-lang="${code}" data-lang-source="memo">${esc(m ? m.native : code)}</button>`;
    }).join('');

    const memoText = state.memo
      ? (state.memoTab === 'officer'
          ? state.memo.officer_memo
          : (state.memo.owner_explanation || (state.memo.owner_explanations || {})[state.lang] || (state.memo.owner_explanations || {}).en || ''))
      : '';

    const oaRaw = state.ownerAnalytics;
    const oaMatchesRes = !!(oaRaw && res && String(oaRaw.business_name || '').toLowerCase() === String(res.business_name || '').toLowerCase());
    const oa = oaMatchesRes ? oaRaw : null;
    const P6 = window.ELPhase6;
    const P7 = window.ELPhase7;
    const okpis = (oa && oa.kpis) || null;
    const nxt = (oa && oa.next_action) || { title: 'Keep Clean Cashflow', detail: 'Upload 6 months of bank, GST & UPI statements to score your business.', potential_gain: '+5 pts' };

    const loanAmtNum = rec ? Number(rec.recommended_amount || 0) : 0;
    const loanRaw = loanAmtNum >= 100000 ? (loanAmtNum / 100000) : loanAmtNum;
    const loanFmt = loanAmtNum >= 100000 ? { prefix: 'Rs ', suffix: ' lakh', decimals: 1 } : { prefix: 'Rs ', decimals: 0 };
    const surpAmtNum = okpis ? Number(okpis.monthly_surplus || 0) : (rec ? Number(rec.verified_monthly_surplus || 0) : 0);
    const surpRaw = surpAmtNum >= 100000 ? (surpAmtNum / 100000) : surpAmtNum;
    const surpFmt = surpAmtNum >= 100000 ? { prefix: 'Rs ', suffix: ' lakh', decimals: 1 } : { prefix: 'Rs ', decimals: 0 };
    const docPct = chk ? Number(chk.readiness_pct || 0) : 100;

    const kpiRow = res ? `
      <div class="pastel-kpi-4">
        <div class="pastel-kpi pastel-mint stagger-item" data-hint-key="credit score" style="--stagger-i:0;">
          <div class="pastel-top">
            <div class="pastel-icon">${ELIcon('gauge', 20, 'anim-gauge')}</div>
            <span class="pastel-trend">${esc(friendlyRiskBand(res.risk_band))} Risk</span>
          </div>
          <div class="pastel-bottom">
            <div><div class="pastel-lbl">${esc(t('kpi_score'))}</div><div class="pastel-num countup" data-counter-id="own-score" data-target="${res.total_score}" data-decimals="0">${res.total_score}</div></div>
            ${P6 ? P6.glowingScoreRing(res.total_score, res.held, 62) : miniScoreRing(res.total_score, res.held)}
          </div>
        </div>
        ${P6.pastelKpiCard('pastel-lav', 'wallet', rec ? `${rec.tenure_months}m @ 14%` : 'Hold', !res.held, t('kpi_loan'), rec ? rec.recommended_amount_display : 'Held', rec ? loanRaw : null, [20, 38, 42, 60, 74, 88], '#7635DC', rec ? { ...loanFmt, counterId: 'own-loan', hintKey: 'safe loan amount' } : { counterId: 'own-loan', hintKey: 'safe loan amount' })}
        ${P6.pastelKpiCard('pastel-amber', 'trending-up', 'Verified', true, t('kpi_surplus'), okpis ? okpis.monthly_surplus_display : (rec ? fmtINR(rec.verified_monthly_surplus) : '—'), surpAmtNum > 0 ? surpRaw : null, [40, 48, 52, 68, 62, 82], '#B76E00', { ...surpFmt, counterId: 'own-surplus', hintKey: 'monthly surplus' })}
        ${P6.pastelKpiCard('pastel-coral', 'shield-check', chk ? ((chk.uploaded_count || 0) + (chk.review_count || 0) > 0 ? `${chk.verified_count} ver · ${(chk.uploaded_count || 0) + (chk.review_count || 0)} up / ${chk.total_documents}` : `${chk.verified_count}/${chk.total_documents}`) : '7/7', true, t('kpi_docs'), `${docPct}%`, docPct, [50, 62, 70, 78, 86, docPct], '#B71D18', { suffix: '%', decimals: 0, counterId: 'own-docs', hintKey: 'doc readiness' })}
      </div>` : (activeIdent.is_real_user ? `
      <div class="card" style="text-align:center;padding:28px 20px;margin-bottom:18px;">
        <div style="font-size:16px;font-weight:700;margin-bottom:6px;">${esc(t('owner_upload_empty_title'))}</div>
        <p class="card-sub" style="max-width:520px;margin:0 auto;">${esc(t('owner_upload_empty_sub'))}</p>
      </div>` : `<div class="pastel-kpi-4">${Array(4).fill('<div class="pastel-kpi pastel-mint"><div class="skeleton" style="width:100%;height:78px;"></div></div>').join('')}</div>`);

    const ownerDonut = (oa && oa.factor_donut && P6)
      ? P6.colorfulDonutHTML(oa.factor_donut.map((d) => ({ label: d.label, val: d.score, color: d.color })), 'Total Score')
      : '';

    const ownerBars = (oa && oa.monthly_cashflow && P7)
      ? P7.dualGroupedBarsHTML(oa.monthly_cashflow, 'inflow', '6m Inflow Total', '#007867', 'outflow', '6m Outflow Total', '#FFAB00', fmtINR)
      : '';

    const ownerPeerBars = (oa && oa.factor_vs_peer && P7)
      ? P7.dualHorizontalCompareHTML(oa.factor_vs_peer, oa.peer_label)
      : '';

    const ownerRadar = (oa && oa.radar_mine && P7)
      ? P7.dualRadarHTML(oa.radar_mine, 'My Business', '#00A76F', 'rgba(0,167,111,0.22)', oa.radar_peer, oa.peer_label || 'Peer Avg', '#FFAB00', 'rgba(255,171,0,0.18)')
      : '';

    const ownerFeed = (oa && oa.activity_feed) ? oa.activity_feed.slice(0, 5).map((ev) => `
      <div class="feed-item">
        <span style="width:34px;height:34px;border-radius:10px;background:${ev.type === 'extraction' ? '#E3F8EC' : '#EFE4FD'};color:${ev.type === 'extraction' ? '#007867' : '#7635DC'};display:grid;place-items:center;flex-shrink:0;">
          ${ELIcon(ev.type === 'extraction' ? 'file-text' : 'activity', 16)}
        </span>
        <div class="feed-body"><strong>${esc(ev.title)}</strong><span>${esc(ev.subtitle)}</span></div>
        <span class="chip">${esc(ev.badge)}</span>
      </div>`).join('') : '';

    const ownerJourney = (oa && oa.journey_timeline) ? oa.journey_timeline.map((s) => `
      <li><span class="dot ${s.done ? 'green' : ''}" style="${s.done ? 'border-color:#00A76F;background:#00A76F;' : ''}"></span>
      <strong>${esc(s.step)}</strong>
      <div class="card-sub">${esc(s.note)}</div></li>`).join('') : '';

    const chkPills = chk ? `<div class="checklist-mini-grid">${(chk.items || []).map((it) => {
      const cls = it.status === 'VERIFIED' ? 'ok' : ((it.status === 'UPLOADED' || it.status === 'REVIEW') ? 'pending' : 'miss');
      const ic = it.status === 'VERIFIED' ? 'shield-check' : ((it.status === 'UPLOADED' || it.status === 'REVIEW') ? 'clock' : 'alert-triangle');
      return `
      <div class="chk-pill ${cls}">
        ${ELIcon(ic, 14, it.status === 'VERIFIED' ? 'anim-shield' : '')}
        <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><strong>${esc(it.name)}</strong></span>
      </div>`;
    }).join('')}</div>` : '';

    const topHTML = `
      <div class="page-head">
        <div>
          <h1>${esc(t('nav_overview'))}</h1>
          <p>${esc(activeIdent.business_name)} · ${esc(activeIdent.owner_name)}</p>
        </div>
        <button type="button" class="btn btn-accent btn-sm" id="heroUploadCtaTop" data-subtab="samples">${ELIcon('folder-open', 14)}${esc(t('nav_samples'))}</button>
      </div>
      <!-- Row 1: Dark Welcome Banner (8 cols) + Next Best Action Insight Card (4 cols) -->
      <div class="grid-12 owner-hero-row">
        <div class="col-8">
          <div class="welcome-banner">
            <div>
              <span class="chip" style="background:rgba(0,167,111,0.22);color:#9bf0c9;border-color:rgba(0,167,111,0.4);margin-bottom:10px;">
                ${ELIcon('store', 13)}${esc(activeIdent.is_real_user && activeIdent.preview_business_name ? `Sample preview: ${activeIdent.preview_business_name}` : activeIdent.business_name)}
              </span>
              <h2>${esc(t('greet_namaste'))}, ${esc(activeIdent.owner_name)}</h2>
              <p>${res ? (res.held ? `Score ${res.total_score}/100 — HELD for GST–bank verification (${Math.round(res.gst_bank_mismatch_pct)}% gap).` : `Score ${res.total_score}/100 (${friendlyRiskBand(res.risk_band)} Risk) · Safe working capital offer: ${rec ? rec.recommended_amount_display : '—'} for ${rec ? rec.tenure_months : 0} months.`) : 'Upload your bank statement, GST return & UPI export for an instant 0–100 score.'}</p>
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <button type="button" class="btn btn-accent btn-sm" id="heroUploadCta">${ELIcon('upload', 14)}${esc(t('owner_upload_cta'))}</button>
                <button type="button" class="btn btn-outline btn-sm" style="background:transparent;color:#fff;border-color:#3f3f46;" data-subtab="application">${ELIcon('clipboard-check', 14)}${esc(t('owner_track_cta'))}</button>
              </div>
            </div>
          </div>
        </div>
        <div class="col-4">
          <div class="insight-card">
            <div>
              <div class="insight-eyebrow">${ELIcon('sparkles', 14)}${esc(t('owner_next_action'))}</div>
              <h3 style="margin:8px 0 6px;font-size:17px;">${esc(nxt.title)}</h3>
              <p class="card-sub">${esc(nxt.detail)}</p>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="chip chip-green">${esc(nxt.potential_gain)}</span>
              <span class="chip">${(() => {
                const gItem = res && res.checklist && res.checklist.items ? res.checklist.items.find((x) => x.id === 'gst_registration') : null;
                const gVal = gItem && gItem.masked_id && gItem.masked_id !== '—' ? gItem.masked_id : (state.user && state.user.gstin_masked ? state.user.gstin_masked : '');
                return gVal ? 'GSTIN: ' + esc(fmtMasked(gVal)) : 'IDs Masked';
              })()}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Row 2: 4 Pastel KPI Cards -->
      ${kpiRow}`;

    const uploadHTML = `
      <!-- Upload Zone + 5 Hero Demo Switcher -->
      <div class="card" style="padding:16px 20px;">
        <div class="upload-zone" id="uploadZone" role="button" tabindex="0">
          <input type="file" id="ownerFileInput" multiple accept=".pdf,.csv,.json,.txt" hidden />
          <div style="display:flex;align-items:center;gap:14px;">
            <div class="upload-icon-box">${ELIcon('upload', 22, 'anim-upload')}</div>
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
      </div>`;

    const bottomHTML = `

      <!-- Row 3: 5-Factor Contribution Donut (4 cols) + 6-Month Inflow vs Outflow Grouped Bars (8 cols) -->
      ${oa && !oa.empty ? `
      <div class="grid-12">
        <div class="col-4">
          <div class="card stagger-item" data-hint-key="score composition" style="height:100%;margin-bottom:0;--stagger-i:1;">
            <div class="card-head"><h2 class="card-title">${ELIcon('gauge', 17, 'anim-gauge')}${esc(t('owner_score_comp'))}</h2></div>
            ${ownerDonut}
          </div>
        </div>
        <div class="col-8">
          <div class="card stagger-item" data-hint-key="monthly inflow vs outflow" style="height:100%;margin-bottom:0;--stagger-i:2;">
            <div class="card-head">
              <div><h2 class="card-title">${ELIcon('bar-chart-3', 17)}${esc(t('owner_cashflow_title'))}</h2><p class="card-sub">${esc(t('owner_cashflow_sub'))}</p></div>
              <span class="chip chip-green">6m Trend</span>
            </div>
            <div id="ownerCashflowChartSlot" class="chart-swap-slot">${ownerBars}</div>
          </div>
        </div>
      </div>

      <!-- Row 4: Horizontal Factor vs Peer Comparison (8 cols) + 5-Axis Radar Chart (4 cols) -->
      <div class="grid-12">
        <div class="col-8">
          <div class="card stagger-item" data-hint-key="factor scores vs sector peer" style="height:100%;margin-bottom:0;--stagger-i:3;">
            <div class="card-head">
              <div><h2 class="card-title">${ELIcon('building-2', 17)}${esc(t('owner_peer_title'))}</h2><p class="card-sub">${esc(t('owner_peer_sub'))}</p></div>
              <span class="chip ${res && res.held ? 'chip-red' : ''}">${esc(t('mismatch_lbl'))}: ${res ? Math.round(res.gst_bank_mismatch_pct) : 0}%</span>
            </div>
            ${ownerPeerBars}
          </div>
        </div>
        <div class="col-4">
          <div class="card stagger-item" data-hint-key="business vs peer radar" style="height:100%;margin-bottom:0;--stagger-i:4;">
            <div class="card-head"><h2 class="card-title">${ELIcon('shield-check', 17, 'anim-shield')}${esc(t('owner_radar_title'))}</h2></div>
            ${ownerRadar}
          </div>
        </div>
      </div>

      <!-- What-If Deterministic Loan Simulator + EMI Affordability Gauge (paused whenever HELD) -->
      <div style="margin-bottom:18px;">
        ${res && res.held ? `
        <div class="card" style="border-left:4px solid var(--accent);background:#FFF8F7;">
          <div class="card-head" style="margin-bottom:8px;">
            <div>
              <h2 class="card-title" style="color:var(--accent);">${ELIcon('alert-triangle', 18)}${esc(t('owner_hold_no_offer_title'))}</h2>
              <p class="card-sub">GST vs Bank Deposit Gap: <strong>${Math.round(res.gst_bank_mismatch_pct || 0)}%</strong> (above 25% verification threshold)</p>
            </div>
            <span class="chip chip-red">Hold · No Offer Issued</span>
          </div>
          <p class="card-sub" style="margin:0 0 12px;font-size:13px;line-height:1.6;">${esc(t('owner_hold_no_offer_body'))}</p>
          <button type="button" class="btn btn-outline btn-sm" data-subtab="documents">${ELIcon('upload', 14)}${esc(t('btn_review_docs'))}</button>
        </div>` : (P7 ? P7.whatIfCardHTML(oa.emi_gauge, state.whatIfAmt || oa.emi_gauge.default_amount, state.whatIfTenure || oa.emi_gauge.default_tenure) : '')}
      </div>

      <!-- Row 5: Activity Feed (7 cols) + Application Journey Timeline (5 cols) -->
      <div class="grid-12">
        <div class="col-8">
          <div class="card stagger-item" style="height:100%;margin-bottom:0;--stagger-i:6;">
            <div class="card-head"><h2 class="card-title">${ELIcon('activity', 17)}${esc(t('owner_feed_title'))}</h2><span class="chip">Cited</span></div>
            ${ownerFeed}
          </div>
        </div>
        <div class="col-4">
          <div class="card stagger-item" style="height:100%;margin-bottom:0;--stagger-i:7;">
            <div class="card-head"><h2 class="card-title">${ELIcon('clock', 17)}${esc(t('owner_journey_title'))}</h2></div>
            <ul class="timeline">${ownerJourney}</ul>
          </div>
        </div>
      </div>` : ''}

      <!-- Government Checklist Progress with Animated Ticks -->
      ${chk ? `
      <div class="card" data-hint-key="document checklist">
        <div class="card-head">
          <div><h2 class="card-title">${ELIcon('clipboard-check', 18)}${esc(t('checklist_title'))}</h2><p class="card-sub">${((chk.uploaded_count || 0) + (chk.review_count || 0)) > 0 ? `Weighted readiness: ${chk.verified_count} Verified (100%) + ${chk.uploaded_count || 0} Uploaded (70%)${chk.review_count ? ` + ${chk.review_count} In Review (30%)` : ''} of ${chk.total_documents} docs = ${chk.readiness_pct}%` : esc(t('checklist_sub'))}</p></div>
          <span class="chip chip-green">${chk.readiness_pct}% Ready (${chk.verified_count} verified${((chk.uploaded_count || 0) + (chk.review_count || 0)) > 0 ? `, ${(chk.uploaded_count || 0) + (chk.review_count || 0)} uploaded` : ''} of ${chk.total_documents})</span>
        </div>
        <div class="bar-bg" style="height:9px;"><div class="bar-fg" style="width:${chk.readiness_pct}%;background:#00A76F;"></div></div>
        ${chkPills}
      </div>` : ''}

      ${res ? `
      <div class="card">
        <div class="card-head">
          <div><h2 class="card-title">${ELIcon('languages', 18)}${esc(t('memo_title'))}</h2><p class="card-sub">${esc(t('memo_sub'))}</p></div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <div class="segmented">
              <button type="button" class="${state.memoTab === 'owner' ? 'active' : ''}" data-memo-tab="owner">${esc(t('tab_owner'))}</button>
              <button type="button" class="${state.memoTab === 'officer' ? 'active' : ''}" data-memo-tab="officer">${esc(t('tab_officer'))}${state.lang !== 'en' ? ' (EN)' : ''}</button>
            </div>
            <div class="segmented">${quickLangs}</div>
            <button type="button" class="btn btn-outline btn-sm" id="regenMemoBtn">${ELIcon('refresh-cw', 13)}${esc(t('btn_regen'))}</button>
            <button type="button" class="btn btn-outline btn-sm" id="printMemoBtn">${ELIcon('printer', 13)}${esc(t('btn_print_memo'))}</button>
          </div>
        </div>
        <div class="memo-box" dir="${state.memoTab === 'owner' && state.lang === 'ur' ? 'rtl' : 'ltr'}">${state.memo ? esc(memoText) : '<div class="skeleton" style="width:78%;margin-bottom:8px;"></div><div class="skeleton" style="width:94%;"></div>'}</div>
        <div style="margin-top:16px;padding-top:14px;border-top:1px dashed var(--border);display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
          <input class="input" id="ownerSubmitNote" placeholder="${esc(t('submit_note_ph'))}" style="flex:1;min-width:220px;" />
          <button type="button" class="btn btn-accent" id="ownerSubmitBtn">${ELIcon('clipboard-check', 16)}${esc(t('btn_submit'))}</button>
        </div>
      </div>` : ''}`;
    return { topHTML, uploadHTML, demoHTML: demoCards, bottomHTML };
  }

  function renderOwnerOverview() {
    const parts = buildOwnerOverviewParts();
    return `
      <div id="ownerTopSlot">${parts.topHTML}</div>
      <div id="ownerUploadSlot">${parts.uploadHTML}</div>
      <div id="ownerDemoSlot" class="demo-5">${parts.demoHTML}</div>
      <div id="ownerChartsSlot">${parts.bottomHTML}</div>`;
  }

  function patchOwnerOverviewInPlace() {
    if (state.route !== 'owner' || state.subTab !== 'overview') return false;
    const topSlot = document.getElementById('ownerTopSlot');
    const demoSlot = document.getElementById('ownerDemoSlot');
    const chartsSlot = document.getElementById('ownerChartsSlot');
    if (!topSlot || !demoSlot || !chartsSlot) return false;
    updateOwnerShellIdentity();
    const parts = buildOwnerOverviewParts();
    const main = document.getElementById('shellMain');
    if (main) {
      main.classList.add('no-replay');
      main.classList.remove('shell-content-swap');
    }
    topSlot.innerHTML = parts.topHTML;
    chartsSlot.innerHTML = parts.bottomHTML;
    demoSlot.querySelectorAll('.demo-card[data-select-demo]').forEach((card) => {
      card.classList.toggle('active', card.dataset.selectDemo === state.activeDemoId);
      card.classList.remove('is-busy');
    });
    bindEvents();
    if (window.ELPhase6) window.ELPhase6.runPostRenderMotion();
    requestAnimationFrame(syncDatePresetThumbs);
    return true;
  }

  function renderOwnerApplication() {
    const ident = resolveActiveApplicantIdentity();
    const res = state.currentResult;
    const rec = res && res.loan_recommendation;
    const chk = res && res.checklist;
    const activeSummary = res ? `
      <div class="card" style="border-left:4px solid ${res.held ? 'var(--accent)' : (res.total_score >= 75 ? '#00A76F' : '#B76E00')};">
        <div class="card-head">
          <div class="cell-person">${ELAvatar(ident.id, 44, ident.owner_name, 'applicant', ident.photo_url || '')}
            <div>
              <h2 class="card-title">${esc(res.business_name || ident.business_name)}</h2>
              <p class="card-sub">${esc(ident.owner_name)} · Score <strong>${res.total_score}/100</strong> (${esc(friendlyRiskBand(res.risk_band))} Risk) · ${res.held ? 'Held for verification' : (rec ? `${esc(rec.recommended_amount_display)} / ${rec.tenure_months}m` : 'No offer')}${chk ? ` · Docs ${chk.readiness_pct}%` : ''}</p>
            </div>
          </div>
          ${statusChip(res.held ? 'HOLD' : res.status)}
        </div>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
          <button type="button" class="btn btn-accent btn-sm" data-subtab="overview">${ELIcon('layout-dashboard', 14)}Back to Overview</button>
          <button type="button" class="btn btn-outline btn-sm" data-subtab="documents">${ELIcon('file-text', 14)}View Document Checklist</button>
        </div>
      </div>` : '';

    if (!state.ownerAppsLoaded) {
      return `
        <div class="page-head"><div><h1>${esc(t('timeline_title'))}</h1><p>${esc(t('timeline_sub'))}</p></div><button type="button" class="btn btn-accent btn-sm" data-subtab="overview">${esc(t('nav_overview'))}</button></div>
        ${activeSummary}
        <div class="card"><div class="skeleton" style="width:100%;height:190px;"></div></div>`;
    }
    const apps = state.ownerApps;
    const matchName = String((res && res.business_name) || ident.business_name || '').toLowerCase();
    const matching = apps.filter((a) => String(a.business_name || '').toLowerCase() === matchName);
    const others = apps.filter((a) => String(a.business_name || '').toLowerCase() !== matchName);
    if (!apps.length) {
      return `
        <div class="page-head"><div><h1>${esc(t('timeline_title'))}</h1><p>${esc(t('timeline_sub'))}</p></div><button type="button" class="btn btn-accent btn-sm" data-subtab="overview">${esc(t('nav_overview'))}</button></div>
        ${activeSummary}
        <div class="empty-box">${ELIllustrations.emptyState()}<strong>${esc(t('timeline_empty'))}</strong></div>`;
    }
    const renderCard = (a) => {
      const eo = a.engine_output;
      const steps = (a.audit_trail || []).map((ev) => {
        const dotCls = ev.action.includes('APPROVED') ? 'green' : (ev.action.includes('HOLD') || ev.action.includes('REJECTED') ? 'accent' : '');
        return `<li><span class="dot ${dotCls}"></span><strong>${esc(friendlyStatus(ev.action))}</strong> · <span class="card-sub">${esc(ev.actor)}</span><div>${esc(ev.note)}</div><div class="card-sub" style="font-size:11px;">${esc(fmtDecisionTime(ev.timestamp))}</div></li>`;
      }).join('');
      return `
        <div class="card">
          <div class="card-head">
            <div class="cell-person">${ELAvatar(a.id, 42, (a.extracted_json && a.extracted_json.owner_name) || a.owner_name || a.business_name)}<div><h2 class="card-title">${esc(a.business_name)}</h2><p class="card-sub">${esc(a.id)} · ${esc(friendlyLabel(a.label))} · Score ${eo.total_score}/100 · ${eo.loan_recommendation ? esc(eo.loan_recommendation.recommended_amount_display) : 'Held'}</p></div></div>
            ${statusChip(a.queue_status)}
          </div>
          <ul class="timeline">${steps}</ul>
        </div>`;
    };
    if (!matching.length) {
      return `
        <div class="page-head"><div><h1>${esc(t('timeline_title'))}</h1><p>${esc(t('timeline_sub'))}</p></div><button type="button" class="btn btn-accent btn-sm" data-subtab="overview">${esc(t('nav_overview'))}</button></div>
        ${activeSummary}
        <div class="empty-box">${ELIllustrations.emptyState()}<strong>No submitted bank file yet for ${esc(ident.business_name)}.</strong><span class="card-sub">Return to Overview to review your summary and submit this application to the branch manager queue.</span></div>`;
    }
    return `<div class="page-head"><div><h1>${esc(t('timeline_title'))}</h1><p>${esc(t('timeline_sub'))}</p></div><button type="button" class="btn btn-outline btn-sm" id="refreshOwnerAppsBtn">${ELIcon('refresh-cw', 14)}Refresh</button></div>${activeSummary}${matching.map(renderCard).join('')}`;
  }

  function renderOwnerDocuments() {
    const chk = state.currentResult && state.currentResult.checklist;
    const rows = chk ? chk.items.map((it, i) => `
      <tr>
        <td>${i + 1}</td>
        <td><strong>${esc(it.name)}</strong><div class="card-sub">${esc(it.category)}</div></td>
        <td>${statusChip(it.status)}</td>
        <td class="masked-id">${esc(fmtMasked(it.masked_id))}</td>
        <td>${esc(it.missing_hint ? `${it.missing_hint} (${it.score_impact})` : it.score_impact)}</td>
      </tr>`).join('') : '';
    return `
      <div class="page-head"><div><h1>${esc(t('checklist_title'))}</h1><p>${chk && ((chk.uploaded_count || 0) + (chk.review_count || 0)) > 0 ? `Weighted readiness: ${chk.verified_count} Verified (100%) + ${chk.uploaded_count || 0} Uploaded (70%)${chk.review_count ? ` + ${chk.review_count} In Review (30%)` : ''} of ${chk.total_documents} docs = ${chk.readiness_pct}% · ${esc(t('checklist_sub'))}` : esc(t('checklist_sub'))}</p></div>${chk ? `<span class="chip chip-green">${ELIcon('shield-check', 14)}Readiness: ${chk.readiness_pct}% (${chk.verified_count} verified${((chk.uploaded_count || 0) + (chk.review_count || 0)) > 0 ? `, ${(chk.uploaded_count || 0) + (chk.review_count || 0)} uploaded` : ''} of ${chk.total_documents})</span>` : ''}</div>
      <div class="card"><div class="table-wrap"><table><thead><tr><th>#</th><th>Document</th><th>Status</th><th>Masked ID</th><th>Impact / Missing</th></tr></thead><tbody>${rows || '<tr><td colspan="5">Select a business in Overview first.</td></tr>'}</tbody></table></div></div>`;
  }

  function renderOwnerSamples() {
    const cards = state.samples.map((s) => `
      <div class="sample-card">
        <div class="demo-head"><strong class="demo-title">${esc(s.title)}</strong><span class="chip ${scoreChipClass(s.expected_score, s.expected_status === 'HOLD')}">${s.expected_score}/100</span></div>
        <div class="demo-sub">${esc(s.filename)} · ${esc(s.expected_offer)}</div>
        <div style="display:flex;gap:8px;margin-top:auto;padding-top:6px;">
          <a class="btn btn-outline btn-sm" href="${esc(s.download_url)}" download="${esc(s.filename)}" data-sample-download="${esc(s.filename)}">${ELIcon('download', 14)}${esc(t('btn_download'))}</a>
          <button type="button" class="btn btn-accent btn-sm" data-run-sample="${esc(s.filename)}">${ELIcon('scan-line', 14)}${esc(t('btn_test_sample'))}</button>
        </div>
      </div>`).join('');
    return `<div class="page-head"><div><h1>${esc(t('step_samples'))}</h1><p>${esc(t('samples_sub'))}</p></div></div><div class="sample-3">${cards}</div>`;
  }

  function renderManagerPortfolio() {
    const m = state.mgrAnalyticsV7;
    if (!m) return `<div class="card"><div class="skeleton" style="width:100%;height:260px;"></div></div>`;
    const k = m.kpis;
    const P7 = window.ELPhase7;
    return `
      <div class="page-head">
        <div><h1>${esc(t('nav_portfolio'))}</h1><p>${esc(t('mgr_portfolio_sub'))} · <strong>${(k.total_applications || 0).toLocaleString('en-IN')}</strong></p></div>
        <button type="button" class="btn btn-outline btn-sm" data-subtab="queue">${ELIcon('clipboard-check', 14)}${esc(t('mgr_open_queue'))}</button>
      </div>
      ${(state.user && state.user.role === 'bank_manager' && state.user.verification_status === 'PENDING_VERIFICATION') ? `<div class="oversight-banner" style="background:#FFF7E0;border-color:#FDE68A;color:#92400E;margin-bottom:14px;">${ELIcon('clock', 16)}<span>${esc(t('mgr_pending_verify_banner'))}</span></div>` : ''}
      <div class="pastel-kpi-4">
        <div class="pastel-kpi pastel-mint"><div class="pastel-top"><div class="pastel-icon">${ELIcon('wallet', 20)}</div><span class="pastel-trend">Eligible</span></div><div class="pastel-lbl">Portfolio Value</div><div class="pastel-num">${esc(k.total_recommended_display || '—')}</div></div>
        <div class="pastel-kpi pastel-lav"><div class="pastel-top"><div class="pastel-icon">${ELIcon('gauge', 20)}</div><span class="pastel-trend">Average</span></div><div class="pastel-lbl">Portfolio Score</div><div class="pastel-num">${k.avg_score}/100</div></div>
        <div class="pastel-kpi pastel-amber"><div class="pastel-top"><div class="pastel-icon">${ELIcon('clock', 20)}</div><span class="pastel-trend">SLA</span></div><div class="pastel-lbl">Avg Decision Time</div><div class="pastel-num">${k.avg_decision_time_hrs} hrs</div></div>
        <div class="pastel-kpi pastel-coral"><div class="pastel-top"><div class="pastel-icon">${ELIcon('alert-triangle', 20)}</div><span class="pastel-trend">Review</span></div><div class="pastel-lbl">Held Files</div><div class="pastel-num">${(k.held_count || 0).toLocaleString('en-IN')}</div></div>
      </div>
      <div class="grid-12">
        <div class="col-8"><div class="card"><div class="card-head"><h2 class="card-title">${ELIcon('building-2', 17)}Approval Rate by Business Type</h2></div>${P7.businessTypeBarsHTML(m.approval_by_type || [])}</div></div>
        <div class="col-4"><div class="card"><div class="card-head"><h2 class="card-title">${ELIcon('shield-check', 17)}Portfolio Risk Profile</h2></div>${P7.dualRadarHTML(m.radar_profile, 'Portfolio Avg', '#00A76F', 'rgba(0,167,111,0.22)', null)}</div></div>
      </div>`;
  }

  function renderHelpView(role) {
    const isMgr = role === 'manager';
    const items = isMgr ? [
      { q: t('help_mgr_q1'), a: t('help_mgr_a1') },
      { q: t('help_mgr_q2'), a: t('help_mgr_a2') },
      { q: t('help_mgr_q3'), a: t('help_mgr_a3') },
      { q: t('help_mgr_q4'), a: t('help_mgr_a4') },
    ] : [
      { q: t('help_owner_q1'), a: t('help_owner_a1') },
      { q: t('help_owner_q2'), a: t('help_owner_a2') },
      { q: t('help_owner_q3'), a: t('help_owner_a3') },
      { q: t('help_owner_q4'), a: t('help_owner_a4') },
    ];
    return `
      <div class="page-head"><div><h1>${esc(t('nav_help'))}</h1><p>${esc(t(isMgr ? 'help_sub_mgr' : 'help_sub_owner'))}</p></div></div>
      <div class="grid-12">
        <div class="col-8">
          <div class="card">
            <div class="card-head"><h2 class="card-title">${ELIcon('help-circle', 18)}${esc(t('faq_title'))}</h2></div>
            <div class="faq-list">${items.map((it, idx) => `<details class="faq-item" ${idx === 0 ? 'open' : ''}><summary><span>${esc(it.q)}</span>${ELIcon('chevron-down', 16)}</summary><p>${esc(it.a)}</p></details>`).join('')}</div>
          </div>
        </div>
        <div class="col-4">
          <div class="card">
            <div class="card-head"><h2 class="card-title">${ELIcon('shield-check', 18)}${esc(t('help_assist_title'))}</h2></div>
            <p class="card-sub">${esc(t('help_assist_note'))}</p>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px;">
              <div class="stat-tile" style="padding:12px;"><span>${esc(t('help_desk_hours_lbl'))}</span><strong style="font-size:15px;">${esc(t('help_desk_hours_val'))}</strong></div>
              <div class="stat-tile" style="padding:12px;"><span>${esc(t('help_langs_lbl'))}</span><strong style="font-size:15px;">${esc(t('help_langs_val'))}</strong></div>
              <div class="stat-tile" style="padding:12px;"><span>${esc(t('help_privacy_lbl'))}</span><strong style="font-size:15px;">${esc(t('help_privacy_val'))}</strong></div>
            </div>
            <button type="button" class="btn btn-accent btn-sm" id="helpStartTourBtn" data-start-tour="1" style="margin-top:14px;width:100%;justify-content:center;">${ELIcon('compass', 15)}${esc(t('help_start_tour'))}</button>
          </div>
        </div>
      </div>`;
  }

  // ==================== 5. MANAGER DASHBOARD (UPGRADED TO ADDENDUM POSITIONS) ====================
  function renderManagerBody() {
    if (state.subTab === 'queue') return renderManagerQueue();
    if (state.subTab === 'portfolio') return renderManagerPortfolio();
    if (state.subTab === 'decisions') return renderManagerDecisions();
    if (state.subTab === 'help') return renderHelpView('manager');
    if (state.subTab === 'settings') return renderSettings('manager');
    return renderManagerAnalytics();
  }

  function renderManagerAnalytics() {
    const m = state.mgrAnalyticsV7;
    if (!m) return `<div class="pastel-kpi-4">${Array(4).fill('<div class="pastel-kpi pastel-mint"><div class="skeleton" style="width:100%;height:78px;"></div></div>').join('')}</div>`;
    const k = m.kpis;
    const st = m.status_breakdown;
    const P6 = window.ELPhase6;
    const P7 = window.ELPhase7;
    const pr = m.priority_application;

    const statusDonut = P6.colorfulDonutHTML([
      { label: 'Approved', color: '#00A76F', val: st.APPROVED || 0 },
      { label: 'Conditional', color: '#FFAB00', val: st.CONDITIONAL || 0 },
      { label: 'Pending', color: '#006C9C', val: st.PENDING_REVIEW || 0 },
      { label: 'Held (Verify)', color: '#C7302B', val: st.HOLD || 0 },
      { label: 'Rejected', color: '#637381', val: st.REJECTED || 0 },
    ], 'Queue');

    const recentFeed = (m.recent_feed || []).map((a) => `
      <div class="feed-item" style="cursor:pointer;" data-open-drawer="${esc(a.id)}">
        ${ELAvatar(a.id, 38, a.owner_name || a.business_name)}
        <div class="feed-body">
          <strong>${esc(a.business_name)} ${a.held ? `<span style="color:var(--accent);">${ELIcon('alert-triangle', 13)}</span>` : ''}</strong>
          <span>${esc(a.sector)} · ${esc(a.location)} · ${esc(a.language.toUpperCase())} · ${esc(a.amount_display)}</span>
        </div>
        <span class="chip ${scoreChipClass(a.score, a.held)}">${a.score}</span>
      </div>`).join('');

    const timelineColors = ['#00A76F', '#FFAB00', '#C7302B', '#006C9C', '#7635DC'];
    const decTimeline = (m.decision_timeline || []).map((d, i) => `
      <li><span class="dot" style="border-color:${timelineColors[i % timelineColors.length]};background:${timelineColors[i % timelineColors.length]};"></span>
      <strong>${esc(friendlyStatus(d.decision))} · ${esc(d.business_name)}</strong>
      <div class="card-sub">${esc(d.reason)}</div>
      <div class="card-sub" style="font-size:10.5px;">${esc(d.manager_name)} · ${esc(fmtDecisionTime(d.timestamp))}</div></li>`).join('') || `<li><span class="dot" style="border-color:#00A76F;background:#00A76F;"></span><strong>Ready for branch decisions</strong><div class="card-sub">Open any application below to record an Approve, Hold, or Reject decision.</div></li>`;

    return `
      <div class="page-head">
        <div>
          <h1>${esc(t('nav_analytics'))}</h1>
          <p>${esc((state.user && state.user.bank_name) || 'Deccan MSME Bank')} · ${esc((state.user && state.user.branch) || 'Hyderabad')}</p>
        </div>
        <button type="button" class="btn btn-accent btn-sm" data-subtab="queue">${ELIcon('clipboard-check', 14)}${esc(t('mgr_open_queue'))}</button>
      </div>
      <!-- Row 1: Dark Welcome Banner (8 cols) + Priority Application Insight Card (4 cols) -->
      <div class="grid-12">
        <div class="col-8">
          <div class="welcome-banner">
            <div>
              <span class="chip" style="background:rgba(199,48,43,0.22);color:#ffb4b0;border-color:rgba(199,48,43,0.4);margin-bottom:10px;">
                ${ELIcon('landmark', 13)}${esc((state.user && state.user.bank_name) || 'Deccan MSME Bank')} · ${esc((state.user && state.user.branch) || 'Hyderabad')}
              </span>
              <h2>${esc(t('mgr_desk_title'))} — ${esc((state.user && state.user.display_name) || 'Branch Manager')}</h2>
              <p><strong>${(k.pending_review || 0).toLocaleString('en-IN')}</strong> pending review · <strong>${(k.held_count || 0).toLocaleString('en-IN')}</strong> held for GST–bank verification across ${(k.total_applications || 0).toLocaleString('en-IN')} indexed MSMEs.</p>
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <button type="button" class="btn btn-accent btn-sm" data-subtab="queue">${ELIcon('alert-triangle', 14)}${esc(t('mgr_review_held'))} (${k.live_held_count})</button>
                <button type="button" class="btn btn-outline btn-sm" style="background:transparent;color:#fff;border-color:#3f3f46;" id="refreshMgrBtn">${ELIcon('refresh-cw', 14)}${esc(t('mgr_refresh_queue'))}</button>
              </div>
            </div>
          </div>
        </div>
        <div class="col-4">
          <div class="insight-card">
            <div>
              <div class="insight-eyebrow">${ELIcon('alert-triangle', 14)}${esc(t('mgr_priority_title'))}</div>
              <h3 style="margin:8px 0 6px;font-size:17px;">${pr ? esc(pr.business_name) : 'Queue Clear'}</h3>
              <p class="card-sub">${pr ? esc(pr.reason) : 'No pending priority alerts.'}</p>
            </div>
            ${pr ? `<button type="button" class="btn btn-outline btn-sm" data-open-drawer="${esc(pr.id)}">Inspect (${pr.score}/100) ${ELIcon('arrow-right', 13)}</button>` : ''}
          </div>
        </div>
      </div>

      <!-- Row 2: 4 Pastel KPI Cards -->
      ${(state.user && state.user.role === 'bank_manager' && state.user.verification_status === 'PENDING_VERIFICATION') ? `<div class="oversight-banner" style="background:#FFF7E0;border-color:#FDE68A;color:#92400E;margin-bottom:14px;">${ELIcon('clock', 16)}<span>${esc(t('mgr_pending_verify_banner'))}</span></div>` : ''}
      <div class="pastel-kpi-4">
        ${P6.pastelKpiCard('pastel-lav', 'clock', '+6.2%', true, t('kpi_pending_review'), (k.pending_review || 0).toLocaleString('en-IN'), k.pending_review, [40, 52, 48, 60, 55, 64], '#7635DC', { counterId: 'mgr-pending', hintKey: 'pending review' })}
        ${P6.pastelKpiCard('pastel-mint', 'check-circle', '+12.8%', true, t('kpi_approved_month'), (k.approved_this_month || 0).toLocaleString('en-IN'), k.approved_this_month, [30, 44, 52, 66, 70, 88], '#007867', { counterId: 'mgr-appr', hintKey: 'approved this month' })}
        ${P6.pastelKpiCard('pastel-coral', 'alert-triangle', '-3.1%', false, t('kpi_held_files'), (k.held_count || 0).toLocaleString('en-IN'), k.held_count, [72, 60, 68, 54, 58, 44], '#B71D18', { counterId: 'mgr-held', hintKey: 'held for verification' })}
        ${P6.pastelKpiCard('pastel-amber', 'gauge', 'Fast SLA', true, t('kpi_avg_sla'), `${k.avg_decision_time_hrs} hrs`, Number(k.avg_decision_time_hrs || 0), [80, 68, 60, 54, 48, 42], '#B76E00', { suffix: ' hrs', decimals: 1, counterId: 'mgr-sla', hintKey: 'avg decision time' })}
      </div>

      <!-- Row 3: Status Donut (4 cols) + Received vs Approved Monthly Bars (8 cols, 6m/YTD pill) -->
      <div class="grid-12">
        <div class="col-4">
          <div class="card stagger-item" data-hint-key="queue by status" style="height:100%;margin-bottom:0;--stagger-i:1;">
            <div class="card-head"><h2 class="card-title">${ELIcon('gauge', 17, 'anim-gauge')}${esc(t('mgr_queue_by_status'))}</h2></div>
            ${statusDonut}
          </div>
        </div>
        <div class="col-8">
          <div class="card stagger-item" data-hint-key="received vs approved" style="height:100%;margin-bottom:0;--stagger-i:2;">
            <div class="card-head">
              <div><h2 class="card-title">${ELIcon('bar-chart-3', 17)}${esc(t('mgr_vol_title'))}</h2><p class="card-sub">Live branch queue + ${(k.total_applications || 0).toLocaleString('en-IN')} portfolio flow</p></div>
              <div class="segmented">
                <button type="button" class="${state.mgrPeriod === '6m' ? 'active' : ''}" data-mgr-period="6m">6 Months</button>
                <button type="button" class="${state.mgrPeriod === 'ytd' ? 'active' : ''}" data-mgr-period="ytd">YTD (12m)</button>
              </div>
            </div>
            <div id="mgrVolumeChartSlot" class="chart-swap-slot">${P7.dualGroupedBarsHTML(m.monthly_series || [], 'received', 'Received', '#006C9C', 'approved', 'Approved', '#00A76F')}</div>
          </div>
        </div>
      </div>

      <!-- Row 4: Approval Rate by Business Type (8 cols) + Portfolio 5-Axis Radar (4 cols) -->
      <div class="grid-12">
        <div class="col-8">
          <div class="card stagger-item" data-hint-key="approval rate by business type" style="height:100%;margin-bottom:0;--stagger-i:3;">
            <div class="card-head"><h2 class="card-title">${ELIcon('building-2', 17)}${esc(t('mgr_approval_type'))}</h2><span class="chip chip-green">All Portfolio</span></div>
            ${P7.businessTypeBarsHTML(m.approval_by_type || [])}
          </div>
        </div>
        <div class="col-4">
          <div class="card stagger-item" data-hint-key="portfolio risk factors" style="height:100%;margin-bottom:0;--stagger-i:4;">
            <div class="card-head"><h2 class="card-title">${ELIcon('shield-check', 17, 'anim-shield')}${esc(t('mgr_risk_factors'))}</h2></div>
            ${P7.dualRadarHTML(m.radar_profile, 'Portfolio Avg', '#00A76F', 'rgba(0,167,111,0.22)', null)}
          </div>
        </div>
      </div>

      <!-- Row 5: Recent Applications Feed (7 cols) + Decision Timeline (5 cols) -->
      <div class="grid-12">
        <div class="col-8">
          <div class="card stagger-item" style="height:100%;margin-bottom:0;--stagger-i:5;">
            <div class="card-head">
              <h2 class="card-title">${ELIcon('activity', 17)}${esc(t('mgr_recent_feed'))}</h2>
              <button type="button" class="btn btn-outline btn-sm" data-subtab="queue">Open Full Queue ${ELIcon('chevron-right', 13)}</button>
            </div>
            ${recentFeed}
          </div>
        </div>
        <div class="col-4">
          <div class="card stagger-item" style="height:100%;margin-bottom:0;--stagger-i:6;">
            <div class="card-head"><h2 class="card-title">${ELIcon('clock', 17)}${esc(t('mgr_decision_timeline'))}</h2></div>
            <ul class="timeline">${decTimeline}</ul>
          </div>
        </div>
      </div>`;
  }

  function mqResultsInner(pg) {
    const rows = (pg.applications || []).map((a) => {
      const gap = Math.round(a.mismatch_pct || 0);
      const isHeld = a.status === 'HOLD' || gap > 25;
      return `
        <tr>
          <td><div class="cell-person">${ELAvatar(a.id, 34, a.owner_name || a.business_name)}<div><strong>${esc(a.business_name)}</strong><div class="card-sub">${esc(friendlyLabel(a.label || 'MSME'))} · ${esc((a.language || 'en').toUpperCase())} · ${esc(a.city || '')}</div></div></div></td>
          <td><strong>${a.score}/100</strong></td>
          <td>${esc(a.amount_display || '—')}</td>
          <td>${isHeld ? `<span class="chip chip-red">${ELIcon('alert-triangle', 13)}${gap}%</span>` : `${gap}%`}</td>
          <td class="date-cell">${esc(fmtShortDate(a.submitted_date))}</td>
          <td>${statusChip(a.status)}</td>
          <td><button type="button" class="btn btn-outline btn-sm" data-open-drawer="${esc(a.id)}">${esc(t('btn_inspect'))}${ELIcon('chevron-right', 14)}</button></td>
        </tr>`;
    }).join('');
    return (pg.applications || []).length ? `
      <div class="table-wrap"><table><thead><tr><th>Business</th><th>Score</th><th>Recommended</th><th>GST–Bank Gap</th><th>Date</th><th>Status</th><th>Action</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="table-footer">
        <span>Page <strong>${pg.page}</strong> of <strong>${pg.total_pages}</strong> · Total ${(pg.total || 0).toLocaleString('en-IN')}</span>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn btn-outline btn-sm" id="mqPrevBtn" ${pg.prev_cursor == null ? 'disabled' : ''}>Prev 25</button>
          <button type="button" class="btn btn-outline btn-sm" id="mqNextBtn" ${!pg.next_cursor ? 'disabled' : ''}>Next 25</button>
        </div>
      </div>` : `<div class="empty-box">${ELIllustrations.emptyState()}<strong>${esc(t('queue_empty'))}</strong></div>`;
  }

  function renderManagerQueue() {
    const pg = state.mgrQueueData;
    const queueHead = `
      <div class="page-head">
        <div>
          <h1>${esc(t('queue_title'))}</h1>
          <p>Showing <strong id="mqTotalLbl">${((pg && pg.total) || 0).toLocaleString('en-IN')}</strong> applications (25 per page)</p>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-subtab="analytics">${ELIcon('bar-chart-3', 14)}Back to Analytics</button>
      </div>`;
    if (!pg) return `${queueHead}<div class="card"><div class="skeleton" style="width:100%;height:220px;"></div></div>`;

    return `
      ${queueHead}
      ${(state.user && state.user.role === 'bank_manager' && state.user.verification_status === 'PENDING_VERIFICATION') ? `<div class="oversight-banner" style="background:#FFF7E0;border-color:#FDE68A;color:#92400E;margin-bottom:14px;">${ELIcon('clock', 16)}<span>${esc(t('mgr_pending_verify_banner'))}</span></div>` : ''}
      <div class="card">
        ${dateFilterBarHTML('mq', state.mgrQueueDateFrom, state.mgrQueueDateTo, state.mgrQueuePreset)}
        <div class="table-toolbar">
          <input class="input" id="mqSearchInp" style="max-width:210px;" value="${esc(state.mgrQueueSearch)}" placeholder="Search business, city..." />
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <select class="input" id="mqStatusSel" style="width:auto;padding:7px 10px;">
              <option value="">All Status</option>
              ${['PENDING_REVIEW', 'HOLD', 'APPROVED', 'CONDITIONAL', 'REJECTED'].map((s) => `<option value="${s}" ${state.mgrQueueStatus === s ? 'selected' : ''}>${esc(friendlyStatus(s))}</option>`).join('')}
            </select>
            <select class="input" id="mqLangSel" style="width:auto;padding:7px 10px;">
              <option value="">All Lang</option>
              ${(window.EASYLOAN_LANGUAGES || []).map((l) => `<option value="${l.code}" ${state.mgrQueueLang === l.code ? 'selected' : ''}>${esc(l.native)}</option>`).join('')}
            </select>
            <select class="input" id="mqBandSel" style="width:auto;padding:7px 10px;">
              <option value="">All Scores</option>
              ${['75-100', '55-74', '40-54', '0-39'].map((b) => `<option value="${b}" ${state.mgrQueueBand === b ? 'selected' : ''}>${b}</option>`).join('')}
            </select>
            <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;cursor:pointer;">
              <input type="checkbox" id="mqMismatchChk" ${state.mgrQueueMismatchOnly ? 'checked' : ''} /> Mismatch &gt;25%
            </label>
          </div>
        </div>
        <div id="mqResults" class="table-results-pane">${mqResultsInner(pg)}</div>
      </div>`;
  }

  function decResultsInner() {
    const rows = state.decisions.map((d) => `
      <tr>
        <td><strong>${esc(d.business_name)}</strong><div class="card-sub">${esc(d.application_id)}</div></td>
        <td>${statusChip(d.decision)}</td>
        <td><strong>${d.score_at_decision}</strong>/100</td>
        <td><div class="reason-cap" title="${esc(d.reason)}">${esc(d.reason)}</div></td>
        <td><strong>${esc(d.manager_name)}</strong><div class="card-sub">${esc(d.manager_id)}</div></td>
        <td style="white-space:nowrap;font-size:12px;">${esc(fmtDecisionTime(d.timestamp))}</td>
      </tr>`).join('');
    return rows ? `<div class="table-wrap"><table class="decisions-table"><thead><tr><th>Application</th><th>Action</th><th>Score</th><th>Reason</th><th>Actor</th><th>Timestamp</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<div class="empty-box">${ELIllustrations.emptyState()}<strong>${esc(t('decisions_empty'))}</strong></div>`;
  }

  function renderManagerDecisions() {
    const csvBtn = state.route === 'admin' ? `<button type="button" class="btn btn-accent btn-sm" data-export-csv="1">${ELIcon('download', 14)}${esc(t('btn_export_csv'))}</button>` : '';
    return `
      <div class="page-head"><div><h1>${esc(t('decisions_title'))}</h1><p>${esc(t('decisions_sub'))}</p></div><div style="display:flex;gap:8px;flex-wrap:wrap;">${csvBtn}<button type="button" class="btn btn-outline btn-sm" id="refreshDecBtn">${ELIcon('refresh-cw', 14)}Refresh</button></div></div>
      <div class="card">
        ${dateFilterBarHTML('dec', state.decDateFrom, state.decDateTo, state.decPreset)}
        <div id="decResults" class="table-results-pane">${decResultsInner()}</div>
      </div>`;
  }

  function renderSettings(role) {
    const appIdent = role === 'owner' ? resolveActiveApplicantIdentity() : null;
    const displayName = (role === 'owner' && appIdent)
      ? appIdent.owner_name
      : ((state.user && state.user.display_name) || (role === 'admin' ? 'Vikramaditya Sharma' : (role === 'manager' ? 'Anitha Reddy' : 'Lakshmi Narayana Rao')));
    const avatarKey = (role === 'owner' && appIdent) ? appIdent.id : ((state.user && state.user.uid) || role);
    const roleLabel = role === 'admin' ? 'Admin' : (role === 'manager' ? 'Bank Manager' : 'Business Applicant');
    const subIdent = (role === 'owner' && appIdent)
      ? `${appIdent.business_name} · Role: ${roleLabel}`
      : `${(state.user && state.user.email) || ''} · Role: ${roleLabel}`;
    // Match exact masked GSTIN/Udyam from active checklist so Overview, Documents, and Settings never diverge
    let gstMasked = (state.user && state.user.gstin_masked) || '';
    let udyamMasked = (state.user && state.user.udyam_masked) || '';
    if (role === 'owner' && state.currentResult && state.currentResult.checklist && state.currentResult.checklist.items) {
      const gItem = state.currentResult.checklist.items.find((x) => x.id === 'gst_registration');
      const uItem = state.currentResult.checklist.items.find((x) => x.id === 'udyam');
      gstMasked = gItem && gItem.masked_id && gItem.masked_id !== '—' ? gItem.masked_id : '';
      udyamMasked = uItem && uItem.masked_id && uItem.masked_id !== '—' ? uItem.masked_id : '';
    }
    return `
      <div class="page-head"><div><h1>${esc(t('settings_title'))}</h1><p>${esc(t('settings_sub'))}</p></div></div>
      <div class="grid-2">
        <div class="card">
          <div class="card-head"><h2 class="card-title">${ELIcon('settings', 18)}${esc(t('settings_acct_title'))}</h2></div>
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
            ${ELAvatar(avatarKey, 52, displayName, role === 'admin' ? 'admin' : (role === 'manager' ? 'manager' : 'applicant'), (role === 'owner' && appIdent && appIdent.photo_url) || (state.user && state.user.photo_url) || '')}
            <div>
              <strong>${esc(displayName)}</strong>
              <div class="card-sub">${esc(subIdent)}</div>
              ${(gstMasked || udyamMasked) ? `<div class="card-sub masked-id">GSTIN: ${esc(fmtMasked(gstMasked))} · Udyam: ${esc(fmtMasked(udyamMasked))}</div>` : ''}
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${(isDemoUser(state.user) && role !== 'owner') ? `
            <button type="button" class="btn btn-outline btn-sm" data-seeded-login="owner@demo.easyloan.ai">Business Applicant</button>
            <button type="button" class="btn btn-outline btn-sm" data-seeded-login="manager@demo.easyloan.ai">Bank Manager</button>
            <button type="button" class="btn btn-outline btn-sm" data-seeded-login="admin@demo.easyloan.ai">Admin</button>` : ''}
            <button type="button" class="btn btn-sm" id="settingsSignOut">${ELIcon('log-out', 14)}${esc(t('btn_signout'))}</button>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">${ELIcon('shield-check', 18)}${esc(t('settings_status_title'))}</h2></div>
          <div class="card-sub" style="line-height:1.9;">
            <div>Service Status: <strong style="color:#007867;">Healthy &amp; Ready</strong></div>
            <div>Privacy Protection: <strong>ID numbers masked (last 4 only)</strong></div>
            <div>Languages Supported: <strong>13 Indian languages (incl. Urdu RTL)</strong></div>
            <div>Partner Network: <strong>25 Banks across India</strong></div>
          </div>
        </div>
      </div>`;
  }

  // ==================== APPLICATION DRAWER (MANAGER ACTIONABLE OR ADMIN READ-ONLY) ====================
  function drawerTabBodyHTML(rec, eo) {
    if (state.drawerTab === 'factors') {
      return (eo.factors || []).map((f) => `
        <div class="factor-row">
          <div class="factor-top"><span class="factor-name">${factorIcon(f.key)}${esc(f.label)}</span><strong>${f.score}/${f.max_score}</strong></div>
          <div class="factor-meta"><span>${esc(formatFactorMetrics(f))}</span><span class="src-badge">${esc(f.source_page || '—')}</span></div>
        </div>`).join('') + (window.ELPhase8 ? window.ELPhase8.renderReadableExtractedDetails(rec.extracted_json, eo.factors) : '');
    }
    if (state.drawerTab === 'docs') {
      const items = (rec.checklist && rec.checklist.items) || [];
      return `<div class="table-wrap"><table><thead><tr><th>Doc</th><th>Status</th><th>Masked ID</th></tr></thead><tbody>${items.map((i) => `<tr><td><strong>${esc(i.name)}</strong></td><td>${statusChip(i.status)}</td><td class="masked-id">${esc(fmtMasked(i.masked_id))}</td></tr>`).join('')}</tbody></table></div>`;
    }
    return state.drawerMemo
      ? `<div class="memo-box">${esc(state.drawerMemo.officer_memo || '')}</div>`
      : `<div class="skeleton" style="width:100%;height:90px;"></div>`;
  }

  function syncDrawerTabThumb() {
    const bar = document.querySelector('.drawer-tabs');
    if (!bar) return;
    const thumb = bar.querySelector('.drawer-tab-thumb');
    const active = bar.querySelector('button.active');
    if (!thumb) return;
    if (active) {
      thumb.style.width = `${active.offsetWidth}px`;
      thumb.style.transform = `translateX(${active.offsetLeft}px)`;
      thumb.style.opacity = '1';
    } else {
      thumb.style.opacity = '0';
    }
  }

  function renderDrawer() {
    const root = document.getElementById('drawerRoot');
    const rec = state.drawerApp;
    if (!rec) { root.innerHTML = ''; return; }
    const eo = rec.engine_output;
    const tabBody = drawerTabBodyHTML(rec, eo);

    const decisionBlock = state.drawerReadOnly ? `
      <div class="oversight-banner" style="margin-top:16px;">
        ${ELIcon('eye', 18)}<span>${esc(t('admin_readonly_note'))}</span>
      </div>` : ((state.user && state.user.role === 'bank_manager' && state.user.verification_status === 'PENDING_VERIFICATION') ? `
      <div class="oversight-banner" style="margin-top:16px;background:#FFF7E0;border-color:#FDE68A;color:#92400E;">
        ${ELIcon('clock', 18)}<span>${esc(t('mgr_pending_verify_banner'))}</span>
      </div>` : `
      <div style="margin-top:20px;padding-top:16px;border-top:1px dashed var(--border);">
        <div class="kpi-label">${esc(t('decision_title'))}</div>
        <textarea class="textarea" id="drawerReason" rows="3" placeholder="${esc(t('decision_reason_ph'))}"></textarea>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm" data-decide="APPROVED">${ELIcon('check-circle', 14)}${esc(t('btn_approve'))}</button>
          <button type="button" class="btn btn-accent btn-sm" data-decide="HOLD">${ELIcon('alert-triangle', 14)}${esc(t('btn_hold'))}</button>
          <button type="button" class="btn btn-outline btn-sm" data-decide="REJECTED">${ELIcon('x', 14)}${esc(t('btn_reject'))}</button>
        </div>
      </div>`);

    const auditItems = (rec.audit_trail || []).slice().reverse().map((ev) => `
      <li><span class="dot ${ev.action.includes('APPROVED') ? 'green' : (ev.action.includes('HOLD') || ev.action.includes('REJECTED') ? 'accent' : '')}"></span>
      <strong>${esc(friendlyStatus(ev.action))}</strong> · <span class="card-sub">${esc(ev.actor)}</span>
      <div>${esc(ev.note)}</div>
      <div class="card-sub" style="font-size:11px;">${esc(fmtDecisionTime(ev.timestamp))}</div></li>`).join('');

    root.innerHTML = `
      <div class="drawer-backdrop" id="drawerBackdrop" role="dialog" aria-modal="true" aria-label="Application details">
        <div class="drawer">
          <div class="drawer-head">
            <div class="cell-person">${ELAvatar(rec.id, 42, (rec.extracted_json && rec.extracted_json.owner_name) || rec.owner_name || rec.business_name)}<div><strong style="font-size:16px;">${esc(rec.business_name)}</strong><div class="card-sub">${esc(rec.sector)} · Score ${eo.total_score}/100 · ${esc(friendlyLabel(rec.label))}</div></div></div>
            <div style="display:flex;align-items:center;gap:6px;">
              <button type="button" class="btn btn-outline btn-sm" id="printDrawerBtn" aria-label="Print credit memo">${ELIcon('printer', 14)}PDF</button>
              <button type="button" class="btn btn-ghost btn-sm" id="closeDrawerBtn" aria-label="Close drawer">${ELIcon('x', 18)}</button>
            </div>
          </div>
          <div class="drawer-body">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
              <div class="drawer-tabs">
                <span class="drawer-tab-thumb" aria-hidden="true"></span>
                <button type="button" class="${state.drawerTab === 'factors' ? 'active' : ''}" data-dtab="factors">${esc(t('drawer_tab_factors'))}</button>
                <button type="button" class="${state.drawerTab === 'docs' ? 'active' : ''}" data-dtab="docs">${esc(t('drawer_tab_docs'))}</button>
                <button type="button" class="${state.drawerTab === 'memo' ? 'active' : ''}" data-dtab="memo">${esc(t('drawer_tab_memo'))}</button>
              </div>
              ${statusChip(rec.queue_status)}
            </div>
            <div id="drawerTabBody" class="table-results-pane">${tabBody}</div>
            ${decisionBlock}
            <div style="margin-top:20px;"><div class="kpi-label">${esc(t('audit_title'))}</div><ul class="timeline">${auditItems}</ul></div>
          </div>
        </div>
      </div>`;

    requestAnimationFrame(syncDrawerTabThumb);
    document.getElementById('closeDrawerBtn').onclick = () => { state.drawerApp = null; renderDrawer(); };
    const pDr = document.getElementById('printDrawerBtn');
    if (pDr) pDr.onclick = () => {
      if (window.ELPdfReport) {
        const bizOwnerMap = {};
        if (window.ELIdentities) {
          Object.values(window.ELIdentities).forEach((v) => { if (v && v.business_name && v.owner_name) bizOwnerMap[v.business_name] = v.owner_name; });
        }
        window.ELPdfReport.openReport({
          reportId: rec.id,
          businessName: rec.business_name,
          ownerName: (rec.extracted_json && rec.extracted_json.owner_name)
            || (window.ELIdentities && window.ELIdentities[rec.id] && window.ELIdentities[rec.id].owner_name)
            || bizOwnerMap[rec.business_name]
            || 'Verified Applicant',
          sector: rec.sector,
          location: rec.location,
          queueStatus: rec.queue_status,
          label: rec.label,
          engineOutput: eo,
          checklist: rec.checklist,
          memo: state.drawerMemo,
          auditTrail: rec.audit_trail || rec.decisions || [],
        });
      } else {
        window.print();
      }
    };
    document.getElementById('drawerBackdrop').onclick = (e) => { if (e.target.id === 'drawerBackdrop') { state.drawerApp = null; renderDrawer(); } };
    root.querySelectorAll('[data-dtab]').forEach((b) => {
      b.onclick = async () => {
        const nextTab = b.dataset.dtab;
        if (state.drawerTab === nextTab) return;
        state.drawerTab = nextTab;
        root.querySelectorAll('[data-dtab]').forEach((btn) => btn.classList.toggle('active', btn === b));
        requestAnimationFrame(syncDrawerTabThumb);
        const bodyPane = document.getElementById('drawerTabBody');
        const swapPane = () => {
          if (!bodyPane) return;
          bodyPane.classList.remove('table-rows-in');
          void bodyPane.offsetWidth;
          bodyPane.innerHTML = drawerTabBodyHTML(rec, eo);
          bodyPane.classList.add('table-rows-in');
        };
        const memoCacheKey = `${rec.id}::${rec.language || 'en'}`;
        if (nextTab === 'memo') {
          state.drawerMemoCache = state.drawerMemoCache || {};
          if (state.drawerMemoCache[memoCacheKey]) state.drawerMemo = state.drawerMemoCache[memoCacheKey];
        }
        swapPane();
        if (nextTab === 'memo' && !state.drawerMemo) {
          const r = await fetch('/api/memo', { method: 'POST', headers: authHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify({ engine_output: eo, language: rec.language || 'en' }) });
          if (r.ok && state.drawerApp && state.drawerApp.id === rec.id) {
            state.drawerMemo = await r.json();
            state.drawerMemoCache[memoCacheKey] = state.drawerMemo;
            if (state.drawerTab === 'memo') swapPane();
          }
        }
      };
    });
    root.querySelectorAll('[data-decide]').forEach((b) => { b.onclick = () => submitDecision(b.dataset.decide); });
  }

  // ==================== RENDER & EVENTS ====================
  function swapShellContentOnly(bodyHTML, opts = {}) {
    const main = document.getElementById('shellMain');
    if (!main) return false;
    const vKey = `${state.route}/${state.subTab}`;
    if (opts.silent) {
      main.innerHTML = bodyHTML + renderStatusFooter();
      main.classList.add('no-replay');
      main.classList.remove('shell-content-swap');
      state.animatedViews[vKey] = true;
    } else {
      main.classList.remove('shell-content-swap');
      void main.offsetWidth;
      main.innerHTML = bodyHTML + renderStatusFooter();
      main.classList.toggle('no-replay', !!state.animatedViews[vKey]);
      state.animatedViews[vKey] = true;
      main.classList.add('shell-content-swap');
    }
    document.querySelectorAll('.side-item[data-subtab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.subtab === state.subTab);
    });
    document.querySelectorAll('.mobile-nav button[data-subtab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.subtab === state.subTab);
    });
    bindEvents();
    renderDrawer();
    renderCmdK();
    if (window.ELPhase6) window.ELPhase6.runPostRenderMotion();
    if (state.route === 'landing' && window.ELPhase8 && window.ELPhase8.bindHomepagePlayground) {
      window.ELSyncSegs = syncAllSegmentedThumbs;
      window.ELPhase8.bindHomepagePlayground();
    }
    if (state.route !== 'login' && window.__elLoginSlideTimer) {
      clearInterval(window.__elLoginSlideTimer);
      window.__elLoginSlideTimer = null;
    }
    if (state.route === 'login' && window.ELPhase8 && window.ELPhase8.bindLoginStoryCarousel) {
      window.ELPhase8.bindLoginStoryCarousel();
    }
    requestAnimationFrame(syncDatePresetThumbs);
    return true;
  }

  function render() {
    applyDirAndLang();
    const root = document.getElementById('appRoot');
    const heldCount = currentHeldCount();

    if (state.route === 'landing') {
      root.innerHTML = renderLanding();
    } else if (state.route === 'info') {
      root.innerHTML = window.ELPhase8.renderInfoPage({
        page: state.subTab || 'terms',
        t,
        brandMark,
        langPickerHTML,
      });
    } else if (state.route === 'login') {
      root.innerHTML = renderLogin();
    } else if (state.route === '404') {
      root.innerHTML = renderNotFound();
    } else if (state.route === 'owner') {
      const groups = [
        {
          groupKey: 'grp_overview',
          items: [
            { id: 'overview', icon: 'layout-dashboard', labelKey: 'nav_overview' },
            { id: 'application', icon: 'clipboard-check', labelKey: 'nav_my_app' },
            { id: 'documents', icon: 'file-text', labelKey: 'nav_documents' },
          ],
        },
        {
          groupKey: 'grp_management',
          items: [
            { id: 'samples', icon: 'folder-open', labelKey: 'nav_samples' },
            { id: 'help', icon: 'help-circle', labelKey: 'nav_help' },
            { id: 'settings', icon: 'settings', labelKey: 'nav_settings' },
          ],
        },
      ];
      root.innerHTML = renderShell('owner', groups, renderOwnerBody());
    } else if (state.route === 'manager') {
      const groups = [
        {
          groupKey: 'grp_overview',
          items: [
            { id: 'analytics', icon: 'bar-chart-3', labelKey: 'nav_analytics' },
            { id: 'queue', icon: 'clipboard-check', labelKey: 'nav_queue', badge: heldCount, badgeSlot: true, badgeTitle: heldCount !== null ? `${heldCount.toLocaleString('en-IN')} Held for Verification` : 'Held count' },
            { id: 'portfolio', icon: 'building-2', labelKey: 'nav_portfolio' },
          ],
        },
        {
          groupKey: 'grp_management',
          items: [
            { id: 'decisions', icon: 'shield-check', labelKey: 'nav_decisions' },
            { id: 'help', icon: 'help-circle', labelKey: 'nav_help' },
            { id: 'settings', icon: 'settings', labelKey: 'nav_settings' },
          ],
        },
      ];
      root.innerHTML = renderShell('manager', groups, renderManagerBody());
    } else {
      const groups = [
        {
          groupKey: 'grp_overview',
          items: [
            { id: 'analytics', icon: 'bar-chart-3', labelKey: 'nav_admin_analytics' },
            { id: 'applications', icon: 'clipboard-check', labelKey: 'nav_admin_apps', badge: heldCount, badgeSlot: true, badgeTitle: heldCount !== null ? `${heldCount.toLocaleString('en-IN')} Held for Verification` : 'Held count' },
            { id: 'managers', icon: 'landmark', labelKey: 'nav_admin_managers' },
            { id: 'owners', icon: 'users', labelKey: 'nav_admin_owners' },
          ],
        },
        {
          groupKey: 'grp_management',
          items: [
            { id: 'decisions', icon: 'shield-check', labelKey: 'nav_admin_decisions' },
            { id: 'samples', icon: 'folder-open', labelKey: 'nav_samples' },
            { id: 'languages', icon: 'globe', labelKey: 'nav_admin_langs' },
            { id: 'settings', icon: 'settings', labelKey: 'nav_settings' },
          ],
        },
      ];
      root.innerHTML = renderShell('admin', groups, renderAdminBody());
    }
    bindEvents();
    renderDrawer();
    renderCmdK();
    if (window.ELPhase6) window.ELPhase6.runPostRenderMotion();
    if (state.route === 'landing' && window.ELPhase8 && window.ELPhase8.bindHomepagePlayground) {
      window.ELSyncSegs = syncAllSegmentedThumbs;
      window.ELPhase8.bindHomepagePlayground();
    }
    if (state.route !== 'login' && window.__elLoginSlideTimer) {
      clearInterval(window.__elLoginSlideTimer);
      window.__elLoginSlideTimer = null;
    }
    if (state.route === 'login' && window.ELPhase8 && window.ELPhase8.bindLoginStoryCarousel) {
      window.ELPhase8.bindLoginStoryCarousel();
    }
    requestAnimationFrame(syncDatePresetThumbs);
  }

  function bindEvents() {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.onclick = () => {
        if (el.dataset.gaCta === 'check_eligibility') trackEvent('check_eligibility_click', { route: state.route });
        navigate(el.dataset.nav);
      };
    });
    document.querySelectorAll('[data-info]').forEach((el) => {
      el.onclick = (e) => {
        e.preventDefault();
        if (state.route === 'info' && swapInfoPageInPlace(el.dataset.info, true)) return;
        navigate('info', el.dataset.info, { pushHistory: true, instant: true });
      };
    });
    document.querySelectorAll('[data-anchor]').forEach((el) => {
      el.onclick = (e) => {
        e.preventDefault();
        const anchor = el.dataset.anchor;
        if (state.route === 'landing') {
          scrollToLandingSection(anchor);
          if (window.history && window.history.pushState && window.location.hash !== `#${anchor}`) {
            window.history.pushState(null, '', `#${anchor}`);
          }
        } else {
          navigate('landing', '', { pushHistory: true, anchor });
        }
      };
    });
    document.querySelectorAll('[data-demo]').forEach((el) => { el.onclick = () => demoSignIn(el.dataset.demo); });
    document.querySelectorAll('[data-seeded-login]').forEach((el) => { el.onclick = () => loginSeeded(el.dataset.seededLogin); });
    document.querySelectorAll('[data-subtab]').forEach((el) => {
      el.onclick = () => switchSubTab(el.dataset.subtab);
    });
    document.querySelectorAll('[data-select-demo]').forEach((el) => { el.onclick = () => selectDemo(el.dataset.selectDemo); });
    document.querySelectorAll('[data-run-sample]').forEach((el) => { el.onclick = () => runSample(el.dataset.runSample); });
    document.querySelectorAll('[data-sample-download]').forEach((el) => {
      el.onclick = () => {
        const slug = gaPackSlug(el.dataset.sampleDownload);
        trackEvent('sample_pack_download', slug ? { pack_slug: slug } : {});
      };
    });
    document.querySelectorAll('.faq-list details.faq-item').forEach((el, idx) => {
      el.ontoggle = () => {
        if (el.open) trackEvent('faq_opened', { faq_index: idx, route: state.route });
      };
    });
    document.querySelectorAll('[data-open-drawer]').forEach((el) => { el.onclick = () => openDrawer(el.dataset.openDrawer, false); });
    document.querySelectorAll('[data-admin-inspect-btn]').forEach((el) => {
      el.onclick = (e) => { e.stopPropagation(); openDrawer(el.dataset.adminInspectBtn, true); };
    });
    document.querySelectorAll('[data-admin-inspect]').forEach((el) => {
      el.onclick = (e) => { if (e.target && e.target.closest && e.target.closest('[data-admin-inspect-btn]')) return; openDrawer(el.dataset.adminInspect, true); };
    });
    document.querySelectorAll('[data-qfilter]').forEach((el) => { el.onclick = () => { state.queueFilter = el.dataset.qfilter; state.queuePage = 1; render(); }; });
    document.querySelectorAll('[data-qpage]').forEach((el) => { el.onclick = () => { state.queuePage = Number(el.dataset.qpage); render(); }; });
    document.querySelectorAll('[data-admin-period]').forEach((el) => {
      el.onclick = () => {
        const period = el.dataset.adminPeriod;
        if (state.adminPeriod === period) return;
        state.adminPeriod = period;
        trackEvent('queue_filter_used', { filter_type: 'period' });
        const grp = el.closest('.segmented');
        if (grp) {
          grp.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === el));
          syncSegmentedThumb(grp, true);
        }
        switchAdminPeriod(period);
      };
    });
    document.querySelectorAll('[data-ap-filter]').forEach((el) => { el.onclick = () => { state.adminPeopleFilter = el.dataset.apFilter; state.adminPeoplePage = 1; render(); }; });
    document.querySelectorAll('[data-ap-page]').forEach((el) => { el.onclick = () => { state.adminPeoplePage = Number(el.dataset.apPage); render(); }; });
    document.querySelectorAll('[data-am-page]').forEach((el) => { el.onclick = () => { state.adminMgrPage = Number(el.dataset.amPage); render(); }; });
    document.querySelectorAll('[data-memo-tab]').forEach((el) => {
      el.onclick = () => {
        if (state.memoTab === el.dataset.memoTab) return;
        state.memoTab = el.dataset.memoTab;
        const grp = el.closest('.segmented');
        if (grp) {
          grp.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === el));
          syncSegmentedThumb(grp, true);
        }
        const mBox = document.querySelector('.memo-box');
        if (mBox && state.memo) {
          mBox.classList.add('is-swapping');
          setTimeout(() => {
            mBox.dir = (state.memoTab === 'owner' && state.lang === 'ur') ? 'rtl' : 'ltr';
            const txt = state.memoTab === 'owner'
              ? (state.memo.owner_explanation || (state.memo.owner_explanations || {})[state.lang] || (state.memo.owner_explanations || {}).en || '')
              : (state.memo.officer_memo || '');
            mBox.textContent = txt;
            mBox.classList.remove('is-swapping');
          }, 120);
        } else {
          renderMountedOrFull();
        }
      };
    });
    document.querySelectorAll('[data-quick-lang]').forEach((el) => {
      el.onclick = async () => {
        await applyGlobalLanguage(el.dataset.quickLang, {
          fromLangsTab: state.subTab === 'languages',
          source: el.dataset.langSource || 'popover',
        });
      };
    });
    const langSelDirect = document.getElementById('globalLangSelect');
    if (langSelDirect) {
      langSelDirect.onchange = (e) => applyGlobalLanguage(e.target.value);
      langSelDirect.oninput = (e) => applyGlobalLanguage(e.target.value);
    }
    const syncMobileDrawer = (open) => {
      state.mobileMenuOpen = !!open;
      const sb = document.querySelector('.sidebar');
      const bd = document.getElementById('mobileSideBackdrop');
      const mb = document.getElementById('mobileMenuBtn');
      if (sb) sb.classList.toggle('mobile-open', state.mobileMenuOpen);
      if (bd) bd.classList.toggle('open', state.mobileMenuOpen);
      if (mb) mb.setAttribute('aria-expanded', state.mobileMenuOpen ? 'true' : 'false');
    };
    const mmBtn = document.getElementById('mobileMenuBtn');
    if (mmBtn) mmBtn.onclick = (e) => { e.stopPropagation(); syncMobileDrawer(!state.mobileMenuOpen); };
    const mmClose = document.getElementById('mobileSideCloseBtn');
    if (mmClose) mmClose.onclick = () => syncMobileDrawer(false);
    const mmBd = document.getElementById('mobileSideBackdrop');
    if (mmBd) mmBd.onclick = () => syncMobileDrawer(false);
    const langTrigger = document.getElementById('langMenuTrigger');
    if (langTrigger) {
      langTrigger.onclick = (e) => {
        e.stopPropagation();
        state.langMenuOpen = !state.langMenuOpen;
        state.avatarMenuOpen = false;
        state.notifOpen = false;
        const pEl = document.getElementById('langMenuPopover');
        const mEl = document.getElementById('avatarDropdown');
        const nEl = document.getElementById('notifDropdown');
        if (pEl) pEl.classList.toggle('hidden', !state.langMenuOpen);
        if (mEl) mEl.classList.add('hidden');
        if (nEl) nEl.classList.add('hidden');
        langTrigger.setAttribute('aria-expanded', state.langMenuOpen ? 'true' : 'false');
      };
    }
    ['adminAppsStatusSel', 'adminAppsLangSel', 'mqStatusSel', 'mqLangSel', 'mqBandSel', 'mqMismatchChk'].forEach((sid) => {
      const selEl = document.getElementById(sid);
      if (selEl) selEl.onchange = _handleSelectEvent;
    });
    document.querySelectorAll('[data-pick-role]').forEach((el) => {
      el.onclick = () => {
        state.loginRole = el.dataset.pickRole;
        if (state.loginRole === 'super_admin' && state.authMode === 'signup') state.authMode = 'signin';
        state.authError = '';
        render();
      };
    });
    document.querySelectorAll('[data-auth-mode]').forEach((el) => {
      el.onclick = () => {
        state.authMode = el.dataset.authMode;
        if (state.authMode === 'signup' && state.loginRole === 'super_admin') {
          state.loginRole = 'business_owner';
        }
        state.authError = '';
        render();
      };
    });

    // Force-sync every select control to state so DOM never drifts after async swaps
    const _syncSel = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
    _syncSel('globalLangSelect', state.lang);
    _syncSel('adminAppsStatusSel', state.adminAppsStatus);
    _syncSel('adminAppsLangSel', state.adminAppsLang);
    _syncSel('mqStatusSel', state.mgrQueueStatus);
    _syncSel('mqLangSel', state.mgrQueueLang);
    _syncSel('mqBandSel', state.mgrQueueBand);
    const _mqMisChk = document.getElementById('mqMismatchChk');
    if (_mqMisChk) _mqMisChk.checked = !!state.mgrQueueMismatchOnly;

    document.querySelectorAll('[data-pw-toggle]').forEach((btn) => {
      btn.onclick = () => {
        const inp = document.getElementById(btn.dataset.pwToggle);
        if (!inp) return;
        const isPw = inp.type === 'password';
        inp.type = isPw ? 'text' : 'password';
        btn.setAttribute('aria-label', isPw ? 'Hide password' : 'Show password');
        btn.innerHTML = ELIcon(isPw ? 'eye-off' : 'eye', 16);
      };
    });

    const bindKeepFocus = (id, prop) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.oninput = () => {
        state[prop] = el.value;
        const pos = el.selectionStart;
        render();
        const again = document.getElementById(id);
        if (again) { again.focus(); again.setSelectionRange(pos, pos); }
      };
    };
    const topSearchEl = document.getElementById('topbarSearch');
    if (topSearchEl) {
      let _topSearchTimer = null;
      topSearchEl.onfocus = () => {
        if (!state.cmdkOpen) {
          state.cmdkOpen = true;
          state.cmdkQuery = topSearchEl.value || state.search || '';
          renderCmdK();
          if (state.cmdkQuery.trim()) runGlobalSearch(state.cmdkQuery);
        }
      };
      topSearchEl.oninput = () => {
        state.search = topSearchEl.value || '';
        state.cmdkQuery = state.search;
        if (!state.cmdkOpen) { state.cmdkOpen = true; renderCmdK(); }
        clearTimeout(_topSearchTimer);
        _topSearchTimer = setTimeout(() => runGlobalSearch(state.cmdkQuery), 180);
      };
    }
    bindKeepFocus('adminPeopleSearch', 'adminPeopleSearch');
    bindKeepFocus('adminMgrSearch', 'adminMgrSearch');

    const syncTopbarDropdowns = () => {
      const mEl = document.getElementById('avatarDropdown');
      const nEl = document.getElementById('notifDropdown');
      const aBtn = document.getElementById('avatarMenuBtn');
      if (mEl) mEl.classList.toggle('hidden', !state.avatarMenuOpen);
      if (nEl) nEl.classList.toggle('hidden', !state.notifOpen);
      if (aBtn) aBtn.setAttribute('aria-expanded', state.avatarMenuOpen ? 'true' : 'false');
    };

    const avBtn = document.getElementById('avatarMenuBtn');
    if (avBtn) avBtn.onclick = (e) => {
      e.stopPropagation();
      state.avatarMenuOpen = !state.avatarMenuOpen;
      state.notifOpen = false;
      syncTopbarDropdowns();
    };
    const ncBtn = document.getElementById('notifCloseBtn');
    if (ncBtn) ncBtn.onclick = (e) => {
      e.stopPropagation();
      state.notifOpen = false;
      syncTopbarDropdowns();
    };
    const nBtn = document.getElementById('notifBtn');
    if (nBtn) nBtn.onclick = async (e) => {
      e.stopPropagation();
      state.notifOpen = !state.notifOpen;
      state.avatarMenuOpen = false;
      syncTopbarDropdowns();
      if (state.notifOpen) await loadNotifications();
    };
    document.querySelectorAll('[data-notif-route]').forEach((el) => {
      el.onclick = async () => {
        const target = el.dataset.notifRoute || '';
        state.notifOpen = false;
        syncTopbarDropdowns();
        if (target.startsWith('#')) {
          const [rt, sub] = target.slice(1).split('/');
          await navigate(rt, sub);
        }
      };
    });
    const printBtn = document.getElementById('printMemoBtn');
    if (printBtn) printBtn.onclick = () => {
      if (window.ELPdfReport && state.currentResult) {
        const ident = resolveActiveApplicantIdentity();
        window.ELPdfReport.openReport({
          reportId: ident.id || state.activeDemoId || 'EL-DEMO',
          businessName: state.currentResult.business_name || ident.business_name,
          ownerName: ident.owner_name,
          sector: state.currentResult.sector,
          location: state.currentResult.location,
          queueStatus: state.currentResult.held ? 'HOLD' : state.currentResult.status,
          label: state.currentResult.is_synthetic ? 'Sample Business' : 'Verified Report',
          engineOutput: state.currentResult,
          checklist: state.currentResult.checklist,
          memo: state.memo,
          auditTrail: (state.ownerAnalytics && state.ownerAnalytics.journey_timeline)
            ? state.ownerAnalytics.journey_timeline.map((s) => ({ action: s.step, actor: 'EasyLoan AI', note: s.note, timestamp: new Date().toISOString() }))
            : [],
        });
      } else {
        window.print();
      }
    };

    // Server-side 1L cursor pagination & instant auto-filter handlers (no Apply button!)
    const bindPg = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
    bindPg('adminAppsPrev', () => { state.adminAppsCursor = state.adminAppsData.prev_cursor; loadAdminApplications(); });
    bindPg('adminAppsNext', () => { state.adminAppsCursor = state.adminAppsData.next_cursor; loadAdminApplications(); });

    const aaSearch = document.getElementById('adminAppsSearchInp');
    const aaStatus = document.getElementById('adminAppsStatusSel');
    const aaLang = document.getElementById('adminAppsLangSel');
    let _aaTimer = null;
    if (aaSearch) aaSearch.oninput = () => {
      clearTimeout(_aaTimer);
      _aaTimer = setTimeout(() => {
        state.adminAppsSearch = aaSearch.value || '';
        state.adminAppsCursor = null;
        if (state.adminAppsSearch.trim()) trackEvent('queue_filter_used', { filter_type: 'search' });
        loadAdminApplications();
      }, 260);
    };

    // Sleek Sliding Date-Range Filter Bars (Admin Apps, Manager Queue, Decisions Audit)
    const runDateScope = (scope) => {
      if (scope === 'adminApps') { state.adminAppsCursor = null; loadAdminApplications(); }
      else if (scope === 'mq') { state.mgrQueueCursor = null; loadManagerQueue(); }
      else if (scope === 'dec') { loadDecisions(); }
    };
    const setScopeDates = (scope, df, dt, preset) => {
      if (scope === 'adminApps') { state.adminAppsDateFrom = df; state.adminAppsDateTo = dt; state.adminAppsPreset = preset; }
      else if (scope === 'mq') { state.mgrQueueDateFrom = df; state.mgrQueueDateTo = dt; state.mgrQueuePreset = preset; }
      else if (scope === 'dec') { state.decDateFrom = df; state.decDateTo = dt; state.decPreset = preset; }
      // Update inputs, clear button & active pill class IN PLACE so thumb glides smoothly!
      const fEl = document.getElementById(`${scope}DateFrom`);
      const tEl = document.getElementById(`${scope}DateTo`);
      const cEl = document.getElementById(`${scope}DateClear`);
      if (fEl) fEl.value = df || '';
      if (tEl) tEl.value = dt || '';
      if (cEl) cEl.classList.toggle('hidden', !(df || dt));
      document.querySelectorAll(`[data-date-scope="${scope}"][data-date-preset]`).forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.datePreset === preset);
      });
      requestAnimationFrame(syncDatePresetThumbs);
    };
    document.querySelectorAll('[data-date-preset]').forEach((b) => {
      b.onclick = () => {
        const scope = b.dataset.dateScope;
        const preset = b.dataset.datePreset;
        const r = datePresetRange(preset);
        setScopeDates(scope, r.from, r.to, preset);
        trackEvent('queue_filter_used', { filter_type: 'date_preset' });
        runDateScope(scope);
      };
    });
    document.querySelectorAll('[data-date-clear]').forEach((b) => {
      b.onclick = () => {
        const scope = b.dataset.dateClear;
        setScopeDates(scope, '', '', 'all');
        runDateScope(scope);
      };
    });
    ['adminApps', 'mq', 'dec'].forEach((scope) => {
      const fEl = document.getElementById(`${scope}DateFrom`);
      const tEl = document.getElementById(`${scope}DateTo`);
      const onDateChange = () => {
        const df = fEl ? fEl.value : '';
        const dt = tEl ? tEl.value : '';
        setScopeDates(scope, df, dt, (df || dt) ? 'custom' : 'all');
        trackEvent('queue_filter_used', { filter_type: 'date_range' });
        runDateScope(scope);
      };
      if (fEl) fEl.onchange = onDateChange;
      if (tEl) tEl.onchange = onDateChange;
    });
    bindPg('adminOwnersPrev', () => { state.adminOwnersCursor = state.adminOwnersData.prev_cursor; loadAdminOwners(); });
    bindPg('adminOwnersNext', () => { state.adminOwnersCursor = state.adminOwnersData.next_cursor; loadAdminOwners(); });
    const aoSearch = document.getElementById('adminOwnersSearchInp');
    let _aoTimer = null;
    if (aoSearch) aoSearch.oninput = () => {
      clearTimeout(_aoTimer);
      _aoTimer = setTimeout(() => {
        state.adminOwnersSearch = aoSearch.value || '';
        state.adminOwnersCursor = null;
        loadAdminOwners();
      }, 220);
    };
    bindPg('adminMgrsPrev', () => { state.adminMgrsCursor = state.adminMgrsData.prev_cursor; loadAdminManagers(); });
    bindPg('adminMgrsNext', () => { state.adminMgrsCursor = state.adminMgrsData.next_cursor; loadAdminManagers(); });
    const amSearch = document.getElementById('adminMgrsSearchInp');
    let _amTimer = null;
    if (amSearch) amSearch.oninput = () => {
      clearTimeout(_amTimer);
      _amTimer = setTimeout(() => {
        state.adminMgrsSearch = amSearch.value || '';
        state.adminMgrsCursor = null;
        loadAdminManagers();
      }, 220);
    };

    ['menuSignOut', 'sideSignOut', 'settingsSignOut'].forEach((id) => {
      const b = document.getElementById(id);
      if (b) b.onclick = () => {
        if (window.ELTour) window.ELTour.close(false);
        saveSession(null, null);
        state.avatarMenuOpen = false;
        state.authNotice = '';
        navigate('landing', '', { instant: true });
        clearToasts();
      };
    });

    const launchTour = () => {
      state.avatarMenuOpen = false;
      state.notifOpen = false;
      syncTopbarDropdowns();
      if (window.ELTour) window.ELTour.start(state.route, state.user, { force: true });
    };
    const tourBtn = document.getElementById('tourReplayBtn');
    if (tourBtn) tourBtn.onclick = launchTour;
    const menuTour = document.getElementById('menuTakeTour');
    if (menuTour) menuTour.onclick = launchTour;
    document.querySelectorAll('[data-start-tour]').forEach((el) => { el.onclick = launchTour; });

    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.onsubmit = handleIdentifierLogin;
    const ownSignup = document.getElementById('ownerSignupForm');
    if (ownSignup) ownSignup.onsubmit = handleOwnerSignup;
    const mgrSignup = document.getElementById('mgrSignupForm');
    if (mgrSignup) mgrSignup.onsubmit = handleManagerSignup;
    const forgotForm = document.getElementById('forgotForm');
    if (forgotForm) forgotForm.onsubmit = handleForgot;
    const gBtn = document.getElementById('googleLoginBtn');
    if (gBtn) gBtn.onclick = handleGoogleSignIn;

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
    const heroUp = document.getElementById('heroUploadCta');
    if (heroUp) heroUp.onclick = () => { const fi2 = document.getElementById('ownerFileInput'); if (fi2) fi2.click(); };

    // Phase 7 deterministic What-If Slider (live EMI + gauge update, zero guesswork)
    const wiSlider = document.getElementById('whatIfAmtSlider');
    const updateWhatIfUI = (amt, ten) => {
      if (!window.ELPhase7 || !state.ownerAnalytics) return;
      state.whatIfAmt = amt;
      state.whatIfTenure = ten;
      trackEvent('whatif_slider_used', { tenure_months: Number(ten) });
      const surplus = Number((state.ownerAnalytics.emi_gauge || {}).verified_monthly_surplus || 100000);
      const emi = window.ELPhase7.calcEMI(amt, ten, 14.0);
      const totalInt = Math.max(0, emi * ten - amt);
      const aEl = document.getElementById('whatIfAmtVal');
      const tEl = document.getElementById('whatIfTenVal');
      const eEl = document.getElementById('whatIfEmiVal');
      const iEl = document.getElementById('whatIfIntVal');
      const gWrap = document.getElementById('emiGaugeWrap');
      const pulseVal = (el, txt) => {
        if (!el || el.textContent === txt) return;
        el.textContent = txt;
        el.classList.remove('wi-val-fade');
        requestAnimationFrame(() => el.classList.add('wi-val-fade'));
      };
      pulseVal(aEl, window.ELPhase7.fmtINR(amt));
      pulseVal(tEl, `${ten} months`);
      pulseVal(eEl, window.ELPhase7.fmtINR(emi));
      pulseVal(iEl, window.ELPhase7.fmtINR(totalInt));
      // Update SVG arc IN PLACE so stroke-dasharray sweeps smoothly instead of destroying the SVG!
      const arc = document.getElementById('emiGaugeArc');
      if (arc) {
        const safeCap = surplus * 0.5;
        const ratio = Math.min(100, Math.round((emi / Math.max(1, surplus)) * 100));
        const isSafe = emi <= safeCap;
        const stroke = isSafe ? '#00A76F' : (ratio <= 70 ? '#FFAB00' : '#C7302B');
        const arcLen = Math.PI * 66;
        arc.setAttribute('stroke', stroke);
        arc.setAttribute('stroke-dasharray', `${((ratio / 100) * arcLen).toFixed(1)} ${arcLen.toFixed(1)}`);
        const pctEl = document.getElementById('emiGaugePct');
        if (pctEl) pctEl.textContent = `${ratio}%`;
        const chipEl = document.getElementById('emiGaugeChip');
        if (chipEl) {
          chipEl.className = `chip ${isSafe ? 'chip-green' : (ratio <= 70 ? 'chip-amber' : 'chip-red')}`;
          chipEl.textContent = isSafe ? 'Safe Zone (≤50% surplus)' : (ratio <= 70 ? 'Moderate Load' : 'High EMI Burden');
        }
        const subEl = document.getElementById('emiGaugeSub');
        if (subEl) subEl.innerHTML = `Est. EMI <strong style="color:${isSafe ? '#007867' : (ratio <= 70 ? '#B76E00' : '#C7302B')};">${esc(window.ELPhase7.fmtINR(emi))}</strong> vs Surplus <strong>${esc(window.ELPhase7.fmtINR(surplus))}</strong> · Safe cap <strong>${esc(window.ELPhase7.fmtINR(safeCap))}</strong>`;
      } else if (gWrap) {
        gWrap.innerHTML = window.ELPhase7.emiGaugeHTML(emi, surplus);
      }
    };
    if (wiSlider) {
      wiSlider.oninput = () => updateWhatIfUI(Number(wiSlider.value), state.whatIfTenure || 36);
    }
    document.querySelectorAll('[data-wi-tenure]').forEach((b) => {
      b.onclick = () => {
        const ten = Number(b.dataset.wiTenure);
        const grp = b.closest('.segmented');
        if (grp) {
          grp.querySelectorAll('[data-wi-tenure]').forEach((x) => x.classList.toggle('active', x === b));
          syncSegmentedThumb(grp, true);
        }
        const curAmt = Number((wiSlider && wiSlider.value) || state.whatIfAmt || 500000);
        updateWhatIfUI(curAmt, ten);
      };
    });

    // Phase 7 Manager Analytics period toggle + instant auto-filtered 1L queue handlers (no Filter button!)
    document.querySelectorAll('[data-mgr-period]').forEach((b) => {
      b.onclick = () => {
        const period = b.dataset.mgrPeriod;
        if (state.mgrPeriod === period) return;
        state.mgrPeriod = period;
        trackEvent('queue_filter_used', { filter_type: 'period' });
        const grp = b.closest('.segmented');
        if (grp) {
          grp.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
          syncSegmentedThumb(grp, true);
        }
        switchManagerPeriod(period);
      };
    });
    const mqSearch = document.getElementById('mqSearchInp');
    const mqStatus = document.getElementById('mqStatusSel');
    const mqLang = document.getElementById('mqLangSel');
    const mqBand = document.getElementById('mqBandSel');
    const mqMis = document.getElementById('mqMismatchChk');
    let _mqTimer = null;
    if (mqSearch) mqSearch.oninput = () => {
      clearTimeout(_mqTimer);
      _mqTimer = setTimeout(() => {
        state.mgrQueueSearch = mqSearch.value || '';
        state.mgrQueueCursor = null;
        if (state.mgrQueueSearch.trim()) trackEvent('queue_filter_used', { filter_type: 'search' });
        loadManagerQueue();
      }, 260);
    };
    const mqPrev = document.getElementById('mqPrevBtn');
    if (mqPrev) mqPrev.onclick = () => { state.mgrQueueCursor = state.mgrQueueData.prev_cursor; loadManagerQueue(); };
    const mqNext = document.getElementById('mqNextBtn');
    if (mqNext) mqNext.onclick = () => { state.mgrQueueCursor = state.mgrQueueData.next_cursor; loadManagerQueue(); };
    const regBtn = document.getElementById('regenMemoBtn');
    if (regBtn) regBtn.onclick = () => { if (state.currentResult) loadMemo(state.currentResult); };
    const refOwner = document.getElementById('refreshOwnerAppsBtn');
    if (refOwner) refOwner.onclick = loadOwnerApps;
    const refMgr = document.getElementById('refreshMgrBtn');
    if (refMgr) refMgr.onclick = loadManagerData;
    const refDec = document.getElementById('refreshDecBtn');
    if (refDec) refDec.onclick = loadDecisions;
    const csvBtn = document.getElementById('adminExportCsvBtn');
    if (csvBtn) csvBtn.onclick = downloadAdminCsv;
    document.querySelectorAll('[data-export-csv]').forEach((b) => { b.onclick = downloadAdminCsv; });
  }

  const _GA_ALLOWED_EVENTS = new Set([
    'demo_login_click',
    'check_eligibility_click',
    'sample_pack_download',
    'sample_pack_test',
    'document_upload_started',
    'document_upload_completed',
    'score_viewed',
    'memo_language_switch',
    'whatif_slider_used',
    'queue_filter_used',
    'inspect_opened',
    'decision_clicked',
    'language_picker_change',
    'faq_opened',
    'outbound_link_click',
  ]);
  const _GA_ROLES = new Set(['applicant', 'manager', 'admin']);
  const _GA_LANGS = new Set(['en', 'hi', 'te', 'ta', 'kn', 'ml', 'mr', 'bn', 'gu', 'pa', 'or', 'as', 'ur']);
  const _GA_BANDS = new Set(['0-39', '40-54', '55-74', '75-100']);
  const _GA_STATUSES = new Set(['approved', 'conditional', 'held', 'rejected']);
  const _GA_FILTERS = new Set(['status', 'language', 'score_band', 'mismatch_only', 'date_preset', 'date_range', 'search', 'period']);
  const _GA_PACKS = new Set(['sri-lakshmi-kirana', 'ananya-textiles', 'city-mobile-accessories', 'ravi-traders', 'quickdeals-wholesale', 'kaveri-agro']);
  const _GA_DOC_TYPES = new Set(['pdf', 'csv', 'json', 'txt', 'spreadsheet', 'image', 'multi', 'document']);
  const _GA_DECISIONS = new Set(['approve', 'hold', 'reject']);
  const _GA_DATASET_LABELS = new Set(['demo', 'synthetic']);
  const _GA_LINK_TYPES = new Set(['video', 'prd', 'github', 'kaggle']);
  const _gaEventLastTs = {};

  function gaRole(r) {
    const s = String(r || '').toLowerCase();
    if (s === 'business_owner' || s === 'owner' || s === 'applicant') return 'applicant';
    if (s === 'bank_manager' || s === 'manager') return 'manager';
    if (s === 'super_admin' || s === 'admin') return 'admin';
    return null;
  }

  function gaScoreBand(score) {
    const n = Number(score);
    if (!Number.isFinite(n)) return null;
    if (n >= 75) return '75-100';
    if (n >= 55) return '55-74';
    if (n >= 40) return '40-54';
    return '0-39';
  }

  function gaStatus(st, held) {
    const s = String(st || '').toUpperCase();
    if (held || s === 'HOLD') return 'held';
    if (s === 'APPROVED') return 'approved';
    if (s === 'REJECTED' || s === 'DECLINED') return 'rejected';
    return 'conditional';
  }

  function gaPackSlug(raw) {
    const s = String(raw || '').toLowerCase();
    for (const slug of _GA_PACKS) {
      if (s.includes(slug) || s.includes(slug.replace(/-/g, '_'))) return slug;
    }
    return null;
  }

  function gaDocType(files) {
    const list = Array.isArray(files) ? files : (files ? Array.from(files) : []);
    if (!list.length) return 'document';
    if (list.length > 1) return 'multi';
    const fn = String((list[0] && list[0].name) || '').toLowerCase();
    const ext = fn.includes('.') ? fn.split('.').pop() : '';
    if (ext === 'pdf') return 'pdf';
    if (ext === 'csv') return 'csv';
    if (ext === 'json') return 'json';
    if (ext === 'txt') return 'txt';
    if (ext === 'xlsx' || ext === 'xls') return 'spreadsheet';
    if (ext === 'png' || ext === 'jpg' || ext === 'jpeg') return 'image';
    return 'document';
  }

  function _sanitizeGaParams(params) {
    const src = (params && typeof params === 'object') ? params : {};
    const out = {};
    if (src.role && _GA_ROLES.has(String(src.role))) out.role = String(src.role);
    if (src.route && _GA_ALLOWED_ROUTES.has(String(src.route))) out.route = String(src.route);
    if (src.subtab && /^[a-z0-9-]{1,32}$/.test(String(src.subtab).toLowerCase())) out.subtab = String(src.subtab).toLowerCase();
    if (src.language && _GA_LANGS.has(String(src.language).toLowerCase())) out.language = String(src.language).toLowerCase();
    if (src.score_band && _GA_BANDS.has(String(src.score_band))) out.score_band = String(src.score_band);
    if (src.status && _GA_STATUSES.has(String(src.status).toLowerCase())) out.status = String(src.status).toLowerCase();
    if (src.filter_type && _GA_FILTERS.has(String(src.filter_type))) out.filter_type = String(src.filter_type);
    if (src.pack_slug && _GA_PACKS.has(String(src.pack_slug))) out.pack_slug = String(src.pack_slug);
    if (src.doc_type && _GA_DOC_TYPES.has(String(src.doc_type))) out.doc_type = String(src.doc_type);
    if (src.tenure_months != null) {
      const tm = Number(src.tenure_months);
      if (tm === 18 || tm === 24 || tm === 36) out.tenure_months = tm;
    }
    if (src.decision && _GA_DECISIONS.has(String(src.decision).toLowerCase())) out.decision = String(src.decision).toLowerCase();
    if (src.dataset_label && _GA_DATASET_LABELS.has(String(src.dataset_label).toLowerCase())) out.dataset_label = String(src.dataset_label).toLowerCase();
    if (src.faq_index != null) {
      const fi = Number(src.faq_index);
      if (Number.isInteger(fi) && fi >= 0 && fi <= 20) out.faq_index = fi;
    }
    if (src.link_type && _GA_LINK_TYPES.has(String(src.link_type))) out.link_type = String(src.link_type);
    return out;
  }

  function trackEvent(name, params = {}) {
    if (!_GA_ALLOWED_EVENTS.has(name)) return false;
    const clean = _sanitizeGaParams(params);
    const dedupeKey = `${name}::${JSON.stringify(clean)}`;
    const now = Date.now();
    if (_gaEventLastTs[dedupeKey] && (now - _gaEventLastTs[dedupeKey]) < 1000) return false;
    _gaEventLastTs[dedupeKey] = now;
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, clean);
    }
    return true;
  }
  window.ELTrackEvent = trackEvent;

  // ==================== ACTIONS ====================
  const _GA_ALLOWED_ROUTES = new Set(['landing', 'login', 'owner', 'manager', 'admin', 'info', '404']);
  let _lastGaPath = null;

  function trackPageView(route, sub, opts = {}) {
    const safeRoute = _GA_ALLOWED_ROUTES.has(route) ? route : '404';
    const rawSub = String(sub || '').trim().toLowerCase();
    const safeSub = (safeRoute !== 'landing' && safeRoute !== 'login' && safeRoute !== '404' && /^[a-z0-9-]{1,32}$/.test(rawSub))
      ? rawSub
      : '';
    const cleanHash = safeSub ? `#${safeRoute}/${safeSub}` : `#${safeRoute}`;
    const cleanPath = `/${cleanHash}`;
    if (opts.initial) {
      _lastGaPath = cleanPath;
      return;
    }
    if (cleanPath === _lastGaPath) return;
    _lastGaPath = cleanPath;
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_path: cleanPath,
        page_title: `EasyLoan AI — ${safeRoute}${safeSub ? ' / ' + safeSub : ''}`,
        page_location: `${window.location.origin}${cleanPath}`,
      });
    }
  }

  function swapInfoPageInPlace(page, pushHistory = true) {
    if (!window.ELPhase8 || !window.ELPhase8.renderInfoHeader || !window.ELPhase8.renderInfoGrid) return false;
    const hPane = document.getElementById('infoHeaderPane');
    const gPane = document.getElementById('infoGridPane');
    if (!hPane || !gPane) return false;
    if (state.subTab === page) return true;
    state.subTab = page;
    hPane.classList.remove('info-pane-fade');
    gPane.classList.remove('info-pane-fade');
    hPane.innerHTML = window.ELPhase8.renderInfoHeader(page);
    gPane.innerHTML = window.ELPhase8.renderInfoGrid(page);
    requestAnimationFrame(() => {
      hPane.classList.add('info-pane-fade');
      gPane.classList.add('info-pane-fade');
    });
    document.querySelectorAll('.info-pill[data-info]').forEach((btn) => {
      const isAct = btn.dataset.info === page;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
    syncInfoPillThumbs(true);
    if (pushHistory && window.history && window.location.hash !== `#${page}`) {
      if (window.history.pushState) window.history.pushState(null, '', `#${page}`);
      else if (window.history.replaceState) window.history.replaceState(null, '', `#${page}`);
    }
    trackPageView('info', page);
    return true;
  }

  function scrollToLandingSection(anchor) {
    const el = document.getElementById(anchor);
    if (!el) return;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 76);
    window.scrollTo({ top, behavior: 'smooth' });
  }

  function runWithViewTransition(fn) {
    const reduced = window.ELPhase6 && window.ELPhase6.prefersReducedMotion();
    if (!reduced && document.startViewTransition) {
      document.startViewTransition(() => fn());
    } else {
      fn();
    }
  }

  function enforceRouteAccess(route, sub) {
    if (route === 'owner' || route === 'manager' || route === 'admin') {
      if (!state.token || !state.user) return { route: 'login', sub: '' };
      const allowed = routeForRole(state.user.role);
      if (route !== allowed && state.user.role !== 'super_admin') {
        return { route: allowed, sub: allowed === 'owner' ? 'overview' : 'analytics' };
      }
      if (route !== allowed && state.user.role === 'super_admin') {
        // Keep Admin strictly on Admin URLs unless they intentionally switch via seeded login
        return { route: 'admin', sub: 'analytics' };
      }
    }
    return { route, sub };
  }

  async function navigate(route, sub, opts = {}) {
    const guarded = enforceRouteAccess(route, sub);
    route = guarded.route;
    sub = guarded.sub;
    const pushHistory = opts.pushHistory !== false;
    const anchor = opts.anchor || '';
    const prevRoute = state.route;
    const isMajorRoute = prevRoute !== route;
    clearToasts();
    if (isMajorRoute && !opts.fromTour && window.ELTour && window.ELTour.isOpen()) {
      window.ELTour.close(false, false);
    }
    if (isMajorRoute) {
      state.authNotice = '';
      state.authError = '';
      state.langMenuOpen = false;
      state.mobileMenuOpen = false;
    }
    if (!anchor && (isMajorRoute || true)) window.scrollTo(0, 0);
    const useInstant = !!opts.instant || !pushHistory
      || ((prevRoute === 'landing' || prevRoute === 'info') && (route === 'landing' || route === 'info'));
    const applyRoute = () => {
      state.route = route;
      state.avatarMenuOpen = false;
      state.notifOpen = false;
      state.drawerApp = null;
      if (sub) state.subTab = sub;
      else if (route === 'owner') state.subTab = 'overview';
      else if (route === 'manager') state.subTab = 'analytics';
      else if (route === 'admin') state.subTab = 'analytics';
      else if (route === 'info') state.subTab = 'terms';
      const targetHash = (route === 'landing') ? (anchor ? `#${anchor}` : '#landing')
        : (route === 'info') ? `#${state.subTab || 'terms'}`
        : (route === 'login') ? '#login'
        : `#${route}/${state.subTab}`;
      if (window.history && window.location.hash !== targetHash) {
        if (pushHistory && window.history.pushState) {
          window.history.pushState(null, '', targetHash);
        } else if (window.history.replaceState) {
          window.history.replaceState(null, '', targetHash);
        }
      }
      trackPageView(state.route, state.subTab);
      render();
      if (route === 'landing' && anchor) {
        requestAnimationFrame(() => scrollToLandingSection(anchor));
      }
    };
    if (useInstant) applyRoute();
    else runWithViewTransition(applyRoute);
    if (route === 'owner') {
      if (isDemoUser(state.user)) {
        if (!state.currentResult && state.demos.length) {
          const targetDemoId = (state.activeDemoId && state.demos.some((d) => d.id === state.activeDemoId))
            ? state.activeDemoId
            : state.demos[0].id;
          await selectDemo(targetDemoId);
          prefetchRemainingDemos();
        }
      } else {
        await loadOwnerApps();
        if (!state.currentResult && state.ownerApps.length && state.ownerApps[0].engine_output) {
          state.currentResult = state.ownerApps[0].engine_output;
          renderMountedOrFull({ silent: true });
        }
      }
      if (state.subTab === 'application' && isDemoUser(state.user)) await loadOwnerApps();
    } else if (route === 'manager') {
      await loadManagerData();
    } else if (route === 'admin') {
      await loadAdminData();
    }
    if (!opts.fromTour && (route === 'owner' || route === 'manager' || route === 'admin') && window.ELTour && state.user) {
      window.ELTour.maybeStartFirstLogin(route, state.user);
    }
  }

  async function switchSubTab(tab, opts = {}) {
    if (!opts.forceRefresh && state.subTab === tab) return;
    const now = Date.now();
    if (!opts.bypassDebounce && (now - state.lastNavTs) < 150) return;
    state.lastNavTs = now;
    clearToasts();
    state.subTab = tab;
    state.avatarMenuOpen = false;
    state.notifOpen = false;
    state.mobileMenuOpen = false;
    const _sbClose = document.querySelector('.sidebar');
    const _bdClose = document.getElementById('mobileSideBackdrop');
    if (_sbClose) _sbClose.classList.remove('mobile-open');
    if (_bdClose) _bdClose.classList.remove('open');
    const nextHash = `#${state.route}/${tab}`;
    if (window.history && window.location.hash !== nextHash && (state.route === 'owner' || state.route === 'manager' || state.route === 'admin')) {
      if (window.history.pushState) window.history.pushState(null, '', nextHash);
      else if (window.history.replaceState) window.history.replaceState(null, '', nextHash);
    }
    trackPageView(state.route, tab);
    const html = state.route === 'owner' ? renderOwnerBody()
      : (state.route === 'manager' ? renderManagerBody()
      : (state.route === 'admin' ? renderAdminBody() : null));
    window.scrollTo(0, 0);
    if (html && swapShellContentOnly(html)) {
      // Mounted shell kept stationary — zero layout jump!
    } else {
      render();
    }
    if (state.route === 'owner' && tab === 'application' && !state.ownerAppsLoaded) await loadOwnerApps();
    if (state.route === 'manager') {
      if (tab === 'decisions' && !state.decisions.length) await loadDecisions();
      else if (tab === 'queue' && !state.mgrQueueData) await loadManagerQueue();
      else if ((tab === 'analytics' || tab === 'portfolio') && !state.mgrAnalyticsV7) await loadManagerData();
    }
    if (state.route === 'admin') {
      if (tab === 'decisions' && !state.decisions.length) await loadDecisions();
      else if (tab === 'applications' && !state.adminAppsData) await loadAdminApplications();
      else if (tab === 'owners' && !state.adminOwnersData) await loadAdminOwners();
      else if (tab === 'managers' && !state.adminMgrsData) await loadAdminManagers();
      else if (tab === 'analytics' && !state.adminOverview) await loadAdminData();
    }
  }

  function routeForRole(role) {
    if (role === 'super_admin') return 'admin';
    if (role === 'bank_manager') return 'manager';
    return 'owner';
  }

  async function demoSignIn(role) {
    abortInFlightSwitch();
    clearToasts();
    const mappedRole = gaRole(role);
    if (mappedRole) trackEvent('demo_login_click', { role: mappedRole });
    const r = await fetch('/api/auth/demo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role }) });
    const data = await r.json();
    saveSession(data.token, data.user);
    const friendly = role === 'super_admin' ? 'Admin' : (role === 'bank_manager' ? 'Bank Manager' : 'Business Applicant');
    toast(`Signed in as ${friendly}`);
    await navigate(routeForRole(data.user.role));
  }

  async function loginSeeded(email) {
    abortInFlightSwitch();
    clearToasts();
    if (String(email || '').toLowerCase().endsWith('@demo.easyloan.ai')) {
      const rHint = email.startsWith('admin') ? 'admin' : (email.startsWith('manager') ? 'manager' : 'applicant');
      trackEvent('demo_login_click', { role: rHint });
    }
    const r = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier: email, password: 'demo1234' }) });
    const data = await r.json();
    if (!r.ok) { toast(data.detail || 'Seeded login failed', true); return; }
    saveSession(data.token, data.user);
    toast(`Verified login: ${data.user.display_name} (${friendlyRole(data.user.role)})`);
    await navigate(routeForRole(data.user.role));
  }

  async function handleIdentifierLogin(ev) {
    ev.preventDefault();
    state.authError = '';
    const identifier = document.getElementById('loginIdent').value.trim();
    const password = document.getElementById('loginPass').value;
    if (!identifier) { state.authError = t('err_email'); render(); return; }
    if (password.length < 6) { state.authError = t('err_password'); render(); return; }
    const r = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier, password }) });
    const data = await r.json();
    if (!r.ok) { state.authError = data.detail || 'Sign in failed'; render(); return; }
    saveSession(data.token, data.user);
    let savedLang = null;
    try { savedLang = localStorage.getItem('easyloan_lang'); } catch (_) {}
    if (!savedLang && data.user.preferred_language && data.user.preferred_language !== 'en') {
      state.lang = data.user.preferred_language;
      try { localStorage.setItem('easyloan_lang', state.lang); } catch (_) {}
    }
    toast(`Welcome back, ${data.user.display_name}`);
    await navigate(routeForRole(data.user.role));
  }

  async function handleOwnerSignup(ev) {
    ev.preventDefault();
    state.authError = '';
    const consent = document.getElementById('ownConsent').checked;
    if (!consent) { state.authError = t('err_consent'); render(); return; }
    const payload = {
      full_name: document.getElementById('ownName').value.trim(),
      mobile: document.getElementById('ownMobile').value.trim(),
      email: document.getElementById('ownEmail').value.trim(),
      password: document.getElementById('ownPass').value,
      business_name: document.getElementById('ownBiz').value.trim(),
      business_type: document.getElementById('ownType').value,
      gstin: document.getElementById('ownGstin').value.trim(),
      udyam: document.getElementById('ownUdyam').value.trim(),
      city: document.getElementById('ownCity').value.trim(),
      state: document.getElementById('ownState').value.trim(),
      preferred_language: document.getElementById('ownLang').value,
      consent: true,
    };
    const r = await fetch('/api/auth/signup/owner', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await r.json();
    if (!r.ok) { state.authError = data.detail || 'Registration failed'; render(); return; }
    saveSession(data.token, data.user);
    state.lang = data.user.preferred_language || state.lang;
    toast(`Account created for ${data.user.business_name}`);
    await navigate('owner', 'overview');
  }

  async function handleManagerSignup(ev) {
    ev.preventDefault();
    state.authError = '';
    const payload = {
      full_name: document.getElementById('mgrName').value.trim(),
      mobile: document.getElementById('mgrMobile').value.trim(),
      email: document.getElementById('mgrEmail').value.trim(),
      password: document.getElementById('mgrPass').value,
      bank_name: document.getElementById('mgrBank').value.trim(),
      branch: document.getElementById('mgrBranch').value.trim(),
      city: document.getElementById('mgrCity').value.trim(),
      employee_id: document.getElementById('mgrEmpId').value.trim(),
      manager_role: document.getElementById('mgrRole').value,
      invite_code: ((document.getElementById('mgrInviteCode') || {}).value || '').trim(),
    };
    const r = await fetch('/api/auth/signup/manager', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await r.json();
    if (!r.ok) { state.authError = data.detail || 'Registration failed'; render(); return; }
    saveSession(data.token, data.user);
    if (data.user.verification_status === 'PENDING_VERIFICATION') {
      toast(`Access requested (${data.user.bank_name}) — pending branch verification`);
    } else {
      toast(`Manager account verified (${data.user.bank_name})`);
    }
    await navigate('manager', 'analytics');
  }

  async function loadScriptOnce(src) {
    if (document.querySelector(`script[src="${src}"]`)) return;
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function handleGoogleSignIn() {
    state.authError = '';
    state.authNotice = '';
    const cfg = state.authConfig || {};
    if (!cfg.firebase_configured || !cfg.firebase) {
      state.authNotice = t('google_auth_unavailable');
      render();
      return;
    }
    let authSucceeded = false;
    try {
      state.authNotice = t('google_signing_in');
      render();
      await loadScriptOnce('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
      await loadScriptOnce('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js');
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(cfg.firebase);
      }
      const provider = new window.firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await window.firebase.auth().signInWithPopup(provider);
      const idToken = await cred.user.getIdToken();
      const preferredRole = state.loginRole === 'super_admin' ? null : state.loginRole;
      const r = await fetch('/api/auth/firebase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_token: idToken,
          role: preferredRole,
          display_name: cred.user.displayName || '',
          photo_url: cred.user.photoURL || '',
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.detail || 'exchange_failed');
      saveSession(data.token, data.user);
      state.authNotice = '';
      if (data.user.needs_role) {
        const chosen = preferredRole || 'business_owner';
        const rr = await fetch('/api/auth/role', {
          method: 'POST',
          headers: authHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ role: chosen }),
        });
        if (rr.ok) {
          const rd = await rr.json();
          saveSession(rd.token, rd.user);
        }
      }
      authSucceeded = true;
    } catch (err) {
      const code = String((err && err.code) || '');
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        state.authNotice = '';
      } else {
        state.authNotice = t('google_auth_failed');
      }
      render();
      return;
    }
    if (authSucceeded && state.user) {
      toast(`Welcome, ${state.user.display_name}`);
      await navigate(routeForRole(state.user.role));
    }
  }

  async function handleForgot(ev) {
    ev.preventDefault();
    const identifier = document.getElementById('forgotIdent').value.trim();
    const r = await fetch('/api/auth/forgot-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier }) });
    const d = await r.json();
    toast(d.message || 'Reset instructions queued');
    state.authMode = 'signin';
    render();
  }

  async function prefetchAllDemos() {
    if (state.prefetchedDemos || !state.demos.length) return;
    state.prefetchedDemos = true;
    await Promise.all(state.demos.map(async (d) => {
      try {
        const [sR, aR] = await Promise.all([
          fetch('/api/score', { method: 'POST', headers: authHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify({ demo_id: d.id }) }),
          fetch(`/api/owner/analytics?demo_id=${encodeURIComponent(d.id)}`, { headers: authHeaders() }),
        ]);
        if (sR.ok) state.ownerScoreCache[d.id] = await sR.json();
        if (aR.ok) state.ownerAnalyticsCache[d.id] = await aR.json();
      } catch (_) {}
    }));
  }

  function abortInFlightSwitch() {
    if (state.switchAbort) {
      try { state.switchAbort.abort(); } catch (_) {}
    }
    if (state.memoAbort) {
      try { state.memoAbort.abort(); } catch (_) {}
    }
    state.switchAbort = new AbortController();
    state.memoAbort = new AbortController();
    state.memoInFlightKey = null;
    return { seq: ++state.switchSeq, signal: state.switchAbort.signal, memoSignal: state.memoAbort.signal };
  }

  function updateOwnerShellIdentity() {
    if (state.route !== 'owner') return;
    const ident = resolveActiveApplicantIdentity();
    const prof = document.querySelector('.sidebar-profile');
    if (prof && window.ELAvatar) {
      prof.innerHTML = `${sidebarRoleBadgeHTML('owner')}${ELAvatar(ident.id, 38, ident.owner_name, 'applicant', ident.photo_url || '')}<div style="min-width:0;flex:1;"><strong class="side-user-name" title="${esc(ident.owner_name)}">${esc(ident.owner_name)}</strong><span>${esc(ident.business_name)}</span></div>`;
    }
    const avBtn = document.getElementById('avatarMenuBtn');
    if (avBtn && window.ELAvatar) {
      avBtn.innerHTML = ELAvatar(ident.id, 36, ident.owner_name, 'applicant', ident.photo_url || '');
    }
  }

  function renderMountedOrFull(opts = {}) {
    if (opts.silent && state.route === 'owner' && state.subTab === 'overview' && patchOwnerOverviewInPlace()) {
      return;
    }
    if (state.route === 'owner' && document.getElementById('shellMain')) {
      updateOwnerShellIdentity();
      if (swapShellContentOnly(renderOwnerBody(), opts)) return;
    }
    if (state.route === 'manager' && document.getElementById('shellMain')) {
      if (swapShellContentOnly(renderManagerBody(), opts)) return;
    }
    if (state.route === 'admin' && document.getElementById('shellMain')) {
      if (swapShellContentOnly(renderAdminBody(), opts)) return;
    }
    render();
  }

  function commitBusinessState({ seq, demoId, result, analytics, businessData, memo, extractStage, selectedFiles, silent = false }) {
    if (seq !== state.switchSeq) return false;
    state.activeDemoId = demoId;
    if (demoId && state.user && isDemoUser(state.user)) {
      try { localStorage.setItem(ACTIVE_DEMO_KEY, demoId); } catch (_) {}
    }
    state.activeBusinessData = businessData !== undefined ? businessData : null;
    if (selectedFiles !== undefined) state.selectedFiles = selectedFiles;
    if (result !== undefined) {
      state.currentResult = result;
      if (result) {
        const sb = gaScoreBand(result.total_score);
        trackEvent('score_viewed', {
          ...(sb ? { score_band: sb } : {}),
          status: gaStatus(result.status, result.held),
        });
      }
    }
    if (analytics !== undefined) {
      state.ownerAnalytics = analytics;
      if (analytics && analytics.emi_gauge) {
        state.whatIfAmt = analytics.emi_gauge.default_amount;
        state.whatIfTenure = analytics.emi_gauge.default_tenure || 36;
      }
    }
    if (memo !== undefined) state.memo = memo;
    if (extractStage !== undefined) state.extractStage = extractStage;
    renderMountedOrFull({ silent });
    return true;
  }

  function prefetchRemainingDemos() {
    if (state.prefetchedDemos || !state.demos.length) return;
    state.prefetchedDemos = true;
    const work = async () => {
      for (const d of state.demos) {
        const id = d.id;
        if (state.ownerScoreCache[id] && state.ownerAnalyticsCache[id]) continue;
        try {
          const [sr, ar] = await Promise.all([
            state.ownerScoreCache[id] ? Promise.resolve(null) : fetch('/api/score', { method: 'POST', headers: authHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify({ demo_id: id }) }),
            state.ownerAnalyticsCache[id] ? Promise.resolve(null) : fetch(`/api/owner/analytics?demo_id=${encodeURIComponent(id)}`, { headers: authHeaders() }),
          ]);
          if (sr && sr.ok) state.ownerScoreCache[id] = await sr.json();
          if (ar && ar.ok) state.ownerAnalyticsCache[id] = await ar.json();
        } catch (_) {}
      }
    };
    if (window.requestIdleCallback) window.requestIdleCallback(() => work(), { timeout: 2000 });
    else setTimeout(work, 600);
  }

  async function selectDemo(id) {
    // Clicking the already-active business with cached data = ZERO redundant hits & renders!
    const memoKey = `${id}::${state.lang}`;
    const cachedScore = state.ownerScoreCache[id] || null;
    const cachedAnalytics = state.ownerAnalyticsCache[id] || null;
    const cachedMemo = state.ownerMemoCache[memoKey] || null;
    if (state.activeDemoId === id && state.currentResult && cachedScore && cachedAnalytics && (cachedMemo || state.memoInFlightKey === memoKey)) {
      return;
    }

    const { seq, signal } = abortInFlightSwitch();
    clearToasts();

    // Update active highlight ONLY (keep current content mounted at full height — zero jerk/collapse!)
    document.querySelectorAll('.demo-card[data-select-demo]').forEach((card) => {
      const isTarget = card.dataset.selectDemo === id;
      card.classList.toggle('active', isTarget);
      card.classList.toggle('is-busy', isTarget && !(cachedScore && cachedAnalytics));
    });

    // Cache-first: if both score & analytics are cached, commit ONCE silently with zero network wait!
    if (cachedScore && cachedAnalytics) {
      commitBusinessState({
        seq,
        demoId: id,
        result: cachedScore,
        analytics: cachedAnalytics,
        businessData: null,
        memo: cachedMemo,
        extractStage: 0,
        selectedFiles: [],
        silent: true,
      });
      if (!cachedMemo) {
        await loadMemo(cachedScore, seq, id);
      }
      return;
    }

    try {
      const [r, oaR] = await Promise.all([
        cachedScore ? Promise.resolve(null) : fetch('/api/score', { method: 'POST', signal, headers: authHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify({ demo_id: id }) }),
        cachedAnalytics ? Promise.resolve(null) : fetch(`/api/owner/analytics?demo_id=${encodeURIComponent(id)}`, { signal, headers: authHeaders() }),
      ]);
      if (seq !== state.switchSeq) return;
      const freshScore = cachedScore || (r && r.ok ? await r.json() : null);
      const freshAnalytics = cachedAnalytics || (oaR && oaR.ok ? await oaR.json() : null);
      if (seq !== state.switchSeq || !freshScore) return;

      state.ownerScoreCache[id] = freshScore;
      if (freshAnalytics) state.ownerAnalyticsCache[id] = freshAnalytics;

      // Single silent commit — zero height collapse, zero flash, zero double render!
      commitBusinessState({
        seq,
        demoId: id,
        result: freshScore,
        analytics: freshAnalytics,
        businessData: null,
        memo: cachedMemo,
        extractStage: 0,
        selectedFiles: [],
        silent: true,
      });
      if (!cachedMemo) {
        await loadMemo(freshScore, seq, id);
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      document.querySelectorAll('.demo-card.is-busy').forEach((card) => card.classList.remove('is-busy'));
    }
  }

  function instantLocalOwnerSummary(result, lang) {
    if (!result) return '';
    const name = result.business_name || 'Business';
    const score = result.total_score;
    const rec = result.loan_recommendation;
    const gap = Math.round(Number(result.gst_bank_mismatch_pct || 0));
    const stLbl = friendlyStatus(result.status);
    if (result.held) {
      const h = {
        en: `Hello ${name},\n\nYour EasyLoan AI score is ${score}/100, and your application is on HOLD for verification. GST sales and bank deposits differ by ${gap}% (above the 25% threshold). This is only a verification flag, NOT proof of fraud.\n\nNo loan offer or EMI simulation is issued while held so eligibility stays fair and accurate.\n\nNext step: share missing invoices or alternate bank statements so a branch manager can complete the review.`,
        hi: `नमस्ते ${name},\n\nआपका EasyLoan AI स्कोर ${score}/100 है और आपका आवेदन सत्यापन हेतु HOLD (रोका गया) है। GST बिक्री और बैंक जमा में ${gap}% अंतर है (25% सीमा से अधिक)। यह केवल सत्यापन संकेत है, धोखाधड़ी का प्रमाण नहीं है।\n\nHOLD के दौरान कोई ऋण राशि या EMI प्रस्ताव जारी नहीं किया जाता।\n\nअगला कदम: कृपया छूटे हुए बिल या अन्य बैंक स्टेटमेंट साझा करें ताकि बैंक मैनेजर अंतिम समीक्षा कर सकें।`,
        te: `నమస్కారం ${name},\n\nమీ EasyLoan AI స్కోర్ ${score}/100 మరియు మీ దరఖాస్తు పరిశీలన కోసం HOLD (నిలిపివేత) లో ఉంది. GST అమ్మకాలు మరియు బ్యాంక్ డిపాజిట్ల మధ్య ${gap}% తేడా ఉంది (25% పరిమితి కంటే ఎక్కువ). ఇది కేవలం పరిశీలన గుర్తు మాత్రమే, మోసానికి ఆధారం కాదు.\n\nHOLD లో ఉన్నప్పుడు రుణ మొత్తం లేదా EMI ఆఫర్ సూచించబడదు.\n\nతదుపరి దశ: దయచేసి మిస్ అయిన ఇన్‌వాయిస్‌లు లేదా ఇతర బ్యాంక్ స్టేట్‌మెంట్లు పంచండి. బ్రాంచ్ మేనేజర్ తుది నిర్ణయం తీసుకుంటారు.`,
        ta: `வணக்கம் ${name},\n\nஉங்கள் EasyLoan AI மதிப்பெண் ${score}/100. உங்கள் விண்ணப்பம் சரிபார்ப்பிற்காக HOLD நிலையில் உள்ளது. GST விற்பனைக்கும் வங்கி வைப்புக்கும் இடையே ${gap}% வேறுபாடு உள்ளது. இது சரிபார்ப்புக் குறிப்பு மட்டுமே; மோசடிக்கான ஆதாரம் அல்ல.\n\nHOLD நிலையில் கடன் தொகை பரிந்துரைக்கப்படாது. மற்ற வங்கி அறிக்கைகளைப் பகிரவும்.`,
        kn: `ನಮಸ್ಕಾರ ${name},\n\nನಿಮ್ಮ EasyLoan AI ಸ್ಕೋರ್ ${score}/100. GST ಮಾರಾಟ ಮತ್ತು ಬ್ಯಾಂಕ್ ಠೇವಣಿಗಳ ನಡುವೆ ${gap}% ಅಂತರ ಇರುವುದರಿಂದ ಅರ್ಜಿ ಪರಿಶೀಲನೆಗೆ HOLD ನಲ್ಲಿದೆ. ಇದು ಮೋಸದ ಪುರಾವೆಯಲ್ಲ.`,
        ml: `നമസ്കാരം ${name},\n\nനിങ്ങളുടെ EasyLoan AI സ്കോർ ${score}/100. GST വിൽപ്പനയും ബാങ്ക് നിക്ഷേപവും തമ്മിൽ ${gap}% വ്യത്യാസമുള്ളതിനാൽ അപേക്ഷ HOLD-ൽ ആണ്. ഇത് പരിശോധനയ്ക്ക് മാത്രമാണ്.`,
        mr: `नमस्कार ${name},\n\nतुमचा EasyLoan AI स्कोअर ${score}/100 आहे. GST विक्री व बँक ठेवींत ${gap}% तफावत असल्याने अर्ज तपासणीसाठी HOLD वर आहे. हा फसवणुकीचा पुरावा नाही.`,
        bn: `নমস্কার ${name},\n\nআপনার EasyLoan AI স্কোর ${score}/100। GST বিক্রয় ও ব্যাংক জমার মধ্যে ${gap}% পার্থক্য থাকায় আবেদনটি যাচাইয়ের জন্য HOLD রয়েছে।`,
        gu: `નમસ્તે ${name},\n\nતમારો EasyLoan AI સ્કોર ${score}/100 છે. GST વેચાણ અને બેંક ડિપોઝિટ વચ્ચે ${gap}% તફાવત હોવાથી અરજી ચકાસણી માટે HOLD પર છે.`,
        pa: `ਸਤ ਸ੍ਰੀ ਅਕਾਲ ${name},\n\nਤੁਹਾਡਾ EasyLoan AI ਸਕੋਰ ${score}/100 ਹੈ। GST ਵਿਕਰੀ ਅਤੇ ਬੈਂਕ ਜਮ੍ਹਾਂ ਵਿੱਚ ${gap}% ਅੰਤਰ ਕਾਰਨ ਅਰਜ਼ੀ ਜਾਂਚ ਲਈ HOLD 'ਤੇ ਹੈ।`,
        or: `ନମସ୍କାର ${name},\n\nଆପଣଙ୍କ EasyLoan AI ସ୍କୋର ${score}/100। GST ବିକ୍ରୟ ଓ ବ୍ୟାଙ୍କ ଜମା ମଧ୍ୟରେ ${gap}% ପାର୍ଥକ୍ୟ ଥିବାରୁ ଆବେଦନ HOLD ଅଛି।`,
        as: `নমস্কাৰ ${name},\n\nআপোনাৰ EasyLoan AI স্কোৰ ${score}/100। GST বিক্ৰী আৰু বেংক জমাৰ মাজত ${gap}% পাৰ্থক্য থকাত আবেদন HOLD ত আছে।`,
        ur: `السلام علیکم ${name}،\n\nآپ کا EasyLoan AI اسکور ${score}/100 ہے اور آپ کی درخواست تصدیق کے لیے HOLD پر ہے۔ GST فروخت اور بینک ڈپازٹ میں ${gap}% فرق ہے (25% حد سے زیادہ)۔ یہ صرف تصدیق کا اشارہ ہے، دھوکہ دہی کا ثبوت نہیں۔\n\nHOLD کے دوران کوئی قرض کی پیشکش نہیں دی جاتی۔ براہ کرم دیگر بینک اسٹیٹمنٹس فراہم کریں۔`,
      };
      return h[lang] || h.en;
    }
    if (rec) {
      const emi = fmtINR(rec.estimated_monthly_emi);
      const surp = fmtINR(rec.verified_monthly_surplus);
      const a = {
        en: `Hello ${name},\n\nYour EasyLoan AI score is ${score}/100 (${stLbl}). Based on your verified monthly surplus of ${surp}, you may qualify for up to ${rec.recommended_amount_display} over ${rec.tenure_months} months at an illustrative ${rec.annual_interest_rate_pct}% p.a. rate.\n\nYour estimated monthly EMI is ${emi}/month, kept safely inside your business surplus so day-to-day operations stay comfortable.\n\nNext step: review your document checklist and submit to the branch manager for final approval.`,
        hi: `नमस्ते ${name},\n\nआपका EasyLoan AI स्कोर ${score}/100 (${stLbl}) है। सत्यापित मासिक अधिशेष ${surp} के आधार पर आप ${rec.tenure_months} महीनों के लिए ${rec.recommended_amount_display} तक के योग्य हो सकते हैं (उदाहरण दर ${rec.annual_interest_rate_pct}% प्रति वर्ष)।\n\nआपकी अनुमानित EMI ${emi}/माह है, जो आपकी सुरक्षित सीमा के अंदर रखी गई है।\n\nअगला कदम: अपनी दस्तावेज़ सूची जांचें और बैंक मैनेजर को आवेदन भेजें।`,
        te: `నమస్కారం ${name},\n\nమీ EasyLoan AI స్కోర్ ${score}/100 (${stLbl}). ధృవీకరించిన నెలవారీ మిగులు ${surp} ఆధారంగా మీరు ${rec.tenure_months} నెలలకు ${rec.recommended_amount_display} వరకు అర్హత పొందవచ్చు (ఉదాహరణ వడ్డీ ${rec.annual_interest_rate_pct}%).\n\nమీ అంచనా EMI ${emi}/నెల మాత్రమే — ఇది మీ నెలవారీ మిగులులో సురక్షిత పరిమితిలోనే ఉంటుంది.\n\nతదుపరి దశ: మీ పత్రాలను పరిశీలించి బ్రాంచ్ మేనేజర్‌కు దరఖాస్తు సమర్పించండి.`,
        ta: `வணக்கம் ${name},\n\nஉங்கள் EasyLoan AI மதிப்பெண் ${score}/100 (${stLbl}). மாதாந்திர உபரி ${surp} அடிப்படையில் ${rec.tenure_months} மாதங்களுக்கு ${rec.recommended_amount_display} வரை தகுதி பெறலாம் (மதிப்பிடப்பட்ட EMI ${emi}/மாதம்).\n\nஅடுத்த படி: KYC ஆவணங்களைச் சமர்ப்பித்து கிளை மேலாளர் சரிபார்ப்பை முடிக்கவும்.`,
        kn: `ನಮಸ್ಕಾರ ${name},\n\nನಿಮ್ಮ EasyLoan AI ಸ್ಕೋರ್ ${score}/100 (${stLbl}). ${rec.tenure_months} ತಿಂಗಳಿಗೆ ${rec.recommended_amount_display} ವರೆಗೆ ಅರ್ಹತೆ ಪಡೆಯಬಹುದು (ಅಂದಾಜು EMI ${emi}/ತಿಂಗಳು).`,
        ml: `നമസ്കാരം ${name},\n\nനിങ്ങളുടെ EasyLoan AI സ്കോർ ${score}/100 (${stLbl}). ${rec.tenure_months} മാസത്തേക്ക് ${rec.recommended_amount_display} വരെ അർഹത നേടാം (EMI ${emi}/മാസം).`,
        mr: `नमस्कार ${name},\n\nतुमचा EasyLoan AI स्कोअर ${score}/100 (${stLbl}). ${rec.tenure_months} महिन्यांसाठी ${rec.recommended_amount_display} पर्यंत पात्रता मिळू शकते (अंदाजे EMI ${emi}/महिना).`,
        bn: `নমস্কার ${name},\n\nআপনার EasyLoan AI স্কোর ${score}/100 (${stLbl})। ${rec.tenure_months} মাসের জন্য ${rec.recommended_amount_display} পর্যন্ত যোগ্য হতে পারেন (আনুমানিক EMI ${emi}/মাস)।`,
        gu: `નમસ્તે ${name},\n\nતમારો EasyLoan AI સ્કોર ${score}/100 (${stLbl}) છે. ${rec.tenure_months} મહિના માટે ${rec.recommended_amount_display} સુધી પાત્ર થઈ શકો છો (અંદાજિત EMI ${emi}/મહિનો).`,
        pa: `ਸਤ ਸ੍ਰੀ ਅਕਾਲ ${name},\n\nਤੁਹਾਡਾ EasyLoan AI ਸਕੋਰ ${score}/100 (${stLbl}) ਹੈ। ${rec.tenure_months} ਮਹੀਨਿਆਂ ਲਈ ${rec.recommended_amount_display} ਤੱਕ ਯੋਗ ਹੋ ਸਕਦੇ ਹੋ (EMI ${emi}/ਮਹੀਨਾ)।`,
        or: `ନମସ୍କାର ${name},\n\nଆପଣଙ୍କ EasyLoan AI ସ୍କୋର ${score}/100 (${stLbl})। ${rec.tenure_months} ମାସ ପାଇଁ ${rec.recommended_amount_display} ପର୍ଯ୍ୟନ୍ତ ଯୋଗ୍ୟ ହୋଇପାରନ୍ତି (EMI ${emi}/ମାସ)।`,
        as: `নমস্কাৰ ${name},\n\nআপোনাৰ EasyLoan AI স্কোৰ ${score}/100 (${stLbl})। ${rec.tenure_months} মাহৰ বাবে ${rec.recommended_amount_display} লৈকে যোগ্য হ'ব পাৰে (EMI ${emi}/মাহ)।`,
        ur: `السلام علیکم ${name}،\n\nآپ کا EasyLoan AI اسکور ${score}/100 (${stLbl}) ہے۔ ماہانہ بچت ${surp} کی بنیاد پر آپ ${rec.tenure_months} ماہ کے لیے ${rec.recommended_amount_display} تک اہل ہو سکتے ہیں (متوقع EMI ${emi}/ماہ)۔\n\nاگلا قدم: دستاویزات کی جانچ کر کے برانچ مینیجر کو درخواست بھیجیں۔`,
      };
      return a[lang] || a.en;
    }
    return `Hello ${name},\n\nYour EasyLoan AI score is ${score}/100 (${stLbl}). Building a steadier monthly surplus and reducing cheque bounces will improve future eligibility.`;
  }

  function instantLocalOfficerMemo(rec, eo) {
    if (!eo) return '';
    const name = eo.business_name || (rec && rec.business_name) || 'Business';
    const sector = eo.sector || (rec && rec.sector) || 'MSME';
    const loc = eo.location || (rec && rec.location) || 'India';
    const score = eo.total_score || 0;
    const rb = friendlyRiskBand(eo.risk_band);
    const held = !!eo.held;
    const gap = Math.round(Number(eo.gst_bank_mismatch_pct || 0));
    const loan = eo.loan_recommendation;
    const decision = held
      ? `HOLD FOR VERIFICATION — GST vs bank deposit gap is ${gap}% (above 25% threshold). Verification flag, NOT proof of fraud. No loan offer issued while held.`
      : (loan ? `${friendlyStatus(eo.status)} (${rb} Risk) — Indicative offer up to ${loan.recommended_amount_display} for ${loan.tenure_months} months at illustrative ${loan.annual_interest_rate_pct}% p.a. (Est. EMI ${fmtINR(loan.estimated_monthly_emi)}/mo).` : `${friendlyStatus(eo.status)} — Below minimum eligibility threshold.`);
    const factors = (eo.factors || []).map((f) => `- ${f.label}: ${f.score}/${f.max_score} (Source: ${f.source_page || '—'})`).join('\n');
    const flags = (eo.flags && eo.flags.length) ? eo.flags.map((fl) => `- ${fl}`).join('\n') : '- None raised by verified document checks.';
    const next = held
      ? '1. Request GSTR-2B/3B reconciliation and alternate bank statements.\n2. Verify cash sales or inter-account transfers.\n3. Re-evaluate once reconciled.'
      : '1. Complete KYC & Udyam verification.\n2. Confirm NACH mandate and original bank statement download.\n3. Final sanction subject to branch credit policy.';
    return `EASYLOAN AI — ONE-PAGE CREDIT MEMO\n==================================================\nBorrower      : ${name}\nSector / City : ${sector} | ${loc}\nReadiness     : ${score}/100 (${rb} Risk)\nDecision      : ${decision}\nGST–Bank Gap  : ${gap}%\n\n1. FACTOR BREAKDOWN\n${factors}\n\n2. FLAGS & EXCEPTIONS\n${flags}\n\n3. RECOMMENDED NEXT STEPS\n${next}\n\nNote: Every figure above is calculated strictly from verified uploaded documents. Interest rate (14% p.a.) is illustrative only.`;
  }

  async function loadMemo(result, callerSeq = null, demoIdOverride = null) {
    if (!result) return;
    const seq = callerSeq !== null ? callerSeq : state.switchSeq;
    if (seq !== state.switchSeq) return;
    const reqLang = state.lang;
    const myMemoSeq = ++state.memoReqSeq;
    const memoId = demoIdOverride !== null ? demoIdOverride : (state.activeDemoId || result.business_name || 'custom');
    const memoKey = `${memoId}::${reqLang}`;
    if (state.ownerMemoCache[memoKey]) {
      state.memo = state.ownerMemoCache[memoKey];
      const box = document.querySelector('.memo-box');
      if (box) {
        const m = state.memo;
        const txt = state.memoTab === 'officer'
          ? m.officer_memo
          : (m.owner_explanation || (m.owner_explanations || {})[reqLang] || (m.owner_explanations || {}).en || '');
        box.dir = state.memoTab === 'owner' && reqLang === 'ur' ? 'rtl' : 'ltr';
        box.textContent = txt;
        return;
      }
      renderMountedOrFull();
      return;
    }
    if (state.memoAbort) {
      try { state.memoAbort.abort(); } catch (_) {}
    }
    // Show instant readable local explanation immediately (never sit blank >8s!)
    const boxNow = document.querySelector('.memo-box');
    if (boxNow && state.memoTab === 'owner') {
      boxNow.dir = reqLang === 'ur' ? 'rtl' : 'ltr';
      boxNow.textContent = instantLocalOwnerSummary(result, reqLang);
    }
    const ctrl = new AbortController();
    state.memoAbort = ctrl;
    state.memoInFlightKey = memoKey;
    try {
      const r = await fetch('/api/memo', {
        method: 'POST',
        signal: ctrl.signal,
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ engine_output: result, language: reqLang }),
      });
      if (seq !== state.switchSeq || myMemoSeq !== state.memoReqSeq || reqLang !== state.lang) return;
      const memoJson = await r.json();
      if (seq !== state.switchSeq || myMemoSeq !== state.memoReqSeq || reqLang !== state.lang) return;
      state.ownerMemoCache[memoKey] = memoJson;
      state.memo = memoJson;
      const box = document.querySelector('.memo-box');
      if (box) {
        const txt = state.memoTab === 'officer'
          ? memoJson.officer_memo
          : (memoJson.owner_explanation || (memoJson.owner_explanations || {})[reqLang] || (memoJson.owner_explanations || {}).en || '');
        box.dir = state.memoTab === 'owner' && reqLang === 'ur' ? 'rtl' : 'ltr';
        box.textContent = txt;
      } else {
        renderMountedOrFull();
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    } finally {
      if (state.memoInFlightKey === memoKey) state.memoInFlightKey = null;
    }
  }

  let _extractPctTimer = null;

  function buildGoldCoinsHTML() {
    // 48 deterministic radial 3D metallic coins blasting across the ENTIRE viewport
    const parts = [];
    const total = 48;
    for (let i = 0; i < total; i++) {
      const wave = i < 28 ? 0 : 1;
      const angle = ((i * 137.508) % 360) * (Math.PI / 180); // golden-angle radial blast
      const distX = (220 + ((i * 97) % 480)) * (wave ? 0.92 : 1.05);
      const tx = Math.round(Math.cos(angle) * distX);
      const ty = Math.round(-Math.abs(Math.sin(angle) * (170 + ((i * 61) % 260))) - 60 - ((i % 4) * 28));
      const tz = Math.round(-60 + ((i * 53) % 220));
      const drop = Math.round(420 + ((i * 71) % 320));
      const size = 24 + ((i * 7) % 20);
      const scale = (0.85 + ((i % 5) * 0.11)).toFixed(2);
      const delay = wave * 170 + ((i * 23) % 180);
      const dur = 1650 + ((i * 89) % 520);
      const spin = 580 + ((i * 47) % 420);
      const ry = 240 + ((i * 59) % 260);
      const rx = 140 + ((i * 43) % 220);
      const rz = 60 + ((i * 31) % 180);
      parts.push(`
        <div class="coin-3d-wrap" style="--tx:${tx}px;--ty:${ty}px;--tz:${tz}px;--drop:${drop}px;--csize:${size}px;--cscale:${scale};--cdelay:${delay}ms;--cdur:${dur}ms;--cspin:${spin}ms;--ry:${ry}deg;--rx:${rx}deg;--rz:${rz}deg;">
          <div class="coin-3d-disc">
            <span class="coin-edge"></span>
            <span class="coin-face front">&#8377;</span>
            <span class="coin-face back">&#8377;</span>
          </div>
        </div>`);
    }
    return parts.join('');
  }

  function ensureExtractOverlay() {
    let el = document.getElementById('extractOverlay');
    if (!el) {
      el = document.createElement('div');
      el.id = 'extractOverlay';
      el.className = 'extract-overlay';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      const logo = window.ELMoneyBagLiquidSVG ? window.ELMoneyBagLiquidSVG(148) : '';
      el.innerHTML = `
        <div class="extract-overlay-card">
          <div class="mb-liquid-stage" id="mbLiquidStage">${logo}</div>
          <span class="extract-celebrate-badge" id="extractCelebrateBadge">&#10003; Analysis Complete</span>
          <h3 class="extract-overlay-title" id="extractOverlayTitle">Analysing your documents…</h3>
          <p class="extract-overlay-sub" id="extractOverlaySub">Reading PDF pages securely</p>
          <div class="extract-progress-track"><div class="extract-progress-fill" id="extractOverlayBar"></div></div>
          <div class="extract-overlay-pct" id="extractOverlayPct">0%</div>
          <div class="extract-steps-mini">
            <span id="eoStep1">1. Reading</span>
            <span id="eoStep2">2. Checking</span>
            <span id="eoStep3">3. Scoring</span>
          </div>
        </div>`;
      el.addEventListener('click', () => {
        if (el.classList.contains('coins-burst')) hideExtractOverlay();
      });
      document.body.appendChild(el);
    }
    let layer = document.getElementById('coinBlastLayer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'coinBlastLayer';
      layer.className = 'coin-blast-layer';
      layer.setAttribute('aria-hidden', 'true');
      layer.innerHTML = buildGoldCoinsHTML();
      el.insertAdjacentElement('afterend', layer);
    }
    return el;
  }

  function setExtractOverlayState(stage, pct, title, sub) {
    const el = ensureExtractOverlay();
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    // translateY: 470px (empty) -> -30px (completely full)
    const fillY = Math.round(470 - (clamped / 100) * 500);
    const stageEl = document.getElementById('mbLiquidStage');
    if (stageEl) stageEl.style.setProperty('--mb-fill-y', `${fillY}px`);
    const bar = document.getElementById('extractOverlayBar');
    if (bar) bar.style.width = `${clamped}%`;
    const pctEl = document.getElementById('extractOverlayPct');
    if (pctEl) pctEl.textContent = `${clamped}%`;
    const tEl = document.getElementById('extractOverlayTitle');
    if (tEl && title) tEl.textContent = title;
    const sEl = document.getElementById('extractOverlaySub');
    if (sEl && sub) sEl.textContent = sub;
    ['eoStep1', 'eoStep2', 'eoStep3'].forEach((id, idx) => {
      const sp = document.getElementById(id);
      if (!sp) return;
      const n = idx + 1;
      sp.classList.toggle('done', stage > n);
      sp.classList.toggle('active', stage === n);
    });
    el.classList.add('open');
  }

  function hideExtractOverlay() {
    if (_extractPctTimer) {
      clearInterval(_extractPctTimer);
      _extractPctTimer = null;
    }
    const el = document.getElementById('extractOverlay');
    if (el) el.classList.remove('open', 'coins-burst');
  }

  async function extractFiles(files, callerSeq = null) {
    const ownSwitch = callerSeq === null ? abortInFlightSwitch() : { seq: callerSeq, signal: state.switchAbort ? state.switchAbort.signal : undefined };
    const { seq, signal } = ownSwitch;
    const isManualUpload = callerSeq === null;
    const docType = gaDocType(files);
    trackEvent('document_upload_started', { doc_type: docType });
    let curPct = 14;
    try {
      if (seq !== state.switchSeq) return;
      state.extractStage = 1;
      if (isManualUpload) {
        setExtractOverlayState(1, curPct, 'Analysing your documents…', 'Reading bank statement, GST & UPI pages');
        if (_extractPctTimer) clearInterval(_extractPctTimer);
        _extractPctTimer = setInterval(() => {
          if (curPct < 88) {
            curPct += Math.max(1, Math.round((90 - curPct) * 0.14));
            const st = curPct < 45 ? 1 : (curPct < 78 ? 2 : 3);
            const sub = st === 1 ? 'Reading PDF pages securely…' : (st === 2 ? 'Checking cash flows, EMIs & GST gap…' : 'Calculating your readiness score…');
            setExtractOverlayState(st, curPct, 'Analysing your documents…', sub);
          }
        }, 320);
      }
      const fd = new FormData();
      files.forEach((f) => fd.append('files', f));
      if (seq !== state.switchSeq) return;
      state.extractStage = 2;
      if (!isManualUpload) renderMountedOrFull();
      const extR = await fetch('/api/extract', { method: 'POST', signal, headers: authHeaders(), body: fd });
      if (seq !== state.switchSeq) return;
      const extData = await extR.json();
      if (seq !== state.switchSeq) return;
      if (!extR.ok) {
        const d = extData.detail;
        const code = (d && d.error_code) || extData.error_code || '';
        const mapped = {
          FILE_TOO_LARGE: t('err_file_too_large'),
          UNSUPPORTED_FILE_TYPE: t('err_file_type'),
          TOO_MANY_FILES: t('err_too_many_files'),
          RATE_LIMITED: t('err_rate_limit'),
        };
        throw new Error(mapped[code] || (typeof d === 'string' ? d : (d && d.message)) || 'Extraction failed');
      }
      if (isManualUpload) {
        if (_extractPctTimer) { clearInterval(_extractPctTimer); _extractPctTimer = null; }
        setExtractOverlayState(3, 94, 'Almost ready…', 'Scoring cash flows & preparing analytics');
      }
      const extBiz = extData.extracted || extData;
      const matchedId = (window.ELIdentities && Object.values(window.ELIdentities).find((x) => String(extBiz.business_name || '').toLowerCase() === x.business_name.toLowerCase()));
      const resolvedId = matchedId ? matchedId.id : null;
      const [scR, oaR] = await Promise.all([
        fetch('/api/score', { method: 'POST', signal, headers: authHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify(extBiz) }),
        resolvedId ? fetch(`/api/owner/analytics?demo_id=${encodeURIComponent(resolvedId)}`, { signal, headers: authHeaders() }) : Promise.resolve(null),
      ]);
      if (seq !== state.switchSeq) return;
      const freshScore = await scR.json();
      const freshAnalytics = (oaR && oaR.ok) ? await oaR.json() : null;
      if (seq !== state.switchSeq) return;

      if (resolvedId) {
        state.ownerScoreCache[resolvedId] = freshScore;
        if (freshAnalytics) state.ownerAnalyticsCache[resolvedId] = freshAnalytics;
      }
      trackEvent('document_upload_completed', { doc_type: docType });
      if (isManualUpload) {
        const ovEl = ensureExtractOverlay();
        ovEl.classList.remove('coins-burst');
        setExtractOverlayState(4, 100, `Score ready: ${freshScore.total_score}/100`, freshScore.business_name);
        // Trigger gleaming gold coins burst right after the money-bag fills to 100%!
        void ovEl.offsetWidth;
        ovEl.classList.add('coins-burst');
        const cBadge = document.getElementById('extractCelebrateBadge');
        if (cBadge) {
          cBadge.textContent = freshScore.held
            ? 'Review Ready · Held for Verification'
            : (freshScore.loan_recommendation ? `Unlocked · ${freshScore.loan_recommendation.recommended_amount_display}` : 'Score Unlocked');
        }
        await new Promise((res) => setTimeout(res, 1950));
        hideExtractOverlay();
      }
      commitBusinessState({
        seq,
        demoId: resolvedId,
        result: freshScore,
        analytics: freshAnalytics,
        businessData: extBiz,
        memo: null,
        extractStage: 3,
      });
      toast(`Extracted & scored ${freshScore.business_name}: ${freshScore.total_score}/100`, false, seq);
      await loadMemo(freshScore, seq);
    } catch (e) {
      if (isManualUpload) hideExtractOverlay();
      if (e && e.name === 'AbortError') return;
      if (seq !== state.switchSeq) return;
      state.extractStage = 0; toast(e.message || 'Extraction error', true, seq); renderMountedOrFull();
    }
  }

  async function runSample(filename) {
    const s = state.samples.find((x) => x.filename === filename);
    if (!s) return;
    const _gaSlug = gaPackSlug(filename);
    trackEvent('sample_pack_test', _gaSlug ? { pack_slug: _gaSlug } : {});
    const { seq, signal } = abortInFlightSwitch();
    clearToasts();
    const ident = window.ELIdentityByFilename ? window.ELIdentityByFilename(filename) : null;
    const nextDemoId = ident ? ident.id : null;
    // Prevent triple-identity bug when launched from Admin or Bank Manager!
    if (state.user && state.user.role !== 'business_owner') {
      try {
        const dr = await fetch('/api/auth/demo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'business_owner' }) });
        if (dr.ok) { const dd = await dr.json(); saveSession(dd.token, dd.user); }
      } catch (_) {}
    }
    state.route = 'owner';
    state.subTab = 'overview';
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', '#owner/overview');
    }
    render();
    window.scrollTo(0, 0);
    const cachedScore = nextDemoId ? (state.ownerScoreCache[nextDemoId] || null) : null;
    const cachedAnalytics = nextDemoId ? (state.ownerAnalyticsCache[nextDemoId] || null) : null;
    // Atomic optimistic commit for instant identity + cached analytics (<50ms)
    commitBusinessState({
      seq,
      demoId: nextDemoId,
      result: cachedScore,
      analytics: cachedAnalytics,
      businessData: null,
      memo: nextDemoId ? (state.ownerMemoCache[`${nextDemoId}::${state.lang}`] || null) : null,
      extractStage: 1,
      selectedFiles: [],
    });

    // Load analytics in parallel with PDF download/extraction so charts render in ~150ms!
    if (nextDemoId && (!cachedScore || !cachedAnalytics)) {
      Promise.all([
        cachedScore ? Promise.resolve(null) : fetch('/api/score', { method: 'POST', signal, headers: authHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify({ demo_id: nextDemoId }) }),
        cachedAnalytics ? Promise.resolve(null) : fetch(`/api/owner/analytics?demo_id=${encodeURIComponent(nextDemoId)}`, { signal, headers: authHeaders() }),
      ]).then(async ([scR, oaR]) => {
        if (seq !== state.switchSeq) return;
        const freshScore = cachedScore || (scR && scR.ok ? await scR.json() : null);
        const freshAnalytics = cachedAnalytics || (oaR && oaR.ok ? await oaR.json() : null);
        if (seq !== state.switchSeq || !freshScore) return;
        state.ownerScoreCache[nextDemoId] = freshScore;
        if (freshAnalytics) state.ownerAnalyticsCache[nextDemoId] = freshAnalytics;
        commitBusinessState({
          seq,
          demoId: nextDemoId,
          result: freshScore,
          analytics: freshAnalytics,
          businessData: null,
        });
      }).catch(() => {});
    }

    try {
      const pdfR = await fetch(s.download_url, { signal });
      if (seq !== state.switchSeq) return;
      const blob = await pdfR.blob();
      if (seq !== state.switchSeq) return;
      const file = new File([blob], s.filename, { type: 'application/pdf' });
      state.selectedFiles = [file];
      await extractFiles([file], seq);
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  async function submitOwnerApp() {
    if (state.inFlight.submit) return;
    state.inFlight.submit = true;
    const subBtn = document.getElementById('ownerSubmitBtn');
    if (subBtn) subBtn.dataset.busy = '1';
    try {
      const noteEl = document.getElementById('ownerSubmitNote');
    const payload = state.activeDemoId
      ? { demo_id: state.activeDemoId, language: state.lang, owner_notes: noteEl ? noteEl.value : '' }
      : { business_data: state.activeBusinessData, language: state.lang, owner_notes: noteEl ? noteEl.value : '' };
    const r = await fetch('/api/applications', { method: 'POST', headers: authHeaders({ 'Content-Type': 'application/json', 'Idempotency-Key': `sub-${Date.now()}-${state.activeDemoId || 'custom'}` }), body: JSON.stringify(payload) });
    const rec = await r.json();
    if (!r.ok) { toast(rec.detail || 'Submission failed', true); return; }
    state.ownerAppsLoaded = false;
    toast(`Submitted ${rec.business_name} (${rec.id}) to Bank Queue`);
    await switchSubTab('application');
    } finally { state.inFlight.submit = false; if (subBtn) delete subBtn.dataset.busy; }
  }

  async function loadOwnerApps() {
    const r = await fetch('/api/applications?scope=mine', { headers: authHeaders() });
    if (r.ok) state.ownerApps = (await r.json()).applications || [];
    state.ownerAppsLoaded = true;
    if (state.route === 'owner' && state.subTab === 'application') {
      renderMountedOrFull();
    }
  }

  function bindResultsPane(pane) {
    if (!pane) return;
    pane.querySelectorAll('[data-admin-inspect-btn]').forEach((el) => {
      el.onclick = (e) => { e.stopPropagation(); openDrawer(el.dataset.adminInspectBtn, true); };
    });
    pane.querySelectorAll('[data-admin-inspect]').forEach((el) => {
      el.onclick = (e) => { if (e.target && e.target.closest && e.target.closest('[data-admin-inspect-btn]')) return; openDrawer(el.dataset.adminInspect, true); };
    });
    pane.querySelectorAll('[data-open-drawer]').forEach((el) => { el.onclick = () => openDrawer(el.dataset.openDrawer, false); });
    const ap = document.getElementById('adminAppsPrev');
    if (ap) ap.onclick = () => { state.adminAppsCursor = state.adminAppsData.prev_cursor; loadAdminApplications(); };
    const an = document.getElementById('adminAppsNext');
    if (an) an.onclick = () => { state.adminAppsCursor = state.adminAppsData.next_cursor; loadAdminApplications(); };
    const mp = document.getElementById('mqPrevBtn');
    if (mp) mp.onclick = () => { state.mgrQueueCursor = state.mgrQueueData.prev_cursor; loadManagerQueue(); };
    const mn = document.getElementById('mqNextBtn');
    if (mn) mn.onclick = () => { state.mgrQueueCursor = state.mgrQueueData.next_cursor; loadManagerQueue(); };
    const bmp = document.getElementById('adminMgrsPrev');
    if (bmp) bmp.onclick = () => { state.adminMgrsCursor = state.adminMgrsData.prev_cursor; loadAdminManagers(); };
    const bmn = document.getElementById('adminMgrsNext');
    if (bmn) bmn.onclick = () => { state.adminMgrsCursor = state.adminMgrsData.next_cursor; loadAdminManagers(); };
    const bop = document.getElementById('adminOwnersPrev');
    if (bop) bop.onclick = () => { state.adminOwnersCursor = state.adminOwnersData.prev_cursor; loadAdminOwners(); };
    const bon = document.getElementById('adminOwnersNext');
    if (bon) bon.onclick = () => { state.adminOwnersCursor = state.adminOwnersData.next_cursor; loadAdminOwners(); };
  }

  const _filterSeq = { adminApps: 0, adminMgrs: 0, adminOwners: 0, mq: 0, dec: 0 };
  const _filterCtrl = { adminApps: null, adminMgrs: null, adminOwners: null, mq: null, dec: null };

  function swapResultsPane(paneId, html) {
    const pane = document.getElementById(paneId);
    if (!pane) return false;
    pane.classList.remove('is-loading');
    const curTbody = pane.querySelector('table > tbody');
    const curFooter = pane.querySelector('.table-footer');
    // Fast in-place tbody + footer swap: keeps <thead> mounted so zero header flash or vertical jerk!
    if (curTbody && curFooter && html.includes('<tbody>')) {
      const tpl = document.createElement('template');
      tpl.innerHTML = html.trim();
      const nextTbody = tpl.content.querySelector('table > tbody');
      const nextFooter = tpl.content.querySelector('.table-footer');
      if (nextTbody && nextFooter) {
        curTbody.innerHTML = nextTbody.innerHTML;
        curFooter.innerHTML = nextFooter.innerHTML;
        curTbody.classList.remove('table-rows-in');
        requestAnimationFrame(() => curTbody.classList.add('table-rows-in'));
        bindResultsPane(pane);
        return true;
      }
    }
    pane.innerHTML = html;
    pane.classList.remove('table-rows-in');
    requestAnimationFrame(() => pane.classList.add('table-rows-in'));
    bindResultsPane(pane);
    return true;
  }

  async function loadManagerQueue() {
    const seq = ++_filterSeq.mq;
    if (_filterCtrl.mq) { try { _filterCtrl.mq.abort(); } catch (_) {} }
    const ctrl = new AbortController();
    _filterCtrl.mq = ctrl;
    const pane = document.getElementById('mqResults');
    if (pane) pane.classList.add('is-loading');
    const p = new URLSearchParams({ limit: '25' });
    if (state.mgrQueueCursor) p.set('cursor', state.mgrQueueCursor);
    if (state.mgrQueueSearch) p.set('q', state.mgrQueueSearch);
    if (state.mgrQueueStatus) p.set('status', state.mgrQueueStatus);
    if (state.mgrQueueLang) p.set('lang', state.mgrQueueLang);
    if (state.mgrQueueBand) p.set('score_band', state.mgrQueueBand);
    if (state.mgrQueueMismatchOnly) p.set('mismatch_only', 'true');
    if (state.mgrQueueDateFrom) p.set('date_from', state.mgrQueueDateFrom);
    if (state.mgrQueueDateTo) p.set('date_to', state.mgrQueueDateTo);
    const t0 = performance.now();
    try {
      const r = await fetch(`/api/manager/queue?${p.toString()}`, { headers: authHeaders(), signal: ctrl.signal });
      if (seq !== _filterSeq.mq) return;
      state.lastLatencyMs = Math.round(performance.now() - t0);
      if (r.ok) state.mgrQueueData = await r.json();
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (pane && seq === _filterSeq.mq) pane.classList.remove('is-loading');
      return;
    }
    if (seq !== _filterSeq.mq) return;
    const lbl = document.getElementById('mqTotalLbl');
    if (lbl && state.mgrQueueData) lbl.textContent = (state.mgrQueueData.total || 0).toLocaleString('en-IN');
    const mqLangKeep = document.getElementById('mqLangSel');
    if (mqLangKeep) mqLangKeep.value = state.mgrQueueLang || '';
    if (state.mgrQueueData && swapResultsPane('mqResults', mqResultsInner(state.mgrQueueData))) return;
    renderMountedOrFull();
  }

  async function loadManagerData() {
    const sessAtStart = state.sessionSeq;
    const t0 = performance.now();
    const [anR, v7R, decR] = await Promise.all([
      fetch('/api/analytics', { headers: authHeaders() }),
      fetch(`/api/manager/analytics?period=${state.mgrPeriod || '6m'}`, { headers: authHeaders() }),
      fetch('/api/decisions', { headers: authHeaders() }),
    ]);
    if (sessAtStart !== state.sessionSeq) return;
    state.lastLatencyMs = Math.round(performance.now() - t0);
    if (anR.ok) state.analytics = await anR.json();
    if (v7R.ok) {
      state.mgrAnalyticsV7 = await v7R.json();
      state.mgrPeriodCache[state.mgrPeriod || '6m'] = state.mgrAnalyticsV7;
    }
    if (decR.ok) state.decisions = (await decR.json()).decisions || [];
    syncShellBadges();
    await loadManagerQueue();
  }

  async function loadNotifications() {
    const r = await fetch('/api/notifications', { headers: authHeaders() });
    if (r.ok) {
      const d = await r.json();
      state.notifications = d.notifications || [];
      state.unreadNotifs = d.unread_count || 0;
      const body = document.getElementById('notifDropdownBody');
      if (body) {
        body.innerHTML = state.notifications.map((n) => `
          <div class="notif-item" data-notif-route="${esc(n.target_route || '')}">
            <span class="notif-icon ${esc(n.severity || 'info')}">${ELIcon(n.severity === 'alert' ? 'alert-triangle' : (n.severity === 'success' ? 'check-circle' : 'bell'), 14)}</span>
            <div style="flex:1;min-width:0;">
              <strong style="display:block;font-size:12.5px;">${esc(n.title)}</strong>
              <span class="card-sub" style="display:block;font-size:11.5px;">${esc(n.subtitle)}</span>
              <span class="card-sub" style="font-size:10.5px;">${esc(n.time)}</span>
            </div>
          </div>`).join('') || `<div class="card-sub" style="padding:10px;">GST vs Bank mismatch &gt;25% flags require verification.</div>`;
        body.querySelectorAll('[data-notif-route]').forEach((el) => {
          el.onclick = async () => {
            const target = el.dataset.notifRoute || '';
            state.notifOpen = false;
            const nEl = document.getElementById('notifDropdown');
            if (nEl) nEl.classList.add('hidden');
            if (target.startsWith('#')) {
              const [rt, sub] = target.slice(1).split('/');
              await navigate(rt, sub);
            }
          };
        });
      }
    }
  }

  async function runGlobalSearch(q) {
    const r = await fetch(`/api/search?q=${encodeURIComponent(q || '')}`, { headers: authHeaders() });
    if (r.ok) {
      state.cmdkResults = await r.json();
      renderCmdK();
    }
  }

  async function loadAdminApplications() {
    const seq = ++_filterSeq.adminApps;
    if (_filterCtrl.adminApps) { try { _filterCtrl.adminApps.abort(); } catch (_) {} }
    const ctrl = new AbortController();
    _filterCtrl.adminApps = ctrl;
    const pane = document.getElementById('adminAppsResults');
    if (pane) pane.classList.add('is-loading');
    const p = new URLSearchParams({ limit: '25' });
    if (state.adminAppsCursor) p.set('cursor', state.adminAppsCursor);
    if (state.adminAppsSearch) p.set('q', state.adminAppsSearch);
    if (state.adminAppsStatus) p.set('status', state.adminAppsStatus);
    if (state.adminAppsLang) p.set('lang', state.adminAppsLang);
    if (state.adminAppsDateFrom) p.set('date_from', state.adminAppsDateFrom);
    if (state.adminAppsDateTo) p.set('date_to', state.adminAppsDateTo);
    const t0 = performance.now();
    try {
      const r = await fetch(`/api/admin/applications?${p.toString()}`, { headers: authHeaders(), signal: ctrl.signal });
      if (seq !== _filterSeq.adminApps) return;
      state.lastLatencyMs = Math.round(performance.now() - t0);
      if (r.ok) state.adminAppsData = await r.json();
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (pane && seq === _filterSeq.adminApps) pane.classList.remove('is-loading');
      return;
    }
    if (seq !== _filterSeq.adminApps) return;
    const lbl = document.getElementById('adminAppsTotalLbl');
    if (lbl && state.adminAppsData) lbl.textContent = (state.adminAppsData.total || 0).toLocaleString('en-IN');
    const aaLangKeep = document.getElementById('adminAppsLangSel');
    if (aaLangKeep) aaLangKeep.value = state.adminAppsLang || '';
    if (state.adminAppsData && swapResultsPane('adminAppsResults', adminAppsResultsInner(state.adminAppsData))) return;
    renderMountedOrFull();
  }

  async function loadAdminOwners() {
    const seq = ++_filterSeq.adminOwners;
    if (_filterCtrl.adminOwners) { try { _filterCtrl.adminOwners.abort(); } catch (_) {} }
    const ctrl = new AbortController();
    _filterCtrl.adminOwners = ctrl;
    const pane = document.getElementById('adminOwnersResults');
    if (pane) pane.classList.add('is-loading');
    const p = new URLSearchParams({ limit: '25' });
    if (state.adminOwnersCursor) p.set('cursor', state.adminOwnersCursor);
    if (state.adminOwnersSearch) p.set('q', state.adminOwnersSearch);
    const t0 = performance.now();
    try {
      const r = await fetch(`/api/admin/owners?${p.toString()}`, { headers: authHeaders(), signal: ctrl.signal });
      if (seq !== _filterSeq.adminOwners) return;
      state.lastLatencyMs = Math.round(performance.now() - t0);
      if (r.ok) state.adminOwnersData = await r.json();
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (pane && seq === _filterSeq.adminOwners) pane.classList.remove('is-loading');
      return;
    }
    if (seq !== _filterSeq.adminOwners) return;
    const lbl = document.getElementById('adminOwnersTotalLbl');
    if (lbl && state.adminOwnersData) lbl.textContent = (state.adminOwnersData.total || 0).toLocaleString('en-IN');
    if (state.adminOwnersData && swapResultsPane('adminOwnersResults', adminOwnersResultsInner(state.adminOwnersData))) return;
    renderMountedOrFull();
  }

  async function loadAdminManagers() {
    const seq = ++_filterSeq.adminMgrs;
    if (_filterCtrl.adminMgrs) { try { _filterCtrl.adminMgrs.abort(); } catch (_) {} }
    const ctrl = new AbortController();
    _filterCtrl.adminMgrs = ctrl;
    const pane = document.getElementById('adminMgrsResults');
    if (pane) pane.classList.add('is-loading');
    const p = new URLSearchParams({ limit: '25' });
    if (state.adminMgrsCursor) p.set('cursor', state.adminMgrsCursor);
    if (state.adminMgrsSearch) p.set('q', state.adminMgrsSearch);
    if (state.adminMgrsBank) p.set('bank', state.adminMgrsBank);
    const t0 = performance.now();
    try {
      const r = await fetch(`/api/admin/managers?${p.toString()}`, { headers: authHeaders(), signal: ctrl.signal });
      if (seq !== _filterSeq.adminMgrs) return;
      state.lastLatencyMs = Math.round(performance.now() - t0);
      if (r.ok) state.adminMgrsData = await r.json();
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (pane && seq === _filterSeq.adminMgrs) pane.classList.remove('is-loading');
      return;
    }
    if (seq !== _filterSeq.adminMgrs) return;
    const lbl = document.getElementById('adminMgrsTotalLbl');
    if (lbl && state.adminMgrsData) lbl.textContent = (state.adminMgrsData.total || 0).toLocaleString('en-IN');
    if (state.adminMgrsData && swapResultsPane('adminMgrsResults', adminMgrsResultsInner(state.adminMgrsData))) return;
    renderMountedOrFull();
  }

  async function loadAdminData() {
    const sessAtStart = state.sessionSeq;
    if (!state.user || state.user.role !== 'super_admin') {
      const r = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier: 'admin@demo.easyloan.ai', password: 'demo1234' }) });
      if (sessAtStart !== state.sessionSeq) return;
      if (r.ok) { const d = await r.json(); saveSession(d.token, d.user); }
    }
    const mySess = state.sessionSeq;
    const t0 = performance.now();
    const [ovR, decR, anR] = await Promise.all([
      fetch(`/api/admin/overview?period=${state.adminPeriod}`, { headers: authHeaders() }),
      fetch('/api/decisions', { headers: authHeaders() }),
      fetch('/api/analytics', { headers: authHeaders() }),
    ]);
    if (mySess !== state.sessionSeq) return;
    state.lastLatencyMs = Math.round(performance.now() - t0);
    if (ovR.ok) {
      state.adminOverview = await ovR.json();
      state.adminPeriodCache[state.adminPeriod || '6m'] = state.adminOverview;
    }
    if (decR.ok) state.decisions = (await decR.json()).decisions || [];
    if (anR.ok) state.analytics = await anR.json();
    if (state.subTab === 'applications' && !state.adminAppsData) await loadAdminApplications();
    if (state.subTab === 'owners' && !state.adminOwnersData) await loadAdminOwners();
    if (state.subTab === 'managers' && !state.adminMgrsData) await loadAdminManagers();
    if (mySess !== state.sessionSeq) return;
    syncShellBadges();
    renderMountedOrFull();
  }

  async function switchAdminPeriod(period) {
    const seq = ++state.periodSeq;
    const slot = document.getElementById('adminVolumeChartSlot');
    if (!slot) { await loadAdminData(); return; }
    slot.classList.remove('bars-animate');
    slot.classList.add('is-updating');
    const cached = state.adminPeriodCache[period];
    const waitBeat = new Promise((res) => setTimeout(res, 140));
    const fetchData = cached
      ? Promise.resolve(cached)
      : fetch(`/api/admin/overview?period=${encodeURIComponent(period)}`, { headers: authHeaders() })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null);
    const [ov] = await Promise.all([fetchData, waitBeat]);
    if (seq !== state.periodSeq) return;
    if (ov) {
      state.adminOverview = ov;
      state.adminPeriodCache[period] = ov;
      const P6 = window.ELPhase6;
      if (P6 && P6.groupedMonthlyBarsHTML) {
        slot.innerHTML = P6.groupedMonthlyBarsHTML(ov.monthly_stacked || []);
      }
    }
    slot.classList.remove('is-updating');
    void slot.offsetWidth;
    slot.classList.add('bars-animate');
  }

  async function switchManagerPeriod(period) {
    const seq = ++state.periodSeq;
    const slot = document.getElementById('mgrVolumeChartSlot');
    if (!slot) { await loadManagerData(); return; }
    slot.classList.remove('bars-animate');
    slot.classList.add('is-updating');
    const cached = state.mgrPeriodCache[period];
    const waitBeat = new Promise((res) => setTimeout(res, 140));
    const fetchData = cached
      ? Promise.resolve(cached)
      : fetch(`/api/manager/analytics?period=${encodeURIComponent(period)}`, { headers: authHeaders() })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null);
    const [m] = await Promise.all([fetchData, waitBeat]);
    if (seq !== state.periodSeq) return;
    if (m) {
      state.mgrAnalyticsV7 = m;
      state.mgrPeriodCache[period] = m;
      const P7 = window.ELPhase7;
      if (P7 && P7.dualGroupedBarsHTML) {
        slot.innerHTML = P7.dualGroupedBarsHTML(m.monthly_series || [], 'received', 'Received', '#006C9C', 'approved', 'Approved', '#00A76F');
      }
    }
    slot.classList.remove('is-updating');
    void slot.offsetWidth;
    slot.classList.add('bars-animate');
  }

  async function loadDecisions() {
    const seq = ++_filterSeq.dec;
    if (_filterCtrl.dec) { try { _filterCtrl.dec.abort(); } catch (_) {} }
    const ctrl = new AbortController();
    _filterCtrl.dec = ctrl;
    const pane = document.getElementById('decResults');
    if (pane) pane.classList.add('is-loading');
    const p = new URLSearchParams();
    if (state.decDateFrom) p.set('date_from', state.decDateFrom);
    if (state.decDateTo) p.set('date_to', state.decDateTo);
    const qs = p.toString();
    try {
      const r = await fetch(`/api/decisions${qs ? '?' + qs : ''}`, { headers: authHeaders(), signal: ctrl.signal });
      if (seq !== _filterSeq.dec) return;
      if (r.ok) state.decisions = (await r.json()).decisions || [];
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (pane && seq === _filterSeq.dec) pane.classList.remove('is-loading');
      return;
    }
    if (seq !== _filterSeq.dec) return;
    if (swapResultsPane('decResults', decResultsInner())) return;
    renderMountedOrFull();
  }

  async function downloadAdminCsv() {
    const r = await fetch('/api/admin/export.csv', { headers: authHeaders() });
    if (!r.ok) { toast('CSV export requires Admin role.', true); return; }
    const blob = await r.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'easyloan_ai_applications.csv'; a.click();
    URL.revokeObjectURL(url);
    toast('Exported easyloan_ai_applications.csv');
  }

  async function openDrawer(appId, isAdmin) {
    if (!appId) return;
    if (state.inFlight.drawerId === appId) return; // guard duplicate/bubbled clicks!
    state.inFlight.drawerId = appId;
    try {
      state.drawerTab = 'factors';
      state.drawerMemo = null;
      state.drawerReadOnly = !!isAdmin;
      const url = isAdmin ? `/api/admin/applications/${encodeURIComponent(appId)}` : `/api/applications/${encodeURIComponent(appId)}`;
      let r = await fetch(url, { headers: authHeaders() });
      // After a rolling deploy, an open demo tab may hold a stale in-memory token -> refresh transparently once!
      if (r.status === 401 && isAdmin && (!state.user || state.user.role === 'super_admin' || state.user.is_synthetic)) {
        const re = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: 'admin@demo.easyloan.ai', password: 'demo1234' }),
        });
        if (re.ok) {
          const d = await re.json();
          saveSession(d.token, d.user);
          r = await fetch(url, { headers: authHeaders() });
        }
      } else if (r.status === 401 && !isAdmin) {
        const re = await fetch('/api/auth/demo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'bank_manager' }),
        });
        if (re.ok) {
          const d = await re.json();
          saveSession(d.token, d.user);
          r = await fetch(url, { headers: authHeaders() });
        }
      }
      if (!r.ok) {
        const errText = r.status === 401 ? 'Session expired — please sign in again' : 'Could not load application details';
        toast(errText, true);
        return;
      }
      state.drawerApp = await r.json();
      const _dEo = state.drawerApp.engine_output || {};
      const _dBand = gaScoreBand(_dEo.total_score);
      trackEvent('inspect_opened', {
        ...(_dBand ? { score_band: _dBand } : {}),
        status: gaStatus(state.drawerApp.queue_status || _dEo.status, _dEo.held),
        role: isAdmin ? 'admin' : 'manager',
      });
      state.drawerMemoCache = state.drawerMemoCache || {};
      const _dmKey = `${state.drawerApp.id}::${state.drawerApp.language || 'en'}`;
      state.drawerMemo = state.drawerMemoCache[_dmKey] || {
        officer_memo: instantLocalOfficerMemo(state.drawerApp, state.drawerApp.engine_output),
        selected_language: state.drawerApp.language || 'en',
      };
      if (isAdmin) toast('View recorded in audit log');
      renderDrawer();
    } finally {
      state.inFlight.drawerId = null;
    }
  }

  async function submitDecision(decision) {
    if (!state.drawerApp || state.inFlight.decision) return;
    state.inFlight.decision = true;
    try {
    const reason = (document.getElementById('drawerReason') || {}).value || '';
    if (!reason.trim()) { toast('Please enter a decision reason for the audit log.', true); return; }
    const _dMap = { APPROVED: 'approve', HOLD: 'hold', REJECTED: 'reject' };
    const _dCode = _dMap[String(decision || '').toUpperCase()];
    if (_dCode) {
      trackEvent('decision_clicked', {
        decision: _dCode,
        dataset_label: state.drawerApp.is_synthetic ? 'synthetic' : 'demo',
      });
    }
    const r = await fetch(`/api/applications/${encodeURIComponent(state.drawerApp.id)}/decision`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json', 'Idempotency-Key': `dec-${state.drawerApp.id}-${decision}-${Date.now()}` }),
      body: JSON.stringify({ decision, reason: reason.trim(), manager_name: (state.user && state.user.display_name) || 'Bank Manager' }),
    });
    const data = await r.json();
    if (!r.ok) { toast(data.detail || 'Decision failed', true); return; }
    toast(`Recorded ${decision} for ${data.business_name}`);
    await loadManagerData();
    await openDrawer(data.id, false);
    } finally { state.inFlight.decision = false; }
  }

  // Capture-phase delegated change & input listeners — unbreakable across re-renders & DOM swaps
  const _handleSelectEvent = (e) => {
    const el = e.target;
    if (!el || !el.id) return;
    if (el.id === 'globalLangSelect') {
      applyGlobalLanguage(el.value);
    } else if (el.id === 'adminAppsStatusSel' && e.type === 'change') {
      if ((el.value || '') === state.adminAppsStatus) return;
      state.adminAppsStatus = el.value || ''; state.adminAppsCursor = null;
      trackEvent('queue_filter_used', { filter_type: 'status' });
      loadAdminApplications();
    } else if (el.id === 'adminAppsLangSel' && e.type === 'change') {
      if ((el.value || '') === state.adminAppsLang) return;
      state.adminAppsLang = el.value || ''; state.adminAppsCursor = null;
      trackEvent('queue_filter_used', { filter_type: 'language' });
      loadAdminApplications();
    } else if (el.id === 'mqStatusSel' && e.type === 'change') {
      if ((el.value || '') === state.mgrQueueStatus) return;
      state.mgrQueueStatus = el.value || ''; state.mgrQueueCursor = null;
      trackEvent('queue_filter_used', { filter_type: 'status' });
      loadManagerQueue();
    } else if (el.id === 'mqLangSel' && e.type === 'change') {
      if ((el.value || '') === state.mgrQueueLang) return;
      state.mgrQueueLang = el.value || ''; state.mgrQueueCursor = null;
      trackEvent('queue_filter_used', { filter_type: 'language' });
      loadManagerQueue();
    } else if (el.id === 'mqBandSel' && e.type === 'change') {
      if ((el.value || '') === state.mgrQueueBand) return;
      state.mgrQueueBand = el.value || ''; state.mgrQueueCursor = null;
      trackEvent('queue_filter_used', { filter_type: 'score_band' });
      loadManagerQueue();
    } else if (el.id === 'mqMismatchChk' && e.type === 'change') {
      if (!!el.checked === !!state.mgrQueueMismatchOnly) return;
      state.mgrQueueMismatchOnly = !!el.checked; state.mgrQueueCursor = null;
      trackEvent('queue_filter_used', { filter_type: 'mismatch_only' });
      loadManagerQueue();
    }
  };
  document.addEventListener('change', _handleSelectEvent, true);
  document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'globalLangSelect') _handleSelectEvent(e);
  }, true);

  // Track allowlisted outbound links (video / prd / github / kaggle) without sending raw URLs
  document.addEventListener('click', (e) => {
    const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    const href = String(a.getAttribute('href') || '').toLowerCase();
    if (!href) return;
    let linkType = null;
    if (href.includes('github.com')) linkType = 'github';
    else if (href.includes('kaggle.com')) linkType = 'kaggle';
    else if (href.includes('youtube.com') || href.includes('youtu.be') || href.includes('vimeo.com')) linkType = 'video';
    else if (href.includes('prd_full') || href.includes('/prd')) linkType = 'prd';
    if (linkType) trackEvent('outbound_link_click', { link_type: linkType });
  }, true);

  // Close avatar, notification & language dropdowns smoothly on any outside click (zero re-render!)
  document.addEventListener('click', (e) => {
    if (!state.avatarMenuOpen && !state.notifOpen && !state.langMenuOpen) return;
    const tgt = e.target && e.target.closest ? e.target : null;
    if (tgt && (tgt.closest('#notifDropdown') || tgt.closest('#avatarDropdown') || tgt.closest('#notifBtn') || tgt.closest('#avatarMenuBtn') || tgt.closest('#langMenuPopover') || tgt.closest('#langMenuTrigger'))) return;
    state.avatarMenuOpen = false;
    state.notifOpen = false;
    state.mobileMenuOpen = false;
    const _sbClose = document.querySelector('.sidebar');
    const _bdClose = document.getElementById('mobileSideBackdrop');
    if (_sbClose) _sbClose.classList.remove('mobile-open');
    if (_bdClose) _bdClose.classList.remove('open');
    state.langMenuOpen = false;
    const mEl = document.getElementById('avatarDropdown');
    const nEl = document.getElementById('notifDropdown');
    const pEl = document.getElementById('langMenuPopover');
    const aBtn = document.getElementById('avatarMenuBtn');
    const lBtn = document.getElementById('langMenuTrigger');
    if (mEl) mEl.classList.add('hidden');
    if (nEl) nEl.classList.add('hidden');
    if (pEl) pEl.classList.add('hidden');
    if (aBtn) aBtn.setAttribute('aria-expanded', 'false');
    if (lBtn) lBtn.setAttribute('aria-expanded', 'false');
  });

  // Cmd/Ctrl + K opens global Command Palette; Escape closes popovers/dropdowns
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      state.cmdkOpen = !state.cmdkOpen;
      renderCmdK();
      if (state.cmdkOpen) runGlobalSearch(state.cmdkQuery);
    } else if (e.key === 'Escape') {
      if (state.cmdkOpen) {
        state.cmdkOpen = false;
        renderCmdK();
      }
      if (state.avatarMenuOpen || state.notifOpen || state.langMenuOpen || state.mobileMenuOpen) {
        state.avatarMenuOpen = false;
        state.notifOpen = false;
        state.langMenuOpen = false;
        state.mobileMenuOpen = false;
        const _sb = document.querySelector('.sidebar');
        const _bd = document.getElementById('mobileSideBackdrop');
        if (_sb) _sb.classList.remove('mobile-open');
        if (_bd) _bd.classList.remove('open');
        const mEl = document.getElementById('avatarDropdown');
        const nEl = document.getElementById('notifDropdown');
        const pEl = document.getElementById('langMenuPopover');
        const aBtn = document.getElementById('avatarMenuBtn');
        const lBtn = document.getElementById('langMenuTrigger');
        if (mEl) mEl.classList.add('hidden');
        if (nEl) nEl.classList.add('hidden');
        if (pEl) pEl.classList.add('hidden');
        if (aBtn) aBtn.setAttribute('aria-expanded', 'false');
        if (lBtn) lBtn.setAttribute('aria-expanded', 'false');
      }
    }
  });

  const LANDING_ANCHORS = new Set(['how-it-works', 'homePlayground', 'samples', 'faq']);
  const INFO_PAGES = new Set(['terms', 'privacy', 'how-to-use', 'fair-terms']);

  function parseHashRoute() {
    const hash = (window.location.hash || '').replace(/^#/, '');
    if (!hash || hash === 'landing') return { route: 'landing', sub: '', anchor: '' };
    if (LANDING_ANCHORS.has(hash)) return { route: 'landing', sub: '', anchor: hash };
    if (INFO_PAGES.has(hash)) return { route: 'info', sub: hash, anchor: '' };
    if (hash === 'login') return { route: 'login', sub: '', anchor: '' };
    if (hash === 'owner' || hash.startsWith('owner/')) return { route: 'owner', sub: hash.split('/')[1] || 'overview', anchor: '' };
    if (hash === 'manager' || hash.startsWith('manager/')) return { route: 'manager', sub: hash.split('/')[1] || 'analytics', anchor: '' };
    if (hash === 'admin/tables') return { route: 'admin', sub: 'applications', anchor: '' };
    if (hash === 'admin' || hash.startsWith('admin/')) return { route: 'admin', sub: hash.split('/')[1] || 'analytics', anchor: '' };
    return { route: '404', sub: '', anchor: '' };
  }

  async function boot() {
    // Synchronously resolve target route + enforce role guard BEFORE first render (zero homepage flash!)
    const initial = parseHashRoute();
    const guarded = enforceRouteAccess(initial.route, initial.sub);
    state.route = guarded.route;
    if (guarded.sub) state.subTab = guarded.sub;
    const targetHash = state.route === 'landing' ? (initial.anchor ? `#${initial.anchor}` : '#landing')
      : (state.route === 'info' ? `#${state.subTab || 'terms'}`
      : (state.route === 'login' ? '#login'
      : (state.route === '404' ? window.location.hash : `#${state.route}/${state.subTab}`)));
    if (window.history && window.history.replaceState && targetHash && state.route !== '404') {
      window.history.replaceState(null, '', targetHash);
    }
    trackPageView(state.route, state.subTab, { initial: true });
    if (window.ELTour && window.ELTour.registerBridge) {
      const TOUR_ROLE_EMAIL = {
        owner: 'owner@demo.easyloan.ai',
        manager: 'manager@demo.easyloan.ai',
        admin: 'admin@demo.easyloan.ai',
      };
      window.ELTour.registerBridge({
        getRoute: () => state.route,
        getSubTab: () => state.subTab,
        snapshotSession: () => ({
          token: state.token,
          user: state.user ? { ...state.user } : null,
          route: state.route,
          subTab: state.subTab,
          activeDemoId: state.activeDemoId,
        }),
        goSubTab: async (tab) => {
          if (!tab || state.subTab === tab) return;
          await switchSubTab(tab, { bypassDebounce: true });
        },
        ensureRoleAndTab: async (targetRole, targetSubTab) => {
          const sub = targetSubTab || (targetRole === 'owner' ? 'overview' : 'analytics');
          if (state.route !== targetRole) {
            const email = TOUR_ROLE_EMAIL[targetRole];
            if (email) {
              try {
                const r = await fetch('/api/auth/login', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ identifier: email, password: 'demo1234' }),
                });
                const data = await r.json();
                if (r.ok && data.token && data.user) {
                  saveSession(data.token, data.user);
                  await navigate(targetRole, sub, { fromTour: true, instant: true, pushHistory: false });
                }
              } catch (_) {
                /* keep tour resilient */
              }
            }
          } else if (state.subTab !== sub) {
            await switchSubTab(sub, { bypassDebounce: true });
          }
          if (targetRole === 'owner') {
            if (!state.currentResult && state.demos.length) {
              await selectDemo('sri-lakshmi-kirana');
            }
            if (sub === 'application' && !state.ownerAppsLoaded) await loadOwnerApps();
          } else if (targetRole === 'manager') {
            if (sub === 'queue' && !state.mgrQueueData) await loadManagerQueue();
            else if (sub === 'decisions' && !state.decisions.length) await loadDecisions();
            else if ((sub === 'analytics' || sub === 'portfolio') && !state.mgrAnalyticsV7) await loadManagerData();
          } else if (targetRole === 'admin') {
            if (sub === 'applications' && !state.adminAppsData) await loadAdminApplications();
            else if (sub === 'managers' && !state.adminMgrsData) await loadAdminManagers();
            else if (sub === 'owners' && !state.adminOwnersData) await loadAdminOwners();
            else if (sub === 'decisions' && !state.decisions.length) await loadDecisions();
          }
        },
        restoreSession: async (snap) => {
          if (!snap || !snap.token || !snap.user) return;
          const changedUser = state.token !== snap.token || !state.user || state.user.email !== snap.user.email;
          const changedRealPreview = !isDemoUser(snap.user) && state.activeDemoId !== snap.activeDemoId;
          if (changedUser || changedRealPreview) {
            saveSession(snap.token, snap.user);
            await navigate(snap.route || routeForRole(snap.user.role), snap.subTab, {
              fromTour: true,
              instant: true,
              pushHistory: false,
            });
          } else if (snap.subTab && state.subTab !== snap.subTab) {
            await switchSubTab(snap.subTab, { bypassDebounce: true });
          }
        },
      });
    }
    render();

    const [hR, dR, sR, aR, psR] = await Promise.all([
      fetch('/health'), fetch('/api/demos'), fetch('/api/samples'), fetch('/api/auth/config'), fetch('/api/public/stats'),
    ]);
    state.health = await hR.json();
    state.demos = (await dR.json()).demos || [];
    state.samples = (await sR.json()).samples || [];
    state.authConfig = await aR.json();
    if (psR && psR.ok) state.publicStats = await psR.json();
    const anR = await fetch('/api/analytics');
    if (anR.ok) state.analytics = await anR.json();

    if (state.route === 'owner' || state.route === 'manager' || state.route === 'admin') {
      await navigate(state.route, state.subTab, { pushHistory: false });
    } else if (state.route === 'landing' && initial.anchor) {
      await navigate('landing', '', { pushHistory: false, anchor: initial.anchor });
    } else {
      render();
    }
    const handleHistoryNav = () => {
      const target = parseHashRoute();
      const g = enforceRouteAccess(target.route, target.sub);
      if (g.route === 'landing' && target.anchor && state.route === 'landing') {
        scrollToLandingSection(target.anchor);
        return;
      }
      if (g.route === 'info' && state.route === 'info' && swapInfoPageInPlace(g.sub, false)) {
        return;
      }
      if (g.route !== state.route || (g.sub && g.sub !== state.subTab) || (g.route === 'landing' && target.anchor)) {
        navigate(g.route, g.sub, { pushHistory: false, instant: true, anchor: target.anchor || '' });
      }
    };
    window.addEventListener('hashchange', handleHistoryNav);
    window.addEventListener('popstate', handleHistoryNav);
    window.addEventListener('resize', () => { syncInfoPillThumbs(false); syncAllSegmentedThumbs(); });
  }

  boot();
})();
