/* EasyLoan AI — Phase 7 Owner + Manager Analytics (Exact Super Admin Minimals.cc Standard)
 * Components:
 *  - Dual-series grouped monthly bars (rounded caps, legend dot + label + total value)
 *  - Dual-series horizontal comparison bars (My Business vs Sector Peer / Approval Rate by Type)
 *  - Dual-series 5-axis SVG Radar/Spider chart (My Business vs Peer Avg)
 *  - EMI Affordability Semi-Circle Gauge (EMI vs verified monthly surplus)
 *  - Interactive Monthly Payment Slider (Loan Amount + Tenure -> live EMI at 14% p.a.)
 */
(function () {
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtINR(n) {
    const v = Math.round(Number(n || 0));
    if (v >= 100000) return `Rs ${(v / 100000).toFixed(1)} lakh`;
    return `Rs ${v.toLocaleString('en-IN')}`;
  }

  /* Standard reducing-balance EMI formula (illustrative 14% p.a. — pure deterministic math) */
  function calcEMI(principal, tenureMonths, annualRatePct = 14.0) {
    const P = Math.max(0, Number(principal || 0));
    const n = Math.max(1, Number(tenureMonths || 12));
    const r = (Number(annualRatePct || 14.0) / 100) / 12;
    if (r === 0) return Math.round(P / n);
    const pow = Math.pow(1 + r, n);
    return Math.round((P * r * pow) / (pow - 1));
  }

  /* Dual-series Grouped Vertical Bars with rounded caps + legend dot+label+value */
  function dualGroupedBarsHTML(series, keyA, lblA, colorA, keyB, lblB, colorB, fmtVal) {
    if (!series || !series.length) return `<div class="card-sub">No series data.</div>`;
    const maxV = Math.max(1, ...series.flatMap((m) => [Number(m[keyA] || 0), Number(m[keyB] || 0)]));
    const sumA = series.reduce((s, m) => s + Number(m[keyA] || 0), 0);
    const sumB = series.reduce((s, m) => s + Number(m[keyB] || 0), 0);

    const cols = series.map((m, idx) => {
      const hA = Math.max(6, Math.round((Number(m[keyA] || 0) / maxV) * 100));
      const hB = Math.max(6, Math.round((Number(m[keyB] || 0) / maxV) * 100));
      const d = idx * 26;
      const tip = `${m.month}: ${lblA} ${fmtVal ? fmtVal(m[keyA]) : m[keyA]} · ${lblB} ${fmtVal ? fmtVal(m[keyB]) : m[keyB]}`;
      return `
        <div class="gb-col" title="${esc(tip)}">
          <div class="gb-tooltip" role="tooltip"><strong>${esc(m.month)}</strong><span>${esc(lblA)} ${esc(fmtVal ? fmtVal(m[keyA]) : Number(m[keyA] || 0).toLocaleString('en-IN'))} · ${esc(lblB)} ${esc(fmtVal ? fmtVal(m[keyB]) : Number(m[keyB] || 0).toLocaleString('en-IN'))}</span></div>
          <div class="gb-pair" style="gap:5px;">
            <div class="gb-bar" style="width:12px;height:${hA}%;background:${colorA};border-radius:6px 6px 2px 2px;animation-delay:${d}ms;"></div>
            <div class="gb-bar" style="width:12px;height:${hB}%;background:${colorB};border-radius:6px 6px 2px 2px;animation-delay:${d + 22}ms;"></div>
          </div>
          <span class="stacked-lbl">${esc(m.month)}</span>
        </div>`;
    }).join('');

    return `
      <div class="grouped-bars">${cols}</div>
      <div class="stacked-legend" style="justify-content:space-between;">
        <div style="display:flex;gap:18px;flex-wrap:wrap;">
          <span><span class="legend-dot" style="background:${colorA};border-radius:50%;"></span>${esc(lblA)}: <strong>${esc(fmtVal ? fmtVal(sumA) : sumA.toLocaleString('en-IN'))}</strong></span>
          <span><span class="legend-dot" style="background:${colorB};border-radius:50%;"></span>${esc(lblB)}: <strong>${esc(fmtVal ? fmtVal(sumB) : sumB.toLocaleString('en-IN'))}</strong></span>
        </div>
      </div>`;
  }

  /* Dual Horizontal Comparison Bars (Owner factor vs Sector Peer Average) */
  function dualHorizontalCompareHTML(rows, peerLabel) {
    if (!rows || !rows.length) return `<div class="card-sub">No factors available.</div>`;
    return rows.map((r, i) => `
      <div class="hbar-item">
        <div class="hbar-head">
          <strong>${esc(r.label)} <span class="src-badge" style="margin-inline-start:6px;font-size:10px;">${esc(r.source_page)}</span></strong>
          <span><strong style="color:#007867;">${r.my_score}/${r.max_score}</strong> <span style="color:var(--muted);">vs peer ${r.peer_score}</span></span>
        </div>
        <div class="hbar-dual">
          <div class="hbar-track"><div class="hbar-fill" style="width:${Math.max(5, r.my_pct)}%;background:#00A76F;animation-delay:${i * 45}ms;"></div></div>
          <div class="hbar-track" style="height:6px;"><div class="hbar-fill" style="width:${Math.max(5, r.peer_pct)}%;background:#FFAB00;animation-delay:${i * 45 + 30}ms;"></div></div>
        </div>
      </div>`).join('') + `
      <div class="stacked-legend" style="margin-top:8px;">
        <span><span class="legend-dot" style="background:#00A76F;border-radius:50%;"></span>My Business</span>
        <span><span class="legend-dot" style="background:#FFAB00;border-radius:50%;"></span>${esc(peerLabel || 'Peer Avg')}</span>
      </div>`;
  }

  /* Horizontal Approval Rate by Business Type (Manager Analytics) */
  function businessTypeBarsHTML(rows) {
    if (!rows || !rows.length) return `<div class="card-sub">No sector data.</div>`;
    return rows.map((r, i) => `
      <div class="hbar-item">
        <div class="hbar-head">
          <strong>${esc(r.business_type)}</strong>
          <span style="color:var(--muted);">${(r.applications || 0).toLocaleString('en-IN')} apps · <strong style="color:#007867;">${r.approval_rate_pct}% approved</strong></span>
        </div>
        <div class="hbar-track" style="height:9px;">
          <div class="hbar-fill" style="width:${Math.max(6, Math.min(100, r.approval_rate_pct))}%;background:linear-gradient(90deg,#007867,#00A76F);animation-delay:${i * 50}ms;"></div>
        </div>
      </div>`).join('');
  }

  /* Dual 5-Axis Radar / Spider Chart (My Business vs Peer Avg) */
  function dualRadarHTML(seriesA, lblA, colorA, fillA, seriesB, lblB, colorB, fillB) {
    const labels = Object.keys(seriesA || { Cashflow: 75, Repayment: 70, Customers: 65, Discipline: 72, 'Doc Check': 76 });
    const n = labels.length;
    const cx = 130;
    const cy = 115;
    const R = 78;
    const pt = (i, frac) => {
      const a = (Math.PI * 2 * i) / n - Math.PI / 2;
      return [cx + Math.cos(a) * R * frac, cy + Math.sin(a) * R * frac];
    };
    const polyPts = (vals) => vals.map((v, i) => pt(i, Math.max(0.12, Math.min(1, v / 100))).map((x) => x.toFixed(1)).join(',')).join(' ');
    const rings = [0.25, 0.5, 0.75, 1].map((f) => `<polygon points="${polyPts(labels.map(() => f * 100))}" fill="none" stroke="#E6E3DC" stroke-width="1"/>`).join('');
    const axes = labels.map((lbl, i) => {
      const [x, y] = pt(i, 1);
      const [lx, ly] = pt(i, 1.24);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#E6E3DC" stroke-width="1"/>
        <text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="#5C5954">${esc(lbl)}</text>`;
    }).join('');
    const polyB = seriesB ? `<polygon class="radar-poly" points="${polyPts(labels.map((k) => Number(seriesB[k] || 65)))}" fill="${fillB}" stroke="${colorB}" stroke-width="2"/>` : '';
    const polyA = `<polygon class="radar-poly" points="${polyPts(labels.map((k) => Number(seriesA[k] || 70)))}" fill="${fillA}" stroke="${colorA}" stroke-width="2.4"/>`;
    return `
      <div class="radar-wrap">
        <svg width="260" height="230" viewBox="0 0 260 230" aria-label="5-Axis Risk Factor Radar Chart">
          ${rings}${axes}${polyB}${polyA}
        </svg>
        <div class="stacked-legend" style="margin-top:0;justify-content:center;">
          <span><span class="legend-dot" style="background:${colorA};border-radius:50%;"></span>${esc(lblA)}</span>
          ${seriesB ? `<span><span class="legend-dot" style="background:${colorB};border-radius:50%;"></span>${esc(lblB)}</span>` : ''}
        </div>
      </div>`;
  }

  /* EMI Affordability Semi-Circle Gauge */
  function emiGaugeHTML(emi, surplus) {
    const safeCap = Math.max(1, Math.round(surplus * 0.50));
    const ratio = surplus > 0 ? Math.min(100, Math.round((emi / surplus) * 100)) : 0;
    const isSafe = emi <= safeCap;
    const stroke = isSafe ? '#00A76F' : (ratio <= 70 ? '#FFAB00' : '#C7302B');
    const arcLen = Math.PI * 66;
    const dash = ((ratio / 100) * arcLen).toFixed(1);
    return `
      <div class="emi-gauge-box">
        <svg width="176" height="104" viewBox="0 0 176 104" aria-label="EMI to Surplus Affordability Gauge">
          <path d="M 22 86 A 66 66 0 0 1 154 86" fill="none" stroke="#ECE9E2" stroke-width="14" stroke-linecap="round"/>
          <path id="emiGaugeArc" d="M 22 86 A 66 66 0 0 1 154 86" fill="none" stroke="${stroke}" stroke-width="14" stroke-linecap="round"
                stroke-dasharray="${dash} ${arcLen.toFixed(1)}" style="transition:stroke-dasharray 380ms cubic-bezier(.22,1,.36,1),stroke 260ms ease;"/>
          <text id="emiGaugePct" x="88" y="68" text-anchor="middle" font-size="22" font-weight="800" fill="#141414">${ratio}%</text>
          <text x="88" y="84" text-anchor="middle" font-size="10.5" font-weight="600" fill="#5C5954">of monthly surplus</text>
        </svg>
        <div style="text-align:center;margin-top:4px;">
          <span id="emiGaugeChip" class="chip ${isSafe ? 'chip-green' : (ratio <= 70 ? 'chip-amber' : 'chip-red')}" style="transition:background 240ms ease,color 240ms ease;">
            ${isSafe ? 'Safe Zone (≤50% surplus)' : (ratio <= 70 ? 'Moderate Load' : 'High EMI Burden')}
          </span>
          <div id="emiGaugeSub" class="card-sub" style="margin-top:6px;">Est. EMI <strong style="color:${isSafe ? '#007867' : (ratio <= 70 ? '#B76E00' : '#C7302B')};">${esc(fmtINR(emi))}</strong> vs Surplus <strong>${esc(fmtINR(surplus))}</strong> · Safe cap <strong>${esc(fmtINR(safeCap))}</strong></div>
        </div>
      </div>`;
  }

  /* Monthly Payment Comfort Calculator + EMI Gauge Card */
  function whatIfCardHTML(eg, currentAmt, currentTenure) {
    const surplus = Number((eg && eg.verified_monthly_surplus) || 100000);
    const maxLoan = Math.max(500000, Math.min(3000000, Math.round(((eg && eg.default_amount) || 500000) * 1.4 / 10000) * 10000));
    const amt = Math.max(50000, Math.min(maxLoan, Number(currentAmt || (eg && eg.default_amount) || 500000)));
    const ten = [18, 24, 36].includes(Number(currentTenure)) ? Number(currentTenure) : 36;
    const emi = calcEMI(amt, ten, 14.0);
    const totalPay = emi * ten;
    const totalInterest = Math.max(0, totalPay - amt);

    return `
      <div class="card stagger-item" style="margin-bottom:0;--stagger-i:5;">
        <div class="card-head">
          <div>
            <h2 class="card-title">${ELIcon('gauge', 18, 'anim-gauge')}Monthly Payment &amp; Comfort Calculator</h2>
            <p class="card-sub">Slide to see your estimated monthly payment at an illustrative 14% yearly rate</p>
          </div>
          <span class="chip">Illustrative 14% p.a.</span>
        </div>
        <div class="grid-2" style="align-items:center;">
          <div id="emiGaugeWrap">${emiGaugeHTML(emi, surplus)}</div>
          <div style="display:flex;flex-direction:column;gap:14px;">
            <div>
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;">
                <span style="color:var(--muted);font-weight:600;">Loan Amount</span>
                <strong id="whatIfAmtVal">${esc(fmtINR(amt))}</strong>
              </div>
              <input class="p7-slider" type="range" id="whatIfAmtSlider" min="50000" max="${maxLoan}" step="10000" value="${amt}" aria-label="What-if loan amount" />
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;">
                <span style="color:var(--muted);font-weight:600;">Tenure</span>
                <strong id="whatIfTenVal">${ten} months</strong>
              </div>
              <div class="segmented" style="width:100%;">
                ${[18, 24, 36].map((m) => `<button type="button" style="flex:1;" class="${ten === m ? 'active' : ''}" data-wi-tenure="${m}">${m}m</button>`).join('')}
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="stat-tile" style="padding:11px 14px;"><span>Estimated EMI</span><strong id="whatIfEmiVal" style="font-size:18px;color:var(--accent);">${esc(fmtINR(emi))}</strong></div>
              <div class="stat-tile" style="padding:11px 14px;"><span>Est. Total Interest</span><strong id="whatIfIntVal" style="font-size:16px;">${esc(fmtINR(totalInterest))}</strong></div>
            </div>
          </div>
        </div>
      </div>`;
  }

  window.ELPhase7 = {
    calcEMI,
    fmtINR,
    dualGroupedBarsHTML,
    dualHorizontalCompareHTML,
    businessTypeBarsHTML,
    dualRadarHTML,
    emiGaugeHTML,
    whatIfCardHTML,
  };
})();
