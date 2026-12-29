/* EasyLoan AI — Phase 11.37 Interactive First-Time Guided Product Tour
 * Role-aware spotlight walkthrough for Business Applicant, Bank Manager, and Admin.
 * Plain language only — zero technical jargon, smooth window.scrollTo, prefers-reduced-motion safe.
 */
(function () {
  const STORAGE_PREFIX = 'easyloan_tour_v1_done::';

  const ROLE_BADGE = {
    owner: 'Business Applicant Tour',
    manager: 'Bank Manager Tour',
    admin: 'Admin Tour',
  };

  const ROLE_STEPS = {
    owner: [
      {
        title: 'Welcome to EasyLoan AI',
        icon: 'sparkles',
        target: null,
        desc: 'Take a quick 60-second walkthrough of your dashboard. You will see how to upload statements, understand your 0–100 score, read your safe loan offer, check card calculation hints, and switch across 13 Indian languages.',
      },
      {
        title: 'Sidebar & Workspace Identity',
        icon: 'layout-dashboard',
        targets: ['.sidebar .side-nav', '.mobile-nav'],
        desc: 'Switch effortlessly between Overview, My Application, Documents, Sample Packs, Help, and Settings. Your active business name and profile badge stay pinned at the top.',
      },
      {
        title: '13 Indian Languages & Quick Search',
        icon: 'languages',
        targets: ['.topbar-right .lang-select-wrap', '.topbar'],
        desc: 'Switch the full workspace into Hindi, Telugu, Tamil, Urdu (right-to-left), and 9 more Indian languages anytime — or press ⌘K to jump directly to any section.',
      },
      {
        title: 'Upload Your Statements',
        icon: 'upload',
        targets: ['#uploadZone', '#ownerUploadSlot'],
        desc: 'Drop your 6-month bank statement, GST return summary, and UPI export here, then click Extract & Score to watch live verification progress and calculate your readiness score.',
      },
      {
        title: 'Explore 5 Built-In Sample Shops',
        icon: 'store',
        targets: ['#ownerDemoSlot'],
        desc: 'Click any sample business — including QuickDeals Wholesale (HOLD) — to preview real scores, safe loan offers, and GST–bank verification flags instantly.',
      },
      {
        title: 'KPI Scorecards & ? Calculation Hints',
        icon: 'gauge',
        targets: ['.pastel-kpi-4 .card-hint-btn', '.pastel-kpi-4'],
        hintDemo: true,
        desc: 'Track your Credit Score, Safe Loan Amount, Monthly Surplus, and Document Readiness at a glance. Every KPI and chart card includes a small ? icon you can click anytime.',
      },
      {
        title: 'Visual Cashflow & Peer Charts',
        icon: 'bar-chart-3',
        targets: ['#ownerChartsSlot .grid-12'],
        skipIfMissing: true,
        desc: 'Compare your 5 credit factors and 6-month inflows vs outflows directly against typical shops in your sector, complete with exact document page references.',
      },
      {
        title: 'What-If EMI Comfort Simulator',
        icon: 'wallet',
        targets: ['.emi-gauge-box', '#ownerChartsSlot .p7-slider'],
        skipIfMissing: true,
        desc: 'Slide loan amounts and switch between 18, 24, and 36-month tenure tabs to see your estimated monthly payment comfortably balanced against verified surplus.',
      },
      {
        title: 'Multilingual Summary & Submit to Bank',
        icon: 'clipboard-check',
        targets: ['#ownerSubmitBtn', '#tourReplayBtn'],
        desc: 'Read your plain-language offer summary in your own language, print a clean A4 PDF report, and submit your file to a branch manager. Replay this tour anytime via Tour in the top bar.',
      },
    ],

    manager: [
      {
        title: 'Welcome to the Branch Credit Desk',
        icon: 'landmark',
        target: null,
        desc: 'This quick walkthrough covers your branch analytics, held GST–bank verification alerts, card calculation hints, inspection drawer, and audit-ready decision workflow.',
      },
      {
        title: 'Branch Navigation & Held Badge',
        icon: 'layout-dashboard',
        targets: ['.sidebar .side-nav', '.mobile-nav'],
        desc: 'Move cleanly between Analytics, Approval Queue (showing the live held count badge), Portfolio, Decisions audit log, Help, and Settings.',
      },
      {
        title: "Priority Alerts & Today's Priority File",
        icon: 'alert-triangle',
        targets: ['.insight-card', '.welcome-banner'],
        desc: "Spot pending review files and GST–bank verification holds (>25% gap) immediately, then open Today's Priority File straight into the detailed review drawer.",
      },
      {
        title: 'Branch KPIs & ? Formula Hints',
        icon: 'gauge',
        targets: ['.pastel-kpi-4 .card-hint-btn', '.pastel-kpi-4'],
        hintDemo: true,
        desc: 'Monitor Pending Review, Approved This Month, Held for Verification, and Avg Decision Time. Click the ? hint button on any card to see what values it evaluates and how it is calculated.',
      },
      {
        title: 'Queue Status, Trends & Sector Radar',
        icon: 'bar-chart-3',
        targets: ['#shellMain .donut-wrap', '#shellMain .grid-12:nth-of-type(2)'],
        skipIfMissing: true,
        desc: 'Toggle 6m or YTD monthly volume, inspect approval rates by business type, and keep watch over balanced portfolio risk factors.',
      },
      {
        title: 'Recent Submissions & Decision Timeline',
        icon: 'clipboard-check',
        targets: ['#shellMain .feed-item', '#shellMain .timeline'],
        skipIfMissing: true,
        desc: 'Click any business to open the Inspection Drawer — verify document page citations, masked last-4 IDs, preview the A4 PDF report, and record Approve, Hold, or Reject with a clear reason.',
      },
      {
        title: 'Instant Search (⌘K), Alerts & Tour Replay',
        icon: 'search',
        targets: ['#tourReplayBtn', '#topbarSearch'],
        desc: 'Press ⌘K to search across 1,00,000+ indexed applications, check notification alerts, and replay this walkthrough anytime using the Tour button in the top bar.',
      },
    ],

    admin: [
      {
        title: 'Welcome to Platform Oversight',
        icon: 'shield-check',
        target: null,
        desc: 'Take a fast walkthrough of platform-wide analytics across 10,000+ users and 1,00,000+ indexed applications, date filtering, heritage language previews, and card calculation hints.',
      },
      {
        title: 'Overview & Management Navigation',
        icon: 'layout-dashboard',
        targets: ['.sidebar .side-nav', '.mobile-nav'],
        desc: 'Switch between Platform Analytics, All Applications (with instant date presets), Banks & Managers, Business Applicants, Decisions & Audit, Sample Packs, and Languages.',
      },
      {
        title: 'Platform KPIs & ? Calculation Hints',
        icon: 'gauge',
        targets: ['.pastel-kpi-4 .card-hint-btn', '.pastel-kpi-4'],
        hintDemo: true,
        desc: 'Track Total Applications, Active Users (10K), Recommended Portfolio Value, and Held Verifications. Click the ? icon on any card to open its full calculation explanation.',
      },
      {
        title: 'Portfolio Charts & One-Click CSV Export',
        icon: 'download',
        targets: ['#adminExportCsvBtn', '#shellMain .donut-wrap'],
        desc: 'Inspect status mix, 6m / YTD monthly volume, and state-by-state approval rates — then export a clean CSV snapshot with a single click.',
      },
      {
        title: '1,00,000+ Applications & Date Filtering',
        icon: 'calendar',
        targets: ["[data-subtab='applications']", '.sidebar .side-nav'],
        desc: 'Filter smoothly by Today, 7d, 30d, 90d, YTD, or custom calendar dates. Every inspection you open automatically writes a transparent audit entry.',
      },
      {
        title: '13 Heritage Language Cards & Role Switcher',
        icon: 'globe',
        targets: ["[data-subtab='languages']", '#avatarMenuBtn'],
        desc: 'Preview all 13 Indian languages with illustrated regional monument cards, or click your top-right avatar to switch between Business Applicant, Bank Manager, and Admin.',
      },
      {
        title: 'Global Search (⌘K) & Replay Anytime',
        icon: 'search',
        targets: ['#tourReplayBtn', '#topbarSearch'],
        desc: 'Use ⌘K to jump straight to any application, shop owner, or partner bank. Replay this product tour anytime via the Tour button in the top bar.',
      },
    ],
  };

  let state = {
    open: false,
    roleKey: 'owner',
    user: null,
    steps: [],
    index: 0,
    pendingTimer: null,
    rafId: null,
    layerEl: null,
    spotlightEl: null,
    dimFullEl: null,
    cardEl: null,
    lastTarget: null,
    keyHandler: null,
    posHandler: null,
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function reducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function storageKey(roleKey, user) {
    const id = (user && (user.uid || user.email)) || 'guest';
    return `${STORAGE_PREFIX}${roleKey || 'owner'}::${String(id).toLowerCase()}`;
  }

  function hasCompleted(roleKey, user) {
    try {
      return window.localStorage.getItem(storageKey(roleKey, user)) === '1';
    } catch (_) {
      return false;
    }
  }

  function markCompleted(roleKey, user) {
    try {
      window.localStorage.setItem(storageKey(roleKey, user), '1');
    } catch (_) {
      /* ignore private mode errors */
    }
  }

  function reset(roleKey, user) {
    try {
      if (roleKey) window.localStorage.removeItem(storageKey(roleKey, user));
      else {
        const keys = [];
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i);
          if (k && k.startsWith(STORAGE_PREFIX)) keys.push(k);
        }
        keys.forEach((k) => window.localStorage.removeItem(k));
      }
    } catch (_) {
      /* ignore */
    }
  }

  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const cs = window.getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity || 1) > 0;
  }

  function findTarget(step) {
    if (!step) return null;
    const list = step.targets || (step.target ? [step.target] : []);
    for (let i = 0; i < list.length; i++) {
      const el = document.querySelector(list[i]);
      if (isVisible(el)) return el;
    }
    return null;
  }

  function resolveSteps(roleKey) {
    const raw = ROLE_STEPS[roleKey] || ROLE_STEPS.owner;
    return raw.filter((s) => {
      if (s.skipIfMissing && !findTarget(s)) return false;
      return true;
    });
  }

  function ensureLayer() {
    if (state.layerEl && document.body.contains(state.layerEl)) return state.layerEl;
    const layer = document.createElement('div');
    layer.id = 'tourLayer';
    layer.className = 'tour-layer';
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'true');
    layer.setAttribute('aria-labelledby', 'tourTitle');
    layer.innerHTML = `
      <div class="tour-dim-full" id="tourDimFull"></div>
      <div class="tour-spotlight" id="tourSpotlight"></div>
      <div class="tour-card" id="tourCard"></div>`;
    document.body.appendChild(layer);
    state.layerEl = layer;
    state.dimFullEl = layer.querySelector('#tourDimFull');
    state.spotlightEl = layer.querySelector('#tourSpotlight');
    state.cardEl = layer.querySelector('#tourCard');

    layer.addEventListener('click', (ev) => {
      if (ev.target === layer || ev.target === state.dimFullEl) close(true);
    });
    return layer;
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function scrollTargetIntoComfortableView(el) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const topSafe = 88;
    const bottomSafe = window.innerHeight - 140;
    if (r.top >= topSafe && r.bottom <= bottomSafe) return;
    const idealTop = Math.max(0, window.scrollY + r.top - Math.max(topSafe, (window.innerHeight - r.height) * 0.28));
    window.scrollTo({ top: idealTop, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  function positionSpotlightAndCard(el) {
    if (!state.open || !state.cardEl || !state.spotlightEl || !state.dimFullEl) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const card = state.cardEl;
    const cardRect = card.getBoundingClientRect();
    const cw = cardRect.width || Math.min(392, vw - 32);
    const ch = cardRect.height || 240;
    const pad = 16;

    if (!el || !isVisible(el)) {
      state.dimFullEl.style.display = 'block';
      state.spotlightEl.style.opacity = '0';
      const left = clamp((vw - cw) / 2, pad, Math.max(pad, vw - cw - pad));
      const top = clamp((vh - ch) / 2, pad, Math.max(pad, vh - ch - pad));
      card.style.left = `${left}px`;
      card.style.top = `${top}px`;
      return;
    }

    state.dimFullEl.style.display = 'none';
    const r = el.getBoundingClientRect();
    const ringPad = r.width < 34 ? 10 : 8;
    const sl = Math.max(6, r.left - ringPad);
    const st = Math.max(6, r.top - ringPad);
    const sw = Math.min(vw - sl - 6, r.width + ringPad * 2);
    const sh = Math.min(vh - st - 6, r.height + ringPad * 2);

    state.spotlightEl.style.left = `${sl}px`;
    state.spotlightEl.style.top = `${st}px`;
    state.spotlightEl.style.width = `${Math.max(24, sw)}px`;
    state.spotlightEl.style.height = `${Math.max(24, sh)}px`;
    state.spotlightEl.style.opacity = '1';

    const gap = 14;
    let cx;
    let cy;

    // Smart placement: below -> above -> right -> left -> bottom-center fallback
    if (st + sh + gap + ch + pad <= vh) {
      cy = st + sh + gap;
      cx = clamp(sl, pad, vw - cw - pad);
    } else if (st - gap - ch >= pad) {
      cy = st - gap - ch;
      cx = clamp(sl, pad, vw - cw - pad);
    } else if (sl + sw + gap + cw + pad <= vw) {
      cx = sl + sw + gap;
      cy = clamp(st, pad, vh - ch - pad);
    } else if (sl - gap - cw >= pad) {
      cx = sl - gap - cw;
      cy = clamp(st, pad, vh - ch - pad);
    } else {
      cx = clamp((vw - cw) / 2, pad, vw - cw - pad);
      cy = clamp(vh - ch - pad, pad, vh - ch - pad);
    }

    card.style.left = `${cx}px`;
    card.style.top = `${cy}px`;
  }

  function schedulePosition() {
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.rafId = requestAnimationFrame(() => {
      state.rafId = null;
      positionSpotlightAndCard(state.lastTarget);
    });
  }

  function renderStep() {
    const step = state.steps[state.index];
    if (!step || !state.cardEl) return;
    const total = state.steps.length;
    const isFirst = state.index === 0;
    const isLast = state.index === total - 1;
    const iconHTML = window.ELIcon ? window.ELIcon(step.icon || 'compass', 18) : '';
    const closeHTML = window.ELIcon ? window.ELIcon('x', 16) : '&times;';
    const badge = ROLE_BADGE[state.roleKey] || 'Guided Tour';

    const hintTipHTML = step.hintDemo ? `
      <div class="tour-hint-tip">
        <span class="tour-q-demo" aria-hidden="true">?</span>
        <span>Look for the circular <strong>?</strong> badge in the corner of any KPI or chart card to open a full calculation explanation.</span>
      </div>` : '';

    const dotsHTML = state.steps.map((_, i) => `
      <button type="button" class="tour-dot ${i === state.index ? 'active' : ''}" data-tour-dot="${i}" aria-label="Go to step ${i + 1}"></button>`
    ).join('');

    state.cardEl.innerHTML = `
      <div class="tour-card-top">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="tour-step-pill">${state.index + 1} / ${total}</span>
          <span class="tour-role-chip">${esc(badge)}</span>
        </div>
        <button type="button" class="tour-close-btn" id="tourCloseBtn" aria-label="Close product tour">${closeHTML}</button>
      </div>
      <div class="tour-head">
        <span class="tour-icon-badge">${iconHTML}</span>
        <h3 id="tourTitle">${esc(step.title)}</h3>
      </div>
      <p class="tour-desc">${esc(step.desc)}</p>
      ${hintTipHTML}
      <div class="tour-dots" role="tablist" aria-label="Tour progress">${dotsHTML}</div>
      <div class="tour-foot">
        <button type="button" class="btn btn-ghost btn-sm" id="tourSkipBtn">Skip tour</button>
        <div style="display:flex;gap:8px;">
          ${isFirst ? '' : '<button type="button" class="btn btn-outline btn-sm" id="tourPrevBtn">Back</button>'}
          <button type="button" class="btn btn-accent btn-sm" id="tourNextBtn">${isLast ? 'Finish Tour' : 'Next'}</button>
        </div>
      </div>`;

    state.cardEl.querySelector('#tourCloseBtn').onclick = () => close(true);
    state.cardEl.querySelector('#tourSkipBtn').onclick = () => close(true);
    const prevBtn = state.cardEl.querySelector('#tourPrevBtn');
    if (prevBtn) prevBtn.onclick = () => goTo(state.index - 1);
    const nextBtn = state.cardEl.querySelector('#tourNextBtn');
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (isLast) close(true);
        else goTo(state.index + 1);
      };
    }
    state.cardEl.querySelectorAll('[data-tour-dot]').forEach((dot) => {
      dot.onclick = () => goTo(Number(dot.dataset.tourDot || 0));
    });

    const target = findTarget(step);
    state.lastTarget = target;
    if (target) {
      scrollTargetIntoComfortableView(target);
      requestAnimationFrame(() => positionSpotlightAndCard(target));
      setTimeout(() => {
        if (state.open && state.lastTarget === target) positionSpotlightAndCard(target);
      }, reducedMotion() ? 20 : 280);
    } else {
      requestAnimationFrame(() => positionSpotlightAndCard(null));
    }
  }

  function goTo(idx) {
    if (!state.open) return;
    if (idx < 0 || idx >= state.steps.length) return;
    state.index = idx;
    renderStep();
  }

  function bindGlobalListeners() {
    if (!state.keyHandler) {
      state.keyHandler = (ev) => {
        if (!state.open) return;
        if (ev.key === 'Escape') {
          ev.preventDefault();
          close(true);
        } else if (ev.key === 'ArrowRight') {
          ev.preventDefault();
          if (state.index < state.steps.length - 1) goTo(state.index + 1);
          else close(true);
        } else if (ev.key === 'ArrowLeft') {
          ev.preventDefault();
          if (state.index > 0) goTo(state.index - 1);
        }
      };
      document.addEventListener('keydown', state.keyHandler);
    }
    if (!state.posHandler) {
      state.posHandler = () => {
        if (!state.open) return;
        schedulePosition();
      };
      window.addEventListener('resize', state.posHandler);
      window.addEventListener('scroll', state.posHandler, true);
    }
  }

  function unbindGlobalListeners() {
    if (state.keyHandler) {
      document.removeEventListener('keydown', state.keyHandler);
      state.keyHandler = null;
    }
    if (state.posHandler) {
      window.removeEventListener('resize', state.posHandler);
      window.removeEventListener('scroll', state.posHandler, true);
      state.posHandler = null;
    }
  }

  function start(roleKey, user, opts) {
    const options = opts || {};
    if (state.pendingTimer) {
      clearTimeout(state.pendingTimer);
      state.pendingTimer = null;
    }
    const normalizedRole = ROLE_STEPS[roleKey] ? roleKey : 'owner';
    if (!options.force && hasCompleted(normalizedRole, user)) return false;
    if (!document.querySelector('.app-shell')) return false;

    const steps = resolveSteps(normalizedRole);
    if (!steps.length) return false;

    state.roleKey = normalizedRole;
    state.user = user || null;
    state.steps = steps;
    state.index = 0;
    state.open = true;

    const layer = ensureLayer();
    bindGlobalListeners();
    renderStep();
    requestAnimationFrame(() => layer.classList.add('open'));
    return true;
  }

  function close(markDone) {
    if (state.pendingTimer) {
      clearTimeout(state.pendingTimer);
      state.pendingTimer = null;
    }
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
    if (markDone) markCompleted(state.roleKey, state.user);
    state.open = false;
    state.lastTarget = null;
    unbindGlobalListeners();
    if (state.layerEl) {
      state.layerEl.classList.remove('open');
      const ref = state.layerEl;
      state.layerEl = null;
      state.spotlightEl = null;
      state.dimFullEl = null;
      state.cardEl = null;
      setTimeout(() => {
        if (ref && ref.parentNode) ref.parentNode.removeChild(ref);
      }, reducedMotion() ? 0 : 220);
    }
  }

  function maybeStartFirstLogin(roleKey, user) {
    const normalizedRole = ROLE_STEPS[roleKey] ? roleKey : null;
    if (!normalizedRole || !user) return;
    if (state.open || hasCompleted(normalizedRole, user)) return;
    if (state.pendingTimer) clearTimeout(state.pendingTimer);
    state.pendingTimer = setTimeout(() => {
      state.pendingTimer = null;
      if (state.open || hasCompleted(normalizedRole, user)) return;
      if (!document.querySelector('.app-shell')) return;
      start(normalizedRole, user, { force: false });
    }, 450);
  }

  window.ELTour = {
    start,
    maybeStartFirstLogin,
    close,
    isOpen: () => !!state.open,
    hasCompleted,
    reset,
  };
})();
