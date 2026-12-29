/* EasyLoan AI — Phase 6 UI Components, Colorful Minimals.cc Analytics, 21st.dev Sections & Motion Helpers */
(function () {
  const PARTNER_BANKS = [
    'Deccan MSME Bank', 'South India Gramin Bank', 'Sahyadri Co-op Bank', 'Kaveri Commercial Bank',
    'Narmada Vikas Bank', 'Saurashtra Vyapar Bank', 'Bengal Artisan Credit Bank', 'Malabar Coastal Bank',
    'Mysuru Heritage Bank', 'Godavari Small Finance Bank', 'Sutlej MSME Finance', 'Kalinga Udyog Bank',
    'Brahmaputra Gramin Bank', 'Awaadh Traders Bank', 'Marwar Vyapar Co-op', 'Konkan Mercantile Bank',
    'Vidarbha Rural Finance', 'Coimbatore Textile Bank', 'Surat Diamond & Trade Bank', 'Doab Enterprise Bank',
    'Chotanagpur MSME Bank', 'Magadh Small Business Bank', 'Nizamabad Agri-Trade Bank', 'Guntur Spice & Agro Bank',
    'Capital MSME FinServe'
  ];

  function prefersReducedMotion() {
    try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (_) { return false; }
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* Smooth curved SVG sparkline (draw animation on mount) */
  function curvedSparkline(points, strokeColor) {
    const max = Math.max(1, ...points);
    const min = Math.min(...points);
    const span = Math.max(1, max - min);
    const w = 78;
    const h = 36;
    const coords = points.map((v, i) => [
      (i * w) / Math.max(1, points.length - 1),
      h - 4 - ((v - min) / span) * (h - 10),
    ]);
    let d = `M ${coords[0][0].toFixed(1)} ${coords[0][1].toFixed(1)}`;
    for (let i = 1; i < coords.length; i++) {
      const [x0, y0] = coords[i - 1];
      const [x1, y1] = coords[i];
      const mx = ((x0 + x1) / 2).toFixed(1);
      d += ` C ${mx} ${y0.toFixed(1)}, ${mx} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    }
    return `<svg class="spark-draw" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" aria-hidden="true">
      <path d="${d}" stroke="${strokeColor}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  /* Glowing Animated Score Ring */
  function glowingScoreRing(score, held, size = 64) {
    const r = 24;
    const c = 2 * Math.PI * r;
    const pct = Math.max(0, Math.min(100, Number(score || 0)));
    const off = c * (1 - pct / 100);
    const stroke = held ? '#C7302B' : '#00A76F';
    return `
      <div class="score-ring-glow ${held ? 'held' : ''}">
        <svg width="${size}" height="${size}" viewBox="0 0 60 60" aria-label="Score ${pct} out of 100">
          <circle cx="30" cy="30" r="${r}" fill="none" stroke="rgba(20,20,20,0.08)" stroke-width="5.5"/>
          <circle class="score-ring-arc" cx="30" cy="30" r="${r}" fill="none" stroke="${stroke}" stroke-width="5.5" stroke-linecap="round"
                  stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 30 30)"/>
          <text x="30" y="34" text-anchor="middle" font-size="14" font-weight="800" fill="#141414">${pct}</text>
        </svg>
      </div>`;
  }

  /* Minimals.cc Pastel KPI Card — supports formatted prefix/suffix/decimals + stable counterId for once-per-session count-up */
  function pastelKpiCard(tone, iconName, trendText, trendUp, label, displayVal, rawCount, sparkPts, sparkColor, fmtOpts) {
    const o = fmtOpts || {};
    const hasCount = typeof rawCount === 'number' && isFinite(rawCount) && rawCount > 0;
    let dataAttrs = '';
    if (hasCount) {
      const dec = Number(o.decimals || 0);
      dataAttrs = `class="pastel-num countup" data-target="${rawCount}" data-decimals="${dec}"` +
        (o.counterId ? ` data-counter-id="${esc(o.counterId)}"` : '') +
        (o.prefix ? ` data-prefix="${esc(o.prefix)}"` : '') +
        (o.suffix ? ` data-suffix="${esc(o.suffix)}"` : '');
    } else {
      dataAttrs = 'class="pastel-num"';
    }
    const hintAttr = o.hintKey ? ` data-hint-key="${esc(o.hintKey)}"` : '';
    return `
      <div class="pastel-kpi ${tone} stagger-item"${hintAttr}>
        <div class="pastel-top">
          <div class="pastel-icon">${ELIcon(iconName, 20)}</div>
          <span class="pastel-trend">${ELIcon(trendUp ? 'trending-up' : 'trending-down', 13)} ${esc(trendText)}</span>
        </div>
        <div class="pastel-bottom">
          <div>
            <div class="pastel-lbl">${esc(label)}</div>
            <div ${dataAttrs}>${esc(displayVal)}</div>
          </div>
          ${curvedSparkline(sparkPts, sparkColor)}
        </div>
      </div>`;
  }

  /* Colorful 4-Slice Pie / Donut Chart */
  function colorfulDonutHTML(entries, centerLabel) {
    const total = Math.max(1, entries.reduce((s, e) => s + Number(e.val || 0), 0));
    const circ = 2 * Math.PI * 52;
    let offset = 0;
    const segs = entries.map((e) => {
      const val = Number(e.val || 0);
      const len = (val / total) * circ;
      const seg = `<circle cx="72" cy="72" r="52" fill="none" stroke="${e.color}" stroke-width="22"
        stroke-dasharray="${len.toFixed(2)} ${(circ - len).toFixed(2)}"
        stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 72 72)"/>`;
      offset += len;
      return seg;
    }).join('');
    const legend = entries.map((e) => {
      const pct = ((Number(e.val || 0) / total) * 100).toFixed(1);
      return `
        <div class="legend-item">
          <span><span class="legend-dot" style="background:${e.color};border-radius:50%;"></span>${esc(e.label)}</span>
          <strong>${Number(e.val || 0).toLocaleString('en-IN')} <span style="color:var(--muted);font-weight:500;font-size:11px;">(${pct}%)</span></strong>
        </div>`;
    }).join('');
    return `
      <div class="donut-wrap" style="flex-direction:column;justify-content:center;gap:14px;">
        <svg width="144" height="144" viewBox="0 0 144 144" aria-label="${esc(centerLabel)}">
          <circle cx="72" cy="72" r="52" fill="none" stroke="#F1EFEA" stroke-width="22"/>
          ${segs}
          <text x="72" y="69" text-anchor="middle" font-size="18" font-weight="800" fill="#141414">${total.toLocaleString('en-IN')}</text>
          <text x="72" y="85" text-anchor="middle" font-size="10" fill="#5C5954">${esc(centerLabel)}</text>
        </svg>
        <div class="donut-legend" style="width:100%;">${legend}</div>
      </div>`;
  }

  /* Grouped Vertical Monthly Bars (Emerald + Amber + Coral) */
  function groupedMonthlyBarsHTML(series) {
    if (!series || !series.length) return `<div class="card-sub">No monthly trend data.</div>`;
    const maxVal = Math.max(1, ...series.flatMap((m) => [m.approved || 0, m.conditional || 0, m.held || 0]));
    const cols = series.map((m, idx) => {
      const hA = Math.max(6, Math.round(((m.approved || 0) / maxVal) * 100));
      const hC = Math.max(6, Math.round(((m.conditional || 0) / maxVal) * 100));
      const hH = Math.max(4, Math.round(((m.held || 0) / maxVal) * 100));
      const d = idx * 26;
      return `
        <div class="gb-col" title="${esc(m.month)}: ${m.approved || 0} Approved · ${m.conditional || 0} Conditional · ${m.held || 0} Held">
          <div class="gb-tooltip" role="tooltip"><strong>${esc(m.month)}</strong><span>App ${(m.approved || 0).toLocaleString('en-IN')} · Cond ${(m.conditional || 0).toLocaleString('en-IN')} · Held ${(m.held || 0).toLocaleString('en-IN')}</span></div>
          <div class="gb-pair">
            <div class="gb-bar emerald" style="height:${hA}%;animation-delay:${d}ms;"></div>
            <div class="gb-bar amber" style="height:${hC}%;animation-delay:${d + 18}ms;"></div>
            <div class="gb-bar coral" style="height:${hH}%;animation-delay:${d + 36}ms;"></div>
          </div>
          <span class="stacked-lbl">${esc(m.month)}</span>
        </div>`;
    }).join('');
    return `
      <div class="grouped-bars">${cols}</div>
      <div class="stacked-legend">
        <span><span class="legend-dot" style="background:#007867;border-radius:50%;"></span>Approved</span>
        <span><span class="legend-dot" style="background:#FFAB00;border-radius:50%;"></span>Conditional</span>
        <span><span class="legend-dot" style="background:#C7302B;border-radius:50%;"></span>Held (Verify)</span>
      </div>`;
  }

  /* Horizontal Comparison Bars (Top Indian States) */
  function horizontalStatesHTML(states) {
    if (!states || !states.length) return `<div class="card-sub">No state breakdown available.</div>`;
    const maxApps = Math.max(1, ...states.map((s) => s.applications || 0));
    return states.map((s, i) => {
      const wApps = Math.max(6, Math.round(((s.applications || 0) / maxApps) * 100));
      const wRate = Math.max(6, Math.min(100, s.approval_rate_pct || 0));
      const d = i * 50;
      return `
        <div class="hbar-item">
          <div class="hbar-head">
            <strong>${esc(s.state)}</strong>
            <span style="color:var(--muted);">${(s.applications || 0).toLocaleString('en-IN')} apps · <strong style="color:#007867;">${wRate}% approved</strong></span>
          </div>
          <div class="hbar-dual">
            <div class="hbar-track"><div class="hbar-fill" style="width:${wApps}%;background:#007867;animation-delay:${d}ms;"></div></div>
            <div class="hbar-track" style="height:6px;"><div class="hbar-fill" style="width:${wRate}%;background:#B8DFD8;animation-delay:${d + 40}ms;"></div></div>
          </div>
        </div>`;
    }).join('');
  }

  /* 5-Axis SVG Risk Factor Radar / Spider Chart */
  function radarChartHTML(profile) {
    const data = profile || { Cashflow: 74, Repayment: 69, Customers: 65, Discipline: 72, 'Doc Check': 76 };
    const labels = Object.keys(data);
    const n = labels.length;
    const cx = 130;
    const cy = 115;
    const R = 78;

    const pt = (i, frac) => {
      const ang = (Math.PI * 2 * i) / n - Math.PI / 2;
      return [cx + Math.cos(ang) * R * frac, cy + Math.sin(ang) * R * frac];
    };
    const polyPts = (fracs) => fracs.map((f, i) => pt(i, f).map((v) => v.toFixed(1)).join(',')).join(' ');

    const rings = [0.25, 0.5, 0.75, 1].map((f) =>
      `<polygon points="${polyPts(labels.map(() => f))}" fill="none" stroke="#E6E3DC" stroke-width="1"/>`
    ).join('');
    const axes = labels.map((lbl, i) => {
      const [x, y] = pt(i, 1);
      const [lx, ly] = pt(i, 1.24);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#E6E3DC" stroke-width="1"/>
        <text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="#5C5954">${esc(lbl)}</text>`;
    }).join('');

    const series1 = labels.map((k) => Math.max(0.15, Math.min(1, (data[k] || 65) / 100)));
    const series2 = labels.map((k) => Math.max(0.15, Math.min(1, ((data[k] || 65) - 10) / 100)));

    return `
      <div class="radar-wrap">
        <svg width="260" height="230" viewBox="0 0 260 230" aria-label="Portfolio Risk Factor Radar Chart">
          ${rings}
          ${axes}
          <polygon class="radar-poly" points="${polyPts(series2)}" fill="rgba(255,171,0,0.20)" stroke="#FFAB00" stroke-width="2"/>
          <polygon class="radar-poly" points="${polyPts(series1)}" fill="rgba(0,167,111,0.20)" stroke="#00A76F" stroke-width="2.2"/>
        </svg>
        <div class="stacked-legend" style="margin-top:0;justify-content:center;">
          <span><span class="legend-dot" style="background:#00A76F;border-radius:50%;"></span>Portfolio Avg</span>
          <span><span class="legend-dot" style="background:#FFAB00;border-radius:50%;"></span>Benchmark</span>
        </div>
      </div>`;
  }

  /* 21st.dev Landing Extra Sections: Marquee + Bento Grid + Testimonials */
  function landingExtrasHTML() {
    const banksDup = PARTNER_BANKS.concat(PARTNER_BANKS).map((b) =>
      `<span class="marquee-pill">${ELIcon('landmark', 13)}${esc(b)}</span>`
    ).join('');
    const langs = (window.EASYLOAN_LANGUAGES || []).map((l) => `${l.native} (${l.code.toUpperCase()})`);
    const langsDup = langs.concat(langs).map((l) =>
      `<span class="marquee-pill">${ELIcon('languages', 13)}${esc(l)}</span>`
    ).join('');

    return `
      <section class="section-pad" style="padding-top:8px;">
        <div style="text-align:center;margin-bottom:14px;">
          <span class="chip">${ELIcon('building-2', 13)}Connected Across 25 Partner Banks &amp; 13 Indian Languages</span>
        </div>
        <div class="marquee-box"><div class="marquee-track">${banksDup}</div></div>
        <div class="marquee-box" style="margin-top:6px;"><div class="marquee-track reverse">${langsDup}</div></div>
      </section>

      <section class="section-pad" style="padding-top:14px;">
        <div class="card-head">
          <div>
            <h2 class="card-title">${ELIcon('sparkles', 18, 'anim-shield')}Built for Indian Credit Committees &amp; Shop Owners</h2>
            <p class="card-sub">Five everyday business health checks backed by your uploaded statements.</p>
          </div>
        </div>
        <div class="bento-grid">
          <div class="bento-card spotlight-card bento-span-7 stagger-item" style="--stagger-i:0;">
            <div class="eyebrow" style="margin-bottom:8px;">Clear &amp; Fair</div>
            <h3 style="margin:0 0 8px;font-size:20px;">Easy-to-Understand 0–100 Readiness Score</h3>
            <p class="card-sub" style="font-size:13.5px;max-width:520px;margin-bottom:16px;">Every score checks five everyday business signs — steady sales, repayment comfort, customer spread, cheque discipline, and clean paperwork.</p>
            <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;">
              ${glowingScoreRing(88, false, 68)}
              <div>
                <strong style="display:block;font-size:14px;">Sri Lakshmi Kirana · Score 88/100</strong>
                <span class="card-sub">Verified offer: Rs 14.9 lakh / 36 months · 0 bounces · 14% p.a. illustrative</span>
              </div>
            </div>
          </div>
          <div class="bento-card spotlight-card bento-span-5 stagger-item" style="--stagger-i:1;background:var(--warm);">
            <div style="margin-bottom:12px;color:#007867;">${ELIcon('shield-check', 28, 'anim-shield')}</div>
            <h3 style="margin:0 0 6px;font-size:18px;">Masked Gov KYC + Audit Trail</h3>
            <p class="card-sub" style="font-size:13px;">PAN, GSTIN, and Udyam IDs are masked to the last 4 digits everywhere. Every manager approval, hold, or admin inspection writes an immutable timestamped audit entry.</p>
          </div>
          <div class="bento-card spotlight-card bento-span-4 stagger-item" style="--stagger-i:2;">
            <div style="margin-bottom:10px;color:#7635DC;">${ELIcon('languages', 24)}</div>
            <h3 style="margin:0 0 6px;font-size:16px;">13 Indian Languages + Urdu RTL</h3>
            <p class="card-sub">Full UI and vernacular owner memos across Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese, Urdu &amp; English.</p>
          </div>
          <div class="bento-card spotlight-card bento-span-4 stagger-item" style="--stagger-i:3;">
            <div style="margin-bottom:10px;color:#007867;">${ELIcon('gauge', 24, 'anim-gauge')}</div>
            <h3 style="margin:0 0 6px;font-size:16px;">Instant Portfolio Insights</h3>
            <p class="card-sub">Fast portfolio search &amp; summary across 10,000 users &amp; all applications (25 per page).</p>
          </div>
          <div class="bento-card spotlight-card bento-span-4 stagger-item" style="--stagger-i:4;">
            <div style="margin-bottom:10px;color:var(--accent);">${ELIcon('scan-line', 24)}</div>
            <h3 style="margin:0 0 6px;font-size:16px;">Every Figure Cites Exact Page</h3>
            <p class="card-sub">Loan officers verify cashflows, existing EMIs, cheque bounces, and GST totals directly against uploaded document pages.</p>
          </div>
        </div>
      </section>

      <section class="section-pad" style="padding-top:8px;">
        <div class="card-head"><div><h2 class="card-title">${ELIcon('users', 18)}Voices Across India's MSME Ecosystem</h2><p class="card-sub">Illustrative stories from synthetic verification personas.</p></div></div>
        <div class="testimonial-3">
          <div class="testimonial-card stagger-item" style="--stagger-i:0;">
            <p style="margin:0;font-size:13.5px;">&ldquo;For the first time, I understood my loan eligibility in Telugu — no jargon, exact EMI capped to my real monthly surplus.&rdquo;</p>
            <div class="cell-person">${ELAvatar('sri-lakshmi-kirana', 38, 'Lakshmi Narayana Rao')}<div><strong>Lakshmi Narayana Rao</strong><div class="card-sub">Sri Lakshmi Kirana · Hyderabad</div></div></div>
          </div>
          <div class="testimonial-card stagger-item" style="--stagger-i:1;">
            <p style="margin:0;font-size:13.5px;">&ldquo;The automatic GST vs bank mismatch hold saved our branch from premature approval and gave us exact page citations in 10 seconds.&rdquo;</p>
            <div class="cell-person">${ELAvatar('seeded-manager', 38, 'Anitha Reddy')}<div><strong>Anitha Reddy</strong><div class="card-sub">Branch Manager · Deccan MSME Bank</div></div></div>
          </div>
          <div class="testimonial-card stagger-item" style="--stagger-i:2;">
            <p style="margin:0;font-size:13.5px;">&ldquo;Oversight across 10,000+ accounts and 25 banks feels instant, with clear records and full accountability for every review.&rdquo;</p>
            <div class="cell-person">${ELAvatar('seeded-admin', 38, 'Vikramaditya Sharma')}<div><strong>Vikramaditya Sharma</strong><div class="card-sub">Platform Oversight · Audit Desk</div></div></div>
          </div>
        </div>
      </section>`;
  }

  /* Track seen counters globally so each metric animates ONCE per browser session (no restart on tab return) */
  const _seenCounters = window.__elSeenCounters || (window.__elSeenCounters = new Set());

  function _counterKey(el) {
    if (el.dataset.counterId) return el.dataset.counterId;
    const roleSeg = (window.location.hash || '#root').split('/')[0];
    const lblEl = el.closest('.pastel-kpi, .stat-tile, .outcome-tile');
    const lblNode = lblEl ? lblEl.querySelector('.pastel-lbl, span') : null;
    const cleanLbl = ((lblNode && lblNode.textContent) || '').replace(/[0-9,.\s%₹+-]+/g, ' ').trim().toLowerCase().slice(0, 32);
    return `${roleSeg}::${cleanLbl || el.dataset.target}`;
  }

  /* Run count-up animation for KPI tickers ONCE per session + bind spotlight hover + slide sidebar pill */
  function runPostRenderMotion() {
    // 1. Sliding Sidebar Active Pill (synced on next frame after layout settles)
    requestAnimationFrame(() => {
      const nav = document.querySelector('.side-nav');
      if (!nav) return;
      let pill = nav.querySelector('.side-active-pill');
      const active = nav.querySelector('.side-item.active');
      if (active) {
        if (!pill) {
          pill = document.createElement('div');
          pill.className = 'side-active-pill';
          nav.prepend(pill);
        }
        const top = active.offsetTop;
        const h = active.offsetHeight;
        pill.style.height = `${h}px`;
        pill.style.transform = `translateY(${top}px)`;
        pill.style.opacity = '1';
      } else if (pill) {
        pill.style.opacity = '0';
      }
    });

    // 2. Spotlight Hover Cards (mouse-tracking radial glow)
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      if (card.dataset.spotBound) return;
      card.dataset.spotBound = '1';
      card.addEventListener('pointermove', (ev) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${((ev.clientX - r.left) / r.width) * 100}%`);
        card.style.setProperty('--my', `${((ev.clientY - r.top) / r.height) * 100}%`);
      });
    });

    // 3. Running KPI Number Count-Up across ALL roles (Admin, Manager, Owner & Landing)
    // Cancels any superseded rAF cleanly so numbers never fight or lag during rapid switches!
    const _activeRafs = window.__elCountRafs || (window.__elCountRafs = []);
    while (_activeRafs.length) {
      cancelAnimationFrame(_activeRafs.pop());
    }

    const formatCountVal = (v, dec, prefix, suffix) => {
      const numStr = dec > 0 ? v.toFixed(dec) : Math.round(v).toLocaleString('en-IN');
      return `${prefix}${numStr}${suffix}`;
    };

    document.querySelectorAll('.countup[data-target]').forEach((el) => {
      const target = Number(el.dataset.target);
      if (!isFinite(target) || target <= 0) return;
      const dec = el.dataset.decimals != null ? Number(el.dataset.decimals) : (Number.isInteger(target) ? 0 : 1);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const finalStr = formatCountVal(target, dec, prefix, suffix);
      const key = _counterKey(el);

      if (prefersReducedMotion()) {
        el.textContent = finalStr;
        el.dataset.counted = String(target);
        return;
      }

      // Dashboards (Owner / Manager / Admin) snap immediately to exact final value — zero 0-to-N flash!
      const shellMain = document.getElementById('shellMain');
      const inDashboard = !!shellMain;
      const noReplay = !!(shellMain && shellMain.classList.contains('no-replay'));
      if (inDashboard || _seenCounters.has(key) || noReplay) {
        _seenCounters.add(key);
        el.textContent = finalStr;
        el.dataset.counted = String(target);
        return;
      }

      // Homepage public counters animate smoothly once from 85% -> 100% (never flashing 0)
      _seenCounters.add(key);
      el.dataset.counted = String(target);
      const startVal = target * 0.85;
      const start = performance.now();
      const dur = 480;
      const step = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.min(target, startVal + (target - startVal) * eased);
        el.textContent = p >= 1 ? finalStr : formatCountVal(val, dec, prefix, suffix);
        if (p < 1) _activeRafs.push(requestAnimationFrame(step));
      };
      _activeRafs.push(requestAnimationFrame(step));
    });

    // 4. Attach subtle '?' hint buttons to every KPI & analytics card
    if (window.ELHints) window.ELHints.attachHints();
  }

  window.ELPhase6 = {
    PARTNER_BANKS,
    prefersReducedMotion,
    curvedSparkline,
    glowingScoreRing,
    pastelKpiCard,
    colorfulDonutHTML,
    groupedMonthlyBarsHTML,
    horizontalStatesHTML,
    radarChartHTML,
    landingExtrasHTML,
    runPostRenderMotion,
  };
})();
