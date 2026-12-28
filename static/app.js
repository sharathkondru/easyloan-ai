/* EasyLoan AI — Phase 3 Interactive Frontend Controller */
(function () {
  const CIRC = 2 * Math.PI * 78;
  const STORAGE_TOKEN = 'easyloan_token';
  const STORAGE_USER = 'easyloan_user';

  const state = {
    view: 'landing', // 'landing' | 'owner' | 'manager'
    ownerPane: 'apply', // 'apply' | 'status'
    lang: 'en',
    health: null,
    authConfig: null,
    token: localStorage.getItem(STORAGE_TOKEN) || null,
    user: JSON.parse(localStorage.getItem(STORAGE_USER) || 'null'),
    authRoleChoice: 'business_owner',
    demos: [],
    samples: [],
    selectedFiles: [],
    activeDemoId: null,
    activeBusinessData: null,
    currentResult: null,
    memo: null,
    memoTab: 'owner',
    queueFilter: 'ALL',
    applications: [],
    selectedApp: null,
    inspTab: 'factors',
  };

  const $ = (id) => document.getElementById(id);

  function t(key) {
    const dict = (window.EASYLOAN_I18N && window.EASYLOAN_I18N[state.lang]) || {};
    const en = (window.EASYLOAN_I18N && window.EASYLOAN_I18N.en) || {};
    return dict[key] || en[key] || key;
  }

  function authHeaders(extra = {}) {
    const h = { ...extra };
    if (state.token) h.Authorization = `Bearer ${state.token}`;
    return h;
  }

  function saveSession(token, user) {
    state.token = token;
    state.user = user;
    if (token && user) {
      localStorage.setItem(STORAGE_TOKEN, token);
      localStorage.setItem(STORAGE_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_TOKEN);
      localStorage.removeItem(STORAGE_USER);
    }
    renderAuthBar();
  }

  function fmtINR(n) {
    const val = Math.round(Number(n || 0));
    if (val >= 100000) return `Rs ${(val / 100000).toFixed(1)} lakh`;
    return `Rs ${val.toLocaleString('en-IN')}`;
  }

  function showError(id, msg) {
    const el = $(id);
    if (!el) return;
    if (!msg) { el.textContent = ''; el.classList.remove('show'); return; }
    el.textContent = msg;
    el.classList.add('show');
  }

  function applyTranslations() {
    const langMeta = (window.EASYLOAN_LANGUAGES || []).find((l) => l.code === state.lang) || { dir: 'ltr' };
    document.documentElement.lang = state.lang;
    document.documentElement.dir = langMeta.dir || 'ltr';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    $('ownerNotesInput').placeholder = t('submit_note_ph');
    $('decisionReason').placeholder = t('decision_reason_ph');
    $('authEmailInput').placeholder = t('auth_email_ph');
    $('authPassInput').placeholder = t('auth_pass_ph');
    $('authNameInput').placeholder = t('auth_name_ph');

    if (state.health) {
      $('modeText').textContent = state.health.gemini_configured
        ? `${t('mode_live')} · ${state.health.gemini_model}`
        : t('mode_demo');
      const p = state.health.persistence || {};
      $('persistencePill').textContent = `${t('persistence_lbl')}: ${p.mode || 'in_memory'}`;
    } else {
      $('modeText').textContent = t('mode_checking');
    }
    if (state.currentResult) {
      $('mismatchChip').textContent = `${t('mismatch_lbl')}: ${Math.round(state.currentResult.gst_bank_mismatch_pct || 0)}%`;
    }
    if (state.memo) renderMemo();
  }

  function renderAuthBar() {
    const badge = $('userBadge');
    const signInBtn = $('openAuthBtn');
    const signOutBtn = $('signOutBtn');
    if (state.user) {
      const roleShort = state.user.role === 'bank_manager' ? 'Manager' : 'Owner';
      badge.textContent = `${state.user.display_name || state.user.email} (${roleShort})`;
      badge.classList.remove('hidden');
      signInBtn.classList.add('hidden');
      signOutBtn.classList.remove('hidden');
      $('ownerSessionPill').textContent = state.user.is_demo
        ? 'Demo Session · Synthetic Data Enabled'
        : `Signed in: ${state.user.email} (Private Data Only)`;
    } else {
      badge.classList.add('hidden');
      signInBtn.classList.remove('hidden');
      signOutBtn.classList.add('hidden');
      $('ownerSessionPill').textContent = 'Guest Preview · Demo Mode';
    }
  }

  function setView(view) {
    state.view = view;
    $('landingView').classList.toggle('hidden', view !== 'landing');
    $('ownerView').classList.toggle('hidden', view !== 'owner');
    $('managerView').classList.toggle('hidden', view !== 'manager');
    $('navLandingBtn').classList.toggle('active', view === 'landing');
    $('navOwnerBtn').classList.toggle('active', view === 'owner');
    $('navManagerBtn').classList.toggle('active', view === 'manager');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (view === 'owner' && !state.currentResult && state.demos.length) {
      selectDemo(state.demos[0].id);
    }
    if (view === 'owner' && state.ownerPane === 'status') {
      loadOwnerApplications();
    }
    if (view === 'manager') {
      loadManagerData();
    }
  }

  function setOwnerPane(pane) {
    state.ownerPane = pane;
    $('ownerTabApply').classList.toggle('active', pane === 'apply');
    $('ownerTabStatus').classList.toggle('active', pane === 'status');
    $('ownerApplyPane').classList.toggle('hidden', pane !== 'apply');
    $('ownerStatusPane').classList.toggle('hidden', pane !== 'status');
    if (pane === 'status') loadOwnerApplications();
  }

  // ---------------- Auth Flows ----------------
  async function enterDemo(role) {
    const resp = await fetch('/api/auth/demo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    const data = await resp.json();
    saveSession(data.token, data.user);
    closeAuthModal();
    setView(role === 'bank_manager' ? 'manager' : 'owner');
  }

  function openAuthModal() {
    showError('authError', '');
    $('authModal').classList.remove('hidden');
    if (state.authConfig && state.authConfig.firebase_setup_note) {
      $('authProviderNote').textContent = state.authConfig.firebase_setup_note;
    }
  }

  function closeAuthModal() {
    $('authModal').classList.add('hidden');
  }

  async function handleEmailAuth(ev) {
    ev.preventDefault();
    showError('authError', '');
    const email = $('authEmailInput').value.trim();
    const password = $('authPassInput').value;
    const display_name = $('authNameInput').value.trim();
    try {
      const resp = await fetch('/api/auth/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, display_name, role: state.authRoleChoice }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.detail || 'Authentication failed');
      saveSession(data.token, data.user);
      closeAuthModal();
      setView(data.user.role === 'bank_manager' ? 'manager' : 'owner');
    } catch (e) {
      showError('authError', e.message);
    }
  }

  async function handleGoogleSignIn() {
    showError('authError', '');
    if (state.authConfig && state.authConfig.firebase_configured && window.firebase) {
      try {
        const provider = new window.firebase.auth.GoogleAuthProvider();
        const cred = await window.firebase.auth().signInWithPopup(provider);
        const idToken = await cred.user.getIdToken();
        const resp = await fetch('/api/auth/firebase', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id_token: idToken, role: state.authRoleChoice }),
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.detail || 'Firebase sign-in failed');
        saveSession(data.token, data.user);
        closeAuthModal();
        setView(data.user.role === 'bank_manager' ? 'manager' : 'owner');
      } catch (e) {
        showError('authError', e.message || 'Google Sign-In cancelled');
      }
      return;
    }
    showError(
      'authError',
      'Google OAuth requires Firebase Web App keys (FIREBASE_API_KEY / FIREBASE_AUTH_DOMAIN). Use Email sign-in below or 1-click Demo buttons above.'
    );
  }

  // ---------------- Sample Packs & Demos ----------------
  function renderSamples() {
    const grid = $('sampleGrid');
    grid.innerHTML = '';
    state.samples.forEach((s) => {
      const card = document.createElement('div');
      card.className = 'sample-card';
      const head = document.createElement('div');
      head.className = 'sample-head';
      const name = document.createElement('div');
      name.className = 'sample-name';
      name.textContent = s.title;
      const chip = document.createElement('span');
      chip.className = 'score-chip' + (s.expected_status === 'HOLD' ? ' held' : '');
      chip.textContent = `${s.expected_score}/100`;
      head.append(name, chip);

      const meta = document.createElement('div');
      meta.className = 'sample-meta';
      meta.textContent = `${s.filename} · ${s.expected_offer}`;

      const acts = document.createElement('div');
      acts.className = 'sample-actions';
      const dl = document.createElement('a');
      dl.className = 'btn btn-outline btn-sm';
      dl.href = s.download_url;
      dl.download = s.filename;
      dl.textContent = t('btn_download');

      const testBtn = document.createElement('button');
      testBtn.type = 'button';
      testBtn.className = 'btn btn-sm';
      testBtn.textContent = t('btn_test_sample');
      testBtn.onclick = () => runSampleUpload(s);

      acts.append(dl, testBtn);
      card.append(head, meta, acts);
      grid.appendChild(card);
    });
  }

  async function runSampleUpload(sample) {
    showError('ownerError', '');
    const prog = $('extractProgress');
    prog.classList.remove('hidden');
    $('extractProgressText').textContent = `Uploading ${sample.filename} -> extracting facts & page citations...`;
    try {
      const pdfResp = await fetch(sample.download_url);
      const blob = await pdfResp.blob();
      const file = new File([blob], sample.filename, { type: 'application/pdf' });
      await extractAndScoreFiles([file]);
    } catch (e) {
      showError('ownerError', e.message || 'Sample test failed');
    } finally {
      prog.classList.add('hidden');
    }
  }

  function renderDemos() {
    const grid = $('demoGrid');
    grid.innerHTML = '';
    state.demos.forEach((d) => {
      const p = d.preview;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'demo-card' + (state.activeDemoId === d.id ? ' active' : '');
      btn.onclick = () => selectDemo(d.id);
      const top = document.createElement('div');
      top.className = 'demo-top';
      const tag = document.createElement('span');
      tag.className = 'syn-tag';
      tag.textContent = t('badge_synthetic');
      const sc = document.createElement('span');
      sc.className = 'score-chip' + (p.held ? ' held' : '');
      sc.textContent = `${p.total_score}/100`;
      top.append(tag, sc);

      const nm = document.createElement('div'); nm.className = 'demo-name'; nm.textContent = d.business_name;
      const sec = document.createElement('div'); sec.className = 'demo-sector'; sec.textContent = `${d.sector} · ${d.location}`;
      const out = document.createElement('div');
      out.className = 'demo-outcome' + (p.held ? ' held' : '');
      out.textContent = p.held
        ? `HELD · ${Math.round(p.gst_bank_mismatch_pct)}%`
        : (p.loan_recommendation ? `${p.loan_recommendation.recommended_amount_display} / ${p.loan_recommendation.tenure_months}m` : p.status);
      btn.append(top, nm, sec, out);
      grid.appendChild(btn);
    });
  }

  function formatMetrics(f) {
    const m = f.metrics || {};
    switch (f.key) {
      case 'cashflow_stability': return `CV ${m.inflow_volatility_cv} · ${m.positive_cashflow_months}/${m.months_analyzed} months`;
      case 'repayment_capacity': return `Inflow ${fmtINR(m.avg_monthly_inflow)} · Outflow ${fmtINR(m.avg_monthly_outflow)} · EMI ${fmtINR(m.existing_monthly_emi)} · Surplus ${fmtINR(m.verified_monthly_surplus)}`;
      case 'customer_concentration': return `Top 1: ${m.top_customer_share_pct}% · Top 3: ${m.top_3_customers_share_pct}%`;
      case 'banking_discipline': return `Bounces (6m): ${m.cheque_bounces_6m} · Avg Bal: ${fmtINR(m.avg_monthly_balance)}`;
      case 'documentation_integrity': return `GST ${fmtINR(m.gst_sales_annual)} vs Bank ${fmtINR(m.bank_deposits_annual)} · ${Math.round(m.gst_bank_mismatch_pct)}% · ${m.docs_submitted_count}/3`;
      default: return '';
    }
  }

  function renderChecklistTable(tbodyEl, chk) {
    tbodyEl.innerHTML = '';
    (chk.items || []).forEach((item, idx) => {
      const tr = document.createElement('tr');
      const td1 = document.createElement('td'); td1.textContent = String(idx + 1);
      const td2 = document.createElement('td');
      const strong = document.createElement('strong'); strong.textContent = item.name;
      const cat = document.createElement('div'); cat.style.fontSize = '11px'; cat.style.color = '#5a5854'; cat.textContent = item.category;
      td2.append(strong, cat);
      const td3 = document.createElement('td');
      const st = document.createElement('span'); st.className = 'doc-status ' + item.status.toLowerCase(); st.textContent = item.status;
      td3.appendChild(st);
      const td4 = document.createElement('td'); td4.className = 'masked-id'; td4.textContent = item.masked_id || '—';
      const td5 = document.createElement('td'); td5.textContent = item.missing_hint ? `${item.missing_hint} (${item.score_impact})` : item.score_impact;
      tr.append(td1, td2, td3, td4, td5);
      tbodyEl.appendChild(tr);
    });
  }

  function renderResult(res) {
    state.currentResult = res;
    $('bizName').textContent = res.business_name;
    $('bizMeta').textContent = `${res.sector} · ${res.location}`;
    $('synBadge').textContent = res.is_synthetic ? t('badge_synthetic') : t('badge_uploaded');
    $('scoreNum').textContent = res.total_score;

    const arc = $('scoreArc');
    arc.style.strokeDashoffset = String(CIRC * (1 - Math.max(0, Math.min(100, res.total_score)) / 100));
    arc.style.stroke = res.held || res.status === 'DECLINED' ? '#C7302B' : '#111111';

    const badge = $('statusBadge');
    badge.className = 'status-badge ' + res.status.toLowerCase();
    badge.textContent = res.held ? 'HOLD' : res.status;

    $('mismatchChip').textContent = `${t('mismatch_lbl')}: ${Math.round(res.gst_bank_mismatch_pct || 0)}%`;
    $('mismatchChip').style.color = res.held ? '#C7302B' : '#111111';

    const offerBox = $('offerBox');
    offerBox.innerHTML = '';
    if (res.held) {
      const hb = document.createElement('div'); hb.className = 'hold-banner';
      const title = document.createElement('strong'); title.textContent = t('hold_title');
      const p = document.createElement('span'); p.textContent = res.decision_summary;
      hb.append(title, p); offerBox.appendChild(hb);
    } else if (res.loan_recommendation) {
      const rec = res.loan_recommendation;
      const lbl = document.createElement('div'); lbl.className = 'offer-label'; lbl.textContent = t('offer_label');
      const amt = document.createElement('p'); amt.className = 'offer-amount'; amt.textContent = rec.recommended_amount_display;
      const meta = document.createElement('div'); meta.className = 'offer-meta';
      meta.innerHTML = `
        <div>${t('offer_tenure')}<strong>${rec.tenure_months} ${t('offer_months')}</strong></div>
        <div>${t('offer_rate')}<strong>${rec.annual_interest_rate_pct}% p.a.</strong></div>
        <div>${t('offer_emi')}<strong>${fmtINR(rec.estimated_monthly_emi)}</strong></div>
        <div>${t('offer_surplus')}<strong>${fmtINR(rec.verified_monthly_surplus)}</strong></div>
      `;
      offerBox.append(lbl, amt, meta);
    } else {
      const p = document.createElement('p'); p.textContent = res.decision_summary; p.style.fontSize = '13px'; offerBox.appendChild(p);
    }

    const flags = $('flagsList'); flags.innerHTML = '';
    (res.flags || []).forEach((fl) => { const li = document.createElement('li'); li.textContent = fl; flags.appendChild(li); });

    const list = $('factorList'); list.innerHTML = '';
    (res.factors || []).forEach((f) => {
      const item = document.createElement('div'); item.className = 'factor-item';
      const pct = Math.max(0, Math.min(100, (f.score / f.max_score) * 100));
      const flagged = res.held && f.key === 'documentation_integrity';
      const top = document.createElement('div'); top.className = 'factor-top';
      const nm = document.createElement('span'); nm.className = 'factor-name'; nm.textContent = f.label;
      const sc = document.createElement('span'); sc.className = 'factor-score'; sc.textContent = `${f.score} / ${f.max_score}`;
      top.append(nm, sc);
      const tr = document.createElement('div'); tr.className = 'bar-track';
      const fl = document.createElement('div'); fl.className = 'bar-fill' + (flagged ? ' flagged' : ''); fl.style.width = `${pct}%`;
      tr.appendChild(fl);
      const bot = document.createElement('div'); bot.className = 'factor-bottom';
      const met = document.createElement('span'); met.textContent = formatMetrics(f);
      const src = document.createElement('span'); src.className = 'source-chip'; src.textContent = f.source_page || '—';
      bot.append(met, src);
      item.append(top, tr, bot);
      list.appendChild(item);
    });

    if (res.checklist) {
      $('docReadyChip').textContent = `${t('checklist_ready')}: ${res.checklist.readiness_pct}%`;
      renderChecklistTable($('checklistBody'), res.checklist);
    }
    $('submitOk').classList.remove('show');
  }

  function renderMemo() {
    const body = $('memoBody');
    if (!state.memo) return;
    if (state.memoTab === 'officer') {
      body.dir = 'ltr';
      body.textContent = state.memo.officer_memo || '';
    } else {
      const langMeta = (window.EASYLOAN_LANGUAGES || []).find((l) => l.code === state.lang) || { dir: 'ltr' };
      body.dir = langMeta.dir || 'ltr';
      body.textContent = state.memo.owner_explanation || (state.memo.owner_explanations || {})[state.lang] || (state.memo.owner_explanations || {}).en || '';
    }
    $('memoSourceNote').textContent = state.memo.mode === 'live'
      ? `Gemini Live · ${state.memo.model}`
      : `Fallback · ${state.memo.model}`;
  }

  async function fetchMemo(result) {
    $('memoBody').innerHTML = '<div class="skeleton" style="width:72%;margin-bottom:8px;"></div><div class="skeleton" style="width:95%;margin-bottom:8px;"></div><div class="skeleton" style="width:60%;"></div>';
    try {
      const resp = await fetch('/api/memo', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ engine_output: result, language: state.lang }),
      });
      state.memo = await resp.json();
      renderMemo();
    } catch (e) {
      $('memoBody').textContent = 'Could not generate memo right now. Please click Regenerate Memo.';
    }
  }

  async function selectDemo(id) {
    showError('ownerError', '');
    state.activeDemoId = id;
    state.activeBusinessData = null;
    renderDemos();
    const resp = await fetch('/api/score', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ demo_id: id }),
    });
    const res = await resp.json();
    renderResult(res);
    await fetchMemo(res);
  }

  async function extractAndScoreFiles(files) {
    showError('ownerError', '');
    const prog = $('extractProgress');
    prog.classList.remove('hidden');
    $('extractProgressText').textContent = `${t('btn_extracting')} (${files.map((f) => f.name).join(', ')})`;
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append('files', f));
      const extResp = await fetch('/api/extract', { method: 'POST', headers: authHeaders(), body: fd });
      const extData = await extResp.json();
      if (!extResp.ok) throw new Error(extData.detail || 'Extraction failed');
      state.activeDemoId = null;
      state.activeBusinessData = extData.extracted || extData;
      renderDemos();
      const scoreResp = await fetch('/api/score', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(state.activeBusinessData),
      });
      const res = await scoreResp.json();
      renderResult(res);
      await fetchMemo(res);
    } catch (e) {
      showError('ownerError', e.message || 'Upload analysis failed');
    } finally {
      prog.classList.add('hidden');
    }
  }

  async function submitApplication() {
    showError('ownerError', '');
    const payload = state.activeDemoId
      ? { demo_id: state.activeDemoId, language: state.lang, owner_notes: $('ownerNotesInput').value }
      : { business_data: state.activeBusinessData, language: state.lang, owner_notes: $('ownerNotesInput').value };
    if (!payload.demo_id && !payload.business_data) return;
    $('submitAppBtn').disabled = true;
    try {
      const resp = await fetch('/api/applications', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });
      const rec = await resp.json();
      if (!resp.ok) throw new Error(rec.detail || 'Submission failed');
      const ok = $('submitOk');
      ok.textContent = `${t('submit_ok')} ${rec.id} (${rec.business_name} · ${rec.queue_status})`;
      ok.classList.add('show');
      $('ownerNotesInput').value = '';
    } catch (e) {
      showError('ownerError', e.message);
    } finally {
      $('submitAppBtn').disabled = false;
    }
  }

  async function loadOwnerApplications() {
    const box = $('myAppsContainer');
    box.innerHTML = '<div class="skeleton" style="width:100%;height:42px;margin-bottom:8px;"></div><div class="skeleton" style="width:100%;height:42px;"></div>';
    try {
      const resp = await fetch('/api/applications?scope=mine', { headers: authHeaders() });
      const data = await resp.json();
      const rows = data.applications || [];
      if (!rows.length) {
        box.innerHTML = `<div class="empty-state">${t('status_empty')}</div>`;
        return;
      }
      const wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      const tbl = document.createElement('table');
      tbl.innerHTML = `<thead><tr><th>ID / Business</th><th>Score</th><th>Recommended</th><th>Status</th><th>Decision / Audit</th></tr></thead>`;
      const tb = document.createElement('tbody');
      rows.forEach((a) => {
        const eo = a.engine_output;
        const tr = document.createElement('tr');
        const decNote = a.manager_decision
          ? `${a.manager_decision.decision}: ${a.manager_decision.reason} (${a.manager_decision.decided_by})`
          : (a.audit_trail && a.audit_trail.length ? a.audit_trail[a.audit_trail.length - 1].note : 'Awaiting bank review');
        tr.innerHTML = `
          <td><strong>${a.business_name}</strong><div class="card-sub">${a.id} · ${a.label}</div></td>
          <td><strong>${eo.total_score}/100</strong></td>
          <td>${eo.loan_recommendation ? eo.loan_recommendation.recommended_amount_display : '—'}</td>
          <td><span class="doc-status ${a.queue_status.toLowerCase()}">${a.queue_status}</span></td>
          <td>${decNote}</td>
        `;
        tb.appendChild(tr);
      });
      tbl.appendChild(tb);
      wrap.appendChild(tbl);
      box.innerHTML = '';
      box.appendChild(wrap);
    } catch (e) {
      box.innerHTML = `<div class="empty-state">Error loading applications: ${e.message}</div>`;
    }
  }

  // ---------------- Bank Manager Dashboard ----------------
  function renderBarChart(containerId, dataObj, formatter, accentKeys = []) {
    const el = $(containerId);
    el.innerHTML = '';
    const entries = Object.entries(dataObj || {});
    if (!entries.length) {
      el.innerHTML = '<div class="card-sub">No data yet.</div>';
      return;
    }
    const maxVal = Math.max(1, ...entries.map(([, v]) => Number(v || 0)));
    entries.forEach(([k, v]) => {
      const row = document.createElement('div'); row.className = 'chart-row';
      const lbl = document.createElement('span'); lbl.className = 'chart-lbl'; lbl.textContent = k;
      const bg = document.createElement('div'); bg.className = 'chart-bar-bg';
      const fg = document.createElement('div'); fg.className = 'chart-bar-fg' + (accentKeys.includes(k) ? ' accent' : '');
      fg.style.width = `${(Number(v || 0) / maxVal) * 100}%`;
      bg.appendChild(fg);
      const val = document.createElement('span'); val.className = 'chart-val'; val.textContent = formatter ? formatter(v) : String(v);
      row.append(lbl, bg, val);
      el.appendChild(row);
    });
  }

  async function openManagerInspector(appId) {
    showError('mgrError', '');
    $('inspectorContent').innerHTML = '<div class="skeleton" style="width:80%;margin-bottom:8px;"></div><div class="skeleton" style="width:100%;height:70px;"></div>';
    try {
      const resp = await fetch(`/api/applications/${encodeURIComponent(appId)}`, { headers: authHeaders() });
      const rec = await resp.json();
      state.selectedApp = rec;
      renderInspector();
    } catch (e) {
      $('inspectorContent').innerHTML = `<div class="empty-state">Could not load application details.</div>`;
    }
  }

  async function renderInspector() {
    const rec = state.selectedApp;
    const box = $('inspectorContent');
    if (!rec) {
      $('inspBadge').textContent = '';
      $('decisionControls').classList.add('hidden');
      box.innerHTML = `<div class="empty-state">${t('inspector_empty')}</div>`;
      return;
    }
    const eo = rec.engine_output;
    $('inspBadge').textContent = rec.label;
    $('decisionControls').classList.remove('hidden');

    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
        <div>
          <strong style="font-size:15px;">${rec.business_name}</strong>
          <div class="card-sub">${rec.sector} · ${rec.location} · Score ${eo.total_score}/100 · ${rec.queue_status}</div>
        </div>
        <span class="doc-status ${rec.queue_status.toLowerCase()}">${rec.queue_status}</span>
      </div>
      <div class="segmented" style="margin-bottom:12px;">
        <button type="button" class="${state.inspTab === 'factors' ? 'active' : ''}" id="itFactors">${t('insp_tab_factors')}</button>
        <button type="button" class="${state.inspTab === 'docs' ? 'active' : ''}" id="itDocs">${t('insp_tab_docs')}</button>
        <button type="button" class="${state.inspTab === 'memo' ? 'active' : ''}" id="itMemo">${t('insp_tab_memo')}</button>
      </div>
      <div id="inspTabBody"></div>
    `;

    $('itFactors').onclick = () => { state.inspTab = 'factors'; renderInspector(); };
    $('itDocs').onclick = () => { state.inspTab = 'docs'; renderInspector(); };
    $('itMemo').onclick = () => { state.inspTab = 'memo'; renderInspector(); };

    const body = $('inspTabBody');
    if (state.inspTab === 'factors') {
      const flist = document.createElement('div');
      flist.className = 'factor-list';
      (eo.factors || []).forEach((f) => {
        const div = document.createElement('div');
        div.className = 'factor-item';
        div.innerHTML = `
          <div class="factor-top"><span class="factor-name">${f.label}</span><span class="factor-score">${f.score}/${f.max_score}</span></div>
          <div class="factor-bottom"><span>${formatMetrics(f)}</span><span class="source-chip">${f.source_page || '—'}</span></div>
        `;
        flist.appendChild(div);
      });
      const pre = document.createElement('pre');
      pre.className = 'json-pre';
      pre.textContent = JSON.stringify(rec.extracted_json || {}, null, 2);
      body.append(flist, pre);
    } else if (state.inspTab === 'docs') {
      const wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      const tbl = document.createElement('table');
      tbl.innerHTML = '<thead><tr><th>#</th><th>Doc</th><th>Status</th><th>Masked ID</th><th>Impact</th></tr></thead><tbody></tbody>';
      renderChecklistTable(tbl.querySelector('tbody'), rec.checklist || { items: [] });
      wrap.appendChild(tbl);
      body.appendChild(wrap);
    } else {
      body.innerHTML = '<div class="skeleton" style="width:100%;height:70px;"></div>';
      const mResp = await fetch('/api/memo', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ engine_output: eo, language: rec.language || 'en' }),
      });
      const mData = await mResp.json();
      body.innerHTML = `<div class="memo-body" style="min-height:100px;">${(mData.officer_memo || '').replace(/</g, '&lt;')}</div>`;
    }

    const audit = $('auditList');
    audit.innerHTML = '';
    (rec.audit_trail || []).slice().reverse().forEach((entry) => {
      const li = document.createElement('li');
      const head = document.createElement('strong'); head.textContent = `${entry.action} — ${entry.actor}`;
      const note = document.createElement('div'); note.textContent = entry.note;
      const meta = document.createElement('div'); meta.className = 'audit-meta';
      meta.textContent = `${entry.timestamp}${entry.manager_id ? ' · ' + entry.manager_id : ''}`;
      li.append(head, note, meta);
      audit.appendChild(li);
    });
  }

  function renderQueueTable() {
    const qb = $('queueBody');
    qb.innerHTML = '';
    const filtered = state.applications.filter((a) =>
      state.queueFilter === 'ALL' ? true : a.queue_status === state.queueFilter
    );
    if (!filtered.length) {
      qb.innerHTML = `<tr><td colspan="6"><div class="empty-state">${t('queue_empty')}</div></td></tr>`;
      return;
    }
    filtered.forEach((a) => {
      const eo = a.engine_output;
      const tr = document.createElement('tr');
      const tdB = document.createElement('td');
      const bn = document.createElement('strong'); bn.textContent = a.business_name;
      const bl = document.createElement('div'); bl.style.fontSize = '11px'; bl.style.color = '#5a5854'; bl.textContent = `${a.label} · ${a.language}`;
      tdB.append(bn, bl);
      const tdS = document.createElement('td'); tdS.textContent = `${eo.total_score}/100`;
      const tdA = document.createElement('td'); tdA.textContent = eo.loan_recommendation ? eo.loan_recommendation.recommended_amount_display : '—';
      const tdM = document.createElement('td'); tdM.textContent = `${Math.round(eo.gst_bank_mismatch_pct)}%`;
      if (eo.held) { tdM.style.color = '#C7302B'; tdM.style.fontWeight = '700'; }
      const tdSt = document.createElement('td');
      const stB = document.createElement('span'); stB.className = 'doc-status ' + a.queue_status.toLowerCase(); stB.textContent = a.queue_status;
      tdSt.appendChild(stB);
      const tdAct = document.createElement('td');
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn-outline btn-sm';
      btn.textContent = t('btn_inspect');
      btn.onclick = () => openManagerInspector(a.id);
      tdAct.appendChild(btn);
      tr.append(tdB, tdS, tdA, tdM, tdSt, tdAct);
      qb.appendChild(tr);
    });
  }

  async function loadManagerData() {
    $('kpiGrid').innerHTML = Array(6).fill('<div class="kpi-card"><div class="skeleton" style="height:26px;width:60%;margin-bottom:6px;"></div><div class="skeleton" style="height:12px;width:80%;"></div></div>').join('');
    const [anResp, appsResp] = await Promise.all([
      fetch('/api/analytics', { headers: authHeaders() }),
      fetch('/api/applications', { headers: authHeaders() }),
    ]);
    const an = await anResp.json();
    const appsData = await appsResp.json();
    state.applications = appsData.applications || [];

    const kpis = [
      [t('kpi_received'), an.total_received, false],
      [t('kpi_approved'), an.approved_count, false],
      [t('kpi_conditional'), an.conditional_count, false],
      [t('kpi_held'), an.held_count, true],
      [t('kpi_avg_score'), an.avg_score, false],
      [t('kpi_total_val'), an.total_recommended_loan_display, false],
    ];
    const kg = $('kpiGrid'); kg.innerHTML = '';
    kpis.forEach(([lbl, val, isAcc]) => {
      const c = document.createElement('div'); c.className = 'kpi-card';
      const v = document.createElement('div'); v.className = 'kpi-val' + (isAcc ? ' accent' : ''); v.textContent = String(val);
      const l = document.createElement('div'); l.className = 'kpi-lbl'; l.textContent = lbl;
      c.append(v, l); kg.appendChild(c);
    });

    renderBarChart('chartScoreDist', an.score_distribution, null, ['0-39']);
    renderBarChart('chartRiskMix', an.portfolio_risk_mix, null, ['HOLD', 'VERY_HIGH']);
    renderBarChart('chartLang', an.language_counts, null, []);
    renderBarChart('chartBand', an.avg_amount_by_score_band, (v) => fmtINR(v), []);
    renderBarChart('chartHeldReasons', an.held_reasons, null, Object.keys(an.held_reasons || {}));

    const mf = $('mismatchFlagsBox'); mf.innerHTML = '';
    if (!(an.mismatch_flags || []).length) {
      mf.innerHTML = '<div class="card-sub">No mismatch flags above 25%.</div>';
    } else {
      an.mismatch_flags.forEach((f) => {
        const div = document.createElement('div');
        div.className = 'hold-banner';
        div.style.marginBottom = '8px';
        div.innerHTML = `<strong>${f.business_name} · ${Math.round(f.mismatch_pct)}% mismatch</strong>Score ${f.score}/100 · Status: ${f.status}`;
        mf.appendChild(div);
      });
    }

    renderQueueTable();
    if (state.selectedApp) openManagerInspector(state.selectedApp.id);
    else if (state.applications.length) openManagerInspector(state.applications[0].id);
    else renderInspector();
  }

  async function submitManagerDecision(decision) {
    showError('mgrError', '');
    if (!state.selectedApp) return;
    const reason = $('decisionReason').value.trim();
    if (!reason) { showError('mgrError', t('decision_reason_ph')); return; }
    const resp = await fetch(`/api/applications/${encodeURIComponent(state.selectedApp.id)}/decision`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        decision,
        reason,
        manager_name: (state.user && state.user.display_name) || 'Branch Manager',
      }),
    });
    const data = await resp.json();
    if (!resp.ok) { showError('mgrError', data.detail || 'Error recording decision'); return; }
    $('decisionReason').value = '';
    await loadManagerData();
  }

  // ---------------- Boot ----------------
  function initLangPicker() {
    const sel = $('langSelect');
    sel.innerHTML = '';
    (window.EASYLOAN_LANGUAGES || []).forEach((l) => {
      const opt = document.createElement('option');
      opt.value = l.code;
      opt.textContent = l.native;
      sel.appendChild(opt);
    });
    sel.value = state.lang;
    sel.addEventListener('change', async () => {
      state.lang = sel.value;
      applyTranslations();
      if (state.currentResult) await fetchMemo(state.currentResult);
    });
  }

  async function init() {
    initLangPicker();
    applyTranslations();
    renderAuthBar();

    const [hResp, dResp, sResp, aResp] = await Promise.all([
      fetch('/health'),
      fetch('/api/demos'),
      fetch('/api/samples'),
      fetch('/api/auth/config'),
    ]);
    state.health = await hResp.json();
    state.demos = (await dResp.json()).demos || [];
    state.samples = (await sResp.json()).samples || [];
    state.authConfig = await aResp.json();

    if (state.health.gemini_configured) $('modePill').classList.add('live');
    applyTranslations();
    renderDemos();
    renderSamples();

    if (state.token) {
      const meResp = await fetch('/api/auth/me', { headers: authHeaders() });
      const me = await meResp.json();
      if (me.authenticated && me.user) saveSession(state.token, me.user);
      else saveSession(null, null);
    }

    // URL hash support (#owner / #manager) for quick navigation & screenshots
    if (window.location.hash === '#owner') setView('owner');
    else if (window.location.hash === '#manager') setView('manager');
  }

  // Wire listeners
  $('logoBtn').addEventListener('click', (e) => { e.preventDefault(); setView('landing'); });
  $('navLandingBtn').addEventListener('click', () => setView('landing'));
  $('navOwnerBtn').addEventListener('click', () => setView('owner'));
  $('navManagerBtn').addEventListener('click', () => setView('manager'));
  $('heroDemoOwnerBtn').addEventListener('click', () => enterDemo('business_owner'));
  $('heroDemoManagerBtn').addEventListener('click', () => enterDemo('bank_manager'));
  $('heroSignInBtn').addEventListener('click', openAuthModal);
  $('openAuthBtn').addEventListener('click', openAuthModal);
  $('closeAuthBtn').addEventListener('click', closeAuthModal);
  $('authModal').addEventListener('click', (e) => { if (e.target === $('authModal')) closeAuthModal(); });
  $('modalDemoOwnerBtn').addEventListener('click', () => enterDemo('business_owner'));
  $('modalDemoManagerBtn').addEventListener('click', () => enterDemo('bank_manager'));
  $('googleSignInBtn').addEventListener('click', handleGoogleSignIn);
  $('emailAuthForm').addEventListener('submit', handleEmailAuth);
  $('signOutBtn').addEventListener('click', () => { saveSession(null, null); setView('landing'); });

  document.querySelectorAll('[data-auth-role]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-auth-role]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      state.authRoleChoice = b.dataset.authRole;
    });
  });

  $('ownerTabApply').addEventListener('click', () => setOwnerPane('apply'));
  $('ownerTabStatus').addEventListener('click', () => setOwnerPane('status'));
  $('refreshMyAppsBtn').addEventListener('click', loadOwnerApplications);

  $('browseBtn').addEventListener('click', (e) => { e.stopPropagation(); $('fileInput').click(); });
  $('uploadBox').addEventListener('click', () => $('fileInput').click());
  $('uploadBox').addEventListener('dragover', (e) => { e.preventDefault(); $('uploadBox').classList.add('dragover'); });
  $('uploadBox').addEventListener('dragleave', () => $('uploadBox').classList.remove('dragover'));
  $('uploadBox').addEventListener('drop', (e) => {
    e.preventDefault(); $('uploadBox').classList.remove('dragover');
    state.selectedFiles = Array.from(e.dataTransfer.files || []);
    const chips = $('fileChips'); chips.innerHTML = '';
    state.selectedFiles.forEach((f) => { const c = document.createElement('span'); c.className = 'file-chip'; c.textContent = f.name; chips.appendChild(c); });
    $('analyzeBtn').disabled = state.selectedFiles.length === 0;
  });
  $('fileInput').addEventListener('change', (e) => {
    state.selectedFiles = Array.from(e.target.files || []);
    const chips = $('fileChips'); chips.innerHTML = '';
    state.selectedFiles.forEach((f) => { const c = document.createElement('span'); c.className = 'file-chip'; c.textContent = f.name; chips.appendChild(c); });
    $('analyzeBtn').disabled = state.selectedFiles.length === 0;
  });
  $('analyzeBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    if (state.selectedFiles.length) extractAndScoreFiles(state.selectedFiles);
  });

  $('regenMemoBtn').addEventListener('click', () => { if (state.currentResult) fetchMemo(state.currentResult); });
  document.querySelectorAll('[data-memo-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-memo-tab]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.memoTab = btn.dataset.memoTab;
      renderMemo();
    });
  });
  $('submitAppBtn').addEventListener('click', submitApplication);

  $('refreshMgrBtn').addEventListener('click', loadManagerData);
  document.querySelectorAll('[data-qfilter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-qfilter]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.queueFilter = btn.dataset.qfilter;
      renderQueueTable();
    });
  });
  $('mgrApproveBtn').addEventListener('click', () => submitManagerDecision('APPROVED'));
  $('mgrHoldBtn').addEventListener('click', () => submitManagerDecision('HOLD'));
  $('mgrRejectBtn').addEventListener('click', () => submitManagerDecision('REJECTED'));

  init();
})();
