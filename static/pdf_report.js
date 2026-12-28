/* EasyLoan AI — Executive A4 Credit Assessment Report (Rich Vector SVG PDF Generator + Live Preview)
 * Produces a publication-grade, colourful A4 (210mm x 297mm) report with:
 *   - Maroon-ink branded header with EasyLoan AI money-bag vector logo & status chip
 *   - Business identity strip with masked IDs (last 4 only) & decision summary
 *   - 4 pastel KPI cards (Score Ring, Recommended Loan, Tenure/EMI, GST-Bank Gap / Docs)
 *   - 5-Factor colourful Donut SVG + 5-Factor Horizontal Bar Breakdown with source_page citations
 *   - 7-Document KYC & Financial Checklist table
 *   - Credit Officer Memo + Owner Explanation
 *   - Timestamped Audit Trail & two-column Sign-off Footer
 * Zero external libraries; opens inside a live A4 Preview Modal with 1-click Print / Save as PDF.
 */
(function () {
  const FACTOR_COLORS = ['#00A76F', '#7635DC', '#FFAB00', '#006C9C', '#C7302B'];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtINR(n) {
    const v = Math.round(Number(n || 0));
    if (v >= 100000) return `Rs ${(v / 100000).toFixed(1)} lakh`;
    return `Rs ${v.toLocaleString('en-IN')}`;
  }

  function fmtDateIST(iso) {
    const d = iso ? new Date(iso) : new Date();
    if (isNaN(d.getTime())) return String(iso || '');
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()];
    let hr = d.getHours();
    const ampm = hr >= 12 ? 'PM' : 'AM';
    hr = hr % 12 || 12;
    return `${d.getDate()} ${mon} ${d.getFullYear()}, ${hr}:${String(d.getMinutes()).padStart(2, '0')} ${ampm}`;
  }

  function fmtMasked(val) {
    const s = String(val || '').replace(/[^A-Za-z0-9]/g, '');
    if (!s) return '—';
    return `XXXX${s.slice(-4)}`;
  }

  function scoreRingSVG(score, held) {
    const r = 20;
    const c = 2 * Math.PI * r;
    const pct = Math.max(0, Math.min(100, Number(score || 0)));
    const off = c * (1 - pct / 100);
    const stroke = held ? '#C7302B' : '#00A76F';
    return `<svg width="50" height="50" viewBox="0 0 48 48">
      <circle cx="24" cy="24" r="${r}" fill="none" stroke="rgba(20,20,20,0.10)" stroke-width="5"/>
      <circle cx="24" cy="24" r="${r}" fill="none" stroke="${stroke}" stroke-width="5" stroke-linecap="round"
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 24 24)"/>
      <text x="24" y="28" text-anchor="middle" font-family="Inter,sans-serif" font-size="12" font-weight="800" fill="#141414">${pct}</text>
    </svg>`;
  }

  function donutSVG(factors, totalScore) {
    const circ = 2 * Math.PI * 44;
    const sum = Math.max(1, factors.reduce((s, f) => s + Number(f.score || 0), 0));
    let off = 0;
    const segs = factors.map((f, i) => {
      const val = Number(f.score || 0);
      const len = (val / sum) * circ;
      const seg = `<circle cx="56" cy="56" r="44" fill="none" stroke="${FACTOR_COLORS[i % FACTOR_COLORS.length]}" stroke-width="18"
        stroke-dasharray="${len.toFixed(2)} ${(circ - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 56 56)"/>`;
      off += len;
      return seg;
    }).join('');
    const legend = factors.map((f, i) => {
      const short = String(f.label || '').split(' ')[0];
      return `<div style="display:flex;align-items:center;justify-content:space-between;font-size:8.5px;padding:2px 0;border-bottom:1px dashed #ECE9E2;">
        <span style="display:inline-flex;align-items:center;gap:5px;color:#3D3A36;">
          <span style="width:7px;height:7px;border-radius:50%;background:${FACTOR_COLORS[i % FACTOR_COLORS.length]};display:inline-block;"></span>
          ${esc(short)}
        </span>
        <strong style="color:#141414;">${f.score}/${f.max_score}</strong>
      </div>`;
    }).join('');
    return `<div style="display:flex;align-items:center;gap:14px;">
      <svg width="112" height="112" viewBox="0 0 112 112" style="flex-shrink:0;">
        <circle cx="56" cy="56" r="44" fill="none" stroke="#F1EFEA" stroke-width="18"/>
        ${segs}
        <text x="56" y="54" text-anchor="middle" font-family="Inter,sans-serif" font-size="18" font-weight="800" fill="#141414">${totalScore}</text>
        <text x="56" y="66" text-anchor="middle" font-family="Inter,sans-serif" font-size="7.5" font-weight="600" fill="#6E6A63">OUT OF 100</text>
      </svg>
      <div style="flex:1;min-width:0;">${legend}</div>
    </div>`;
  }

  function statusStyle(status) {
    const s = String(status || '').toUpperCase();
    if (s === 'APPROVED' || s === 'VERIFIED') return 'background:#E3F8EC;color:#006A52;border:1px solid #9EE3C4;';
    if (s === 'HOLD' || s === 'REJECTED' || s === 'MISSING') return 'background:#FDECEC;color:#A1201C;border:1px solid #F3B6B4;';
    return 'background:#FFF4DE;color:#8A5600;border:1px solid #F2D391;';
  }

  function buildReportHTML(opts) {
    const eo = opts.engineOutput || {};
    const factors = eo.factors || [];
    const rec = eo.loan_recommendation || null;
    const held = !!eo.held;
    const status = String(opts.queueStatus || eo.status || (held ? 'HOLD' : 'APPROVED')).toUpperCase();
    const statusLabel = status.replace(/_/g, ' ');
    const bizName = opts.businessName || eo.business_name || 'Business Applicant';
    const ownerName = opts.ownerName || 'Verified Applicant';
    const sector = opts.sector || eo.sector || 'MSME';
    const location = opts.location || eo.location || 'India';
    const reportId = opts.reportId || 'EL-RPT-DEMO';
    const label = opts.label || (eo.is_synthetic ? 'SYNTHETIC SAMPLE' : 'VERIFIED REPORT');
    const gapPct = Math.round(Number(eo.gst_bank_mismatch_pct || 0));
    const checklist = (opts.checklist && opts.checklist.items) || [];
    const readyPct = (opts.checklist && opts.checklist.readiness_pct != null)
      ? opts.checklist.readiness_pct
      : (checklist.length ? Math.round((checklist.filter((i) => i.status === 'VERIFIED').length / checklist.length) * 100) : 100);
    const officerMemo = (opts.memo && opts.memo.officer_memo) || eo.decision_summary || 'Prepared from verified document data and deterministic underwriting rules.';
    const ownerMemo = (opts.memo && (opts.memo.owner_explanation || (opts.memo.owner_explanations || {}).en)) || '';
    const audit = (opts.auditTrail || []).slice(0, 5);
    const logoSvg = window.ELMoneyBagLogo ? window.ELMoneyBagLogo(34, '') : '';

    const factorBars = factors.map((f, i) => {
      const pct = Math.max(4, Math.min(100, Math.round((Number(f.score || 0) / Math.max(1, Number(f.max_score || 1))) * 100)));
      const color = (held && f.key === 'documentation_integrity') ? '#C7302B' : FACTOR_COLORS[i % FACTOR_COLORS.length];
      return `<div style="margin-bottom:5.5px;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:8.4px;margin-bottom:2.5px;">
          <span style="font-weight:600;color:#1F1E1C;min-width:0;">${esc(f.label)} <span style="background:#F3F1EC;color:#5C5954;border-radius:4px;padding:1px 4.5px;font-size:6.8px;font-weight:600;margin-left:3px;display:inline-block;">${esc(f.source_page || '—')}</span></span>
          <strong style="color:#141414;white-space:nowrap;flex-shrink:0;">${f.score} / ${f.max_score}</strong>
        </div>
        <div style="height:6px;background:#EFEDE7;border-radius:999px;overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:${color};border-radius:999px;"></div>
        </div>
      </div>`;
    }).join('');

    const docRows = checklist.map((it, idx) => `<tr>
      <td style="padding:3.2px 7px;border-bottom:1px solid #ECE9E2;color:#6E6A63;">${idx + 1}</td>
      <td style="padding:3.2px 7px;border-bottom:1px solid #ECE9E2;font-weight:600;color:#141414;">${esc(it.name)}</td>
      <td style="padding:3.2px 7px;border-bottom:1px solid #ECE9E2;font-family:monospace;font-size:7.6px;color:#444;">${esc(fmtMasked(it.masked_id))}</td>
      <td style="padding:3.2px 7px;border-bottom:1px solid #ECE9E2;"><span style="display:inline-block;padding:1.2px 6.5px;border-radius:999px;font-size:6.9px;font-weight:700;${statusStyle(it.status)}">${esc(it.status)}</span></td>
      <td style="padding:3.2px 7px;border-bottom:1px solid #ECE9E2;color:#5C5954;font-size:7.2px;line-height:1.28;">${esc(it.score_impact || '—')}</td>
    </tr>`).join('');

    const auditRows = audit.map((ev) => `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:2.6px 0;border-bottom:1px dashed #ECE9E2;font-size:7.4px;">
      <span><strong style="color:#141414;">${esc(ev.action || ev.decision)}</strong> · <span style="color:#5C5954;">${esc(ev.actor || ev.manager_name || 'System')}</span> — ${esc(String(ev.note || ev.reason || '').slice(0, 82))}</span>
      <span style="white-space:nowrap;color:#6E6A63;font-size:6.9px;">${esc(fmtDateIST(ev.timestamp))}</span>
    </div>`).join('');

    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>EasyLoan AI — Credit Assessment Report — ${esc(bizName)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 9mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    html, body {
      margin: 0; padding: 0; background: #FFFFFF; color: #141414;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 9.5px; line-height: 1.42;
    }
    .sheet {
      width: 192mm;
      margin: 0 auto;
      background: #FFFFFF;
    }
    .hero-band {
      background: linear-gradient(125deg, #2B1B20 0%, #3F2028 58%, #592127 100%);
      color: #FFFFFF;
      border-radius: 13px;
      padding: 12px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: relative;
      overflow: hidden;
      margin-bottom: 7px;
    }
    .hero-stripe { height: 3px; width: 100%; background: linear-gradient(90deg, #F6C945 0%, #E6A12E 45%, #C7302B 100%); border-radius: 99px; margin-bottom: 8px; }
    .card-box {
      border: 1px solid #E6E2DA;
      border-radius: 11px;
      padding: 8px 11px;
      background: #FFFFFF;
      margin-bottom: 7px;
      break-inside: avoid;
    }
    .sec-title {
      font-size: 8px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #C7302B;
      margin: 0 0 5px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 7px;
      margin-bottom: 7px;
    }
    .kpi {
      border-radius: 11px;
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 60px;
    }
    .kpi-mint  { background: linear-gradient(135deg, #E3F8EC, #C8F2DC); color: #004B50; }
    .kpi-lav   { background: linear-gradient(135deg, #EFE4FD, #E0CDFC); color: #27097A; }
    .kpi-amber { background: linear-gradient(135deg, #FFF3D4, #FFE4A8); color: #7A4100; }
    .kpi-coral { background: linear-gradient(135deg, #FFE6DF, #FFD0C2); color: #7A0916; }
    .kpi-lbl { font-size: 7.4px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; opacity: 0.8; }
    .kpi-val { font-size: 15px; font-weight: 800; letter-spacing: -0.02em; margin-top: 2px; white-space: nowrap; }
    .kpi-sub { font-size: 7.2px; opacity: 0.85; font-weight: 600; }
    .two-col { display: grid; grid-template-columns: 0.92fr 1.08fr; gap: 8px; margin-bottom: 7px; }
    .hold-strip {
      background: #FDECEC;
      border: 1px solid #F3B6B4;
      border-left: 4px solid #C7302B;
      border-radius: 8px;
      padding: 5.5px 10px;
      margin-bottom: 7px;
      font-size: 7.9px;
      color: #7D1B18;
    }
    table { width: 100%; border-collapse: collapse; font-size: 8px; }
    th {
      text-align: left; font-size: 7px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;
      color: #6E6A63; padding: 3.5px 7px; background: #F7F5F2; border-bottom: 1px solid #E6E2DA;
    }
    .memo-grid { display: grid; grid-template-columns: 1.25fr 0.75fr; gap: 8px; margin-bottom: 7px; }
    .memo-pane { background: #FBF9F6; border: 1px solid #EAE6DE; border-radius: 10px; padding: 8px 10px; font-size: 7.7px; line-height: 1.44; color: #2B2825; }
    .sign-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; padding-top: 6px; margin-top: 4px; border-top: 1px solid #E6E2DA; }
    .sign-line { border-top: 1px dashed #B9B3A8; margin-top: 13px; padding-top: 3px; font-size: 7.4px; color: #5C5954; display: flex; justify-content: space-between; }
    .foot {
      margin-top: 5px; padding-top: 5px; border-top: 1px solid #ECE9E2;
      display: flex; justify-content: space-between; font-size: 7px; color: #6E6A63;
    }
  </style>
</head>
<body>
  <div class="sheet">
    <!-- Branded Executive Header -->
    <div class="hero-band">
      <div style="display:flex;align-items:center;gap:11px;">
        <div style="width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,0.12);display:grid;place-items:center;border:1px solid rgba(255,255,255,0.2);">${logoSvg}</div>
        <div>
          <div style="font-size:17px;font-weight:800;letter-spacing:-0.025em;line-height:1.1;">EasyLoan <span style="color:#FF7B76;">AI</span></div>
          <div style="font-size:8px;letter-spacing:0.09em;text-transform:uppercase;color:rgba(255,255,255,0.78);margin-top:2px;">Credit Assessment &amp; Underwriting Report</div>
        </div>
      </div>
      <div style="text-align:right;">
        <div style="display:inline-block;padding:3px 10px;border-radius:999px;font-size:8.2px;font-weight:800;${statusStyle(status)}">${esc(statusLabel)}</div>
        <div style="font-size:7.6px;color:rgba(255,255,255,0.78);margin-top:4px;">Report ID: <strong style="color:#fff;">${esc(reportId)}</strong></div>
        <div style="font-size:7.2px;color:rgba(255,255,255,0.68);">Generated: ${esc(fmtDateIST())} IST</div>
      </div>
    </div>
    <div class="hero-stripe"></div>

    <!-- Business Identity Strip -->
    <div class="card-box" style="display:grid;grid-template-columns:1.5fr 1fr 1fr 0.9fr;gap:10px;align-items:center;background:#FBF9F6;">
      <div>
        <div style="font-size:7px;font-weight:700;text-transform:uppercase;color:#6E6A63;letter-spacing:0.05em;">Business Entity</div>
        <div style="font-size:12.5px;font-weight:800;color:#141414;">${esc(bizName)}</div>
        <div style="font-size:8px;color:#5C5954;">${esc(sector)} · ${esc(location)}</div>
      </div>
      <div>
        <div style="font-size:7px;font-weight:700;text-transform:uppercase;color:#6E6A63;letter-spacing:0.05em;">Applicant</div>
        <div style="font-size:10px;font-weight:700;color:#141414;">${esc(ownerName)}</div>
        <div style="font-size:7.6px;color:#5C5954;">Masked KYC On File</div>
      </div>
      <div>
        <div style="font-size:7px;font-weight:700;text-transform:uppercase;color:#6E6A63;letter-spacing:0.05em;">Risk Band</div>
        <div style="font-size:10px;font-weight:700;color:${held ? '#C7302B' : '#006A52'};">${esc(eo.risk_band || '—')} Risk</div>
        <div style="font-size:7.6px;color:#5C5954;">GST–Bank Gap: <strong>${gapPct}%</strong></div>
      </div>
      <div style="text-align:right;">
        <span style="display:inline-block;padding:2.5px 7px;border-radius:6px;background:#FFFFFF;border:1px solid #E6E2DA;font-size:7px;font-weight:700;color:#5C5954;">${esc(label)}</span>
      </div>
    </div>

    ${held ? `<div class="hold-strip"><strong>HOLD FOR VERIFICATION (NOT PROOF OF FRAUD):</strong> Declared GST sales vs verified bank deposits differ by <strong>${gapPct}%</strong> (&gt;25% threshold). No loan offer is recommended until invoices and deposits are reconciled.</div>` : ''}

    <!-- 4 Pastel KPI Summary Cards -->
    <div class="kpi-grid">
      <div class="kpi kpi-mint" style="flex-direction:row;align-items:center;justify-content:space-between;">
        <div>
          <div class="kpi-lbl">Credit Score</div>
          <div class="kpi-val">${eo.total_score}/100</div>
          <div class="kpi-sub">${esc(eo.risk_band || '—')} Band</div>
        </div>
        ${scoreRingSVG(eo.total_score, held)}
      </div>
      <div class="kpi kpi-lav">
        <div class="kpi-lbl">Recommended Loan</div>
        <div class="kpi-val">${rec && !held ? esc(rec.recommended_amount_display) : 'HOLD'}</div>
        <div class="kpi-sub">${rec && !held ? 'Capped by surplus' : 'No offer while held'}</div>
      </div>
      <div class="kpi kpi-amber">
        <div class="kpi-lbl">Tenure &amp; Est. EMI</div>
        <div class="kpi-val">${rec && !held ? `${rec.tenure_months}m @ ${rec.annual_interest_rate_pct}%` : '—'}</div>
        <div class="kpi-sub">${rec && !held ? `Est. EMI: ${esc(fmtINR(rec.estimated_monthly_emi))}/mo` : 'Illustrative 14% p.a.'}</div>
      </div>
      <div class="kpi kpi-coral">
        <div class="kpi-lbl">Doc Readiness</div>
        <div class="kpi-val">${readyPct}%</div>
        <div class="kpi-sub">GST–Bank Gap: ${gapPct}%</div>
      </div>
    </div>

    <!-- Visual Analytics: 5-Factor Donut + Horizontal Factor Breakdown -->
    <div class="two-col">
      <div class="card-box" style="margin-bottom:0;">
        <div class="sec-title"><span>Score Composition (5 Pillars)</span><span style="color:#6E6A63;">Weights 25/25/20/15/15</span></div>
        ${donutSVG(factors, eo.total_score)}
      </div>
      <div class="card-box" style="margin-bottom:0;">
        <div class="sec-title"><span>Factor Breakdown &amp; Source Citations</span><span style="color:#6E6A63;">Evidence Verified</span></div>
        ${factorBars}
      </div>
    </div>

    <!-- 7-Document KYC & Financial Checklist -->
    ${docRows ? `<div class="card-box">
      <div class="sec-title"><span>Government Document Checklist (IDs Masked — Last 4 Only)</span><span style="color:#006A52;">${readyPct}% Ready</span></div>
      <table>
        <thead><tr><th style="width:24px;">#</th><th>Document</th><th style="width:92px;">Masked ID</th><th style="width:82px;">Status</th><th>Score Impact</th></tr></thead>
        <tbody>${docRows}</tbody>
      </table>
    </div>` : ''}

    <!-- Credit Officer Memo & Summary -->
    <div class="memo-grid">
      <div class="memo-pane">
        <div class="sec-title"><span>Credit Officer Underwriting Memo</span></div>
        <div>${esc(officerMemo).replace(/\n/g, '<br/>')}</div>
      </div>
      <div class="memo-pane" style="background:#FFFBF3;border-color:#F0E2C2;">
        <div class="sec-title" style="color:#8A5600;"><span>Key Financial Highlights</span></div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          <div style="display:flex;justify-content:space-between;"><span>Monthly Surplus:</span><strong>${rec ? esc(fmtINR(rec.verified_monthly_surplus)) : '—'}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span>Interest Rate:</span><strong>${rec ? `${rec.annual_interest_rate_pct}% p.a.` : '14% p.a.'}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span>GST–Bank Mismatch:</span><strong style="color:${held ? '#C7302B' : '#006A52'};">${gapPct}%</strong></div>
          <div style="display:flex;justify-content:space-between;"><span>Checklist Ready:</span><strong>${readyPct}%</strong></div>
          ${ownerMemo ? `<div style="margin-top:4px;padding-top:5px;border-top:1px dashed #E8D5AA;font-size:7.6px;color:#5C503B;">${esc(ownerMemo.slice(0, 220))}${ownerMemo.length > 220 ? '…' : ''}</div>` : ''}
        </div>
      </div>
    </div>

    <!-- Audit Trail -->
    ${auditRows ? `<div class="card-box">
      <div class="sec-title"><span>Immutable Decision &amp; Audit Timeline</span><span style="color:#6E6A63;">Timestamped</span></div>
      ${auditRows}
    </div>` : ''}

    <!-- Signature Footer -->
    <div class="sign-grid">
      <div>
        <div style="font-size:7.4px;font-weight:700;color:#6E6A63;text-transform:uppercase;">Prepared By</div>
        <div class="sign-line"><span>EasyLoan AI Underwriting System</span><span>Automated Assessment</span></div>
      </div>
      <div>
        <div style="font-size:7.4px;font-weight:700;color:#6E6A63;text-transform:uppercase;">Final Lending Authority</div>
        <div class="sign-line"><span>Branch Credit Manager Signature</span><span>Date: _______________</span></div>
      </div>
    </div>
    <div class="foot">
      <span>EasyLoan AI · Confidential A4 Credit Assessment · ID numbers strictly masked to last 4 digits</span>
      <span>${esc(label)} · Page 1 of 1</span>
    </div>
  </div>
</body>
</html>`;
  }

  function closePreview() {
    const m = document.getElementById('pdfPreviewModal');
    if (m) m.classList.remove('open');
  }

  function openReport(opts) {
    const html = buildReportHTML(opts || {});
    let m = document.getElementById('pdfPreviewModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'pdfPreviewModal';
      m.className = 'pdf-preview-backdrop';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.innerHTML = `
        <div class="pdf-preview-shell">
          <div class="pdf-preview-bar">
            <div style="display:flex;align-items:center;gap:8px;">
              ${window.ELMoneyBagLogo ? window.ELMoneyBagLogo(22, '') : ''}
              <strong style="font-size:14px;">A4 Credit Report Preview</strong>
              <span class="chip" style="font-size:11px;">210 × 297 mm</span>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <button type="button" class="btn btn-accent btn-sm" id="pdfTriggerPrintBtn">Download / Print A4 PDF</button>
              <button type="button" class="btn btn-outline btn-sm" id="pdfPreviewCloseBtn">Close</button>
            </div>
          </div>
          <div class="pdf-preview-desk">
            <iframe id="pdfPreviewFrame" title="A4 Credit Assessment Report"></iframe>
          </div>
        </div>`;
      document.body.appendChild(m);
      m.addEventListener('click', (e) => { if (e.target === m) closePreview(); });
      m.querySelector('#pdfPreviewCloseBtn').onclick = closePreview;
      m.querySelector('#pdfTriggerPrintBtn').onclick = () => {
        const frame = document.getElementById('pdfPreviewFrame');
        if (frame && frame.contentWindow) {
          frame.contentWindow.focus();
          frame.contentWindow.print();
        }
      };
    }
    const frame = m.querySelector('#pdfPreviewFrame');
    frame.srcdoc = html;
    requestAnimationFrame(() => m.classList.add('open'));
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePreview();
  });

  window.ELPdfReport = { buildReportHTML, openReport, closePreview };
})();
