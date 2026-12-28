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
      return `<div class="factor-item">
        <div class="factor-row">
          <span class="factor-name">${esc(f.label)}</span>
          <strong class="factor-score">${f.score} / ${f.max_score}</strong>
        </div>
        <div class="factor-track">
          <div class="factor-fill" style="width:${pct}%;background:${color};"></div>
        </div>
        <div class="factor-cite">${esc(f.source_page || 'Verified source')}</div>
      </div>`;
    }).join('');

    const docRows = checklist.map((it, idx) => `<tr>
      <td class="td-idx">${idx + 1}</td>
      <td class="td-name">${esc(it.name)}</td>
      <td class="td-id">${esc(fmtMasked(it.masked_id))}</td>
      <td class="td-status"><span class="pill" style="${statusStyle(it.status)}">${esc(it.status)}</span></td>
      <td class="td-impact">${esc(it.score_impact || '—')}</td>
    </tr>`).join('');

    const auditRows = audit.map((ev) => {
      const act = String(ev.action || ev.decision || '');
      const dotColor = act.includes('APPROVED') ? '#00A76F' : (act.includes('HOLD') || act.includes('REJECTED') ? '#C7302B' : '#7635DC');
      return `<div class="audit-row">
        <span class="audit-main">
          <span class="audit-dot" style="background:${dotColor};"></span>
          <span><strong style="color:#141414;">${esc(act)}</strong> <span style="color:#8C867D;">·</span> <span style="color:#4E4A45;font-weight:500;">${esc(ev.actor || ev.manager_name || 'System')}</span> <span style="color:#6E6A63;">— ${esc(String(ev.note || ev.reason || '').slice(0, 82))}</span></span>
        </span>
        <span class="audit-time">${esc(fmtDateIST(ev.timestamp))}</span>
      </div>`;
    }).join('');

    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>EasyLoan AI — Credit Assessment Report — ${esc(bizName)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 9mm 11mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    html, body {
      margin: 0; padding: 0; background: #FFFFFF; color: #141414;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 9px; line-height: 1.4;
    }
    .sheet {
      width: 210mm;
      min-height: 297mm;
      padding: 9mm 11mm 8mm;
      margin: 0 auto;
      background: #FFFFFF;
      display: flex;
      flex-direction: column;
    }
    @media print {
      .sheet {
        width: auto;
        min-height: 277mm;
        padding: 0;
        margin: 0;
      }
    }

    /* Header */
    .hero-band {
      background: linear-gradient(125deg, #2B1B20 0%, #3F2028 58%, #592127 100%);
      color: #FFFFFF;
      border-radius: 13px;
      padding: 13px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }
    .hero-stripe {
      height: 3px; width: 100%;
      background: linear-gradient(90deg, #F6C945 0%, #E6A12E 48%, #C7302B 100%);
      border-radius: 99px;
      margin-bottom: 9px;
    }

    /* Shared card container */
    .card-box {
      border: 1px solid #E6E2DA;
      border-radius: 11px;
      padding: 9px 13px;
      background: #FFFFFF;
      margin-bottom: 8px;
      break-inside: avoid;
    }
    .sec-title {
      font-size: 7.4px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.065em;
      color: #C7302B;
      margin: 0 0 6px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    /* Identity Strip */
    .id-strip {
      display: grid;
      grid-template-columns: 1.55fr 1fr 1fr 0.85fr;
      gap: 0;
      align-items: center;
      background: #FBF9F6;
      padding: 8px 14px;
    }
    .id-cell { padding-right: 12px; }
    .id-cell + .id-cell { border-left: 1px solid #E8E3DA; padding-left: 14px; }
    .id-cell.last { text-align: right; padding-right: 0; border-left: 0; padding-left: 8px; }
    .id-lbl { font-size: 6.7px; font-weight: 700; text-transform: uppercase; color: #78736A; letter-spacing: 0.06em; margin-bottom: 1px; }
    .id-val-lg { font-size: 12px; font-weight: 800; color: #141414; line-height: 1.2; }
    .id-val { font-size: 9.6px; font-weight: 700; color: #141414; line-height: 1.25; }
    .id-sub { font-size: 7.4px; color: #5C5954; margin-top: 1px; }

    /* HOLD alert strip */
    .hold-strip {
      background: #FEF1F1;
      border: 1px solid #F4C4C2;
      border-left: 4px solid #C7302B;
      border-radius: 9px;
      padding: 6px 12px;
      margin-bottom: 8px;
      font-size: 7.6px;
      line-height: 1.38;
      color: #7D1B18;
    }

    /* Pastel KPI row */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 9px;
      margin-bottom: 8px;
    }
    .kpi {
      border-radius: 11px;
      padding: 8px 12px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 62px;
    }
    .kpi-mint  { background: linear-gradient(135deg, #E3F8EC, #CBF3DE); color: #004B50; }
    .kpi-lav   { background: linear-gradient(135deg, #EFE4FD, #E2D1FC); color: #27097A; }
    .kpi-amber { background: linear-gradient(135deg, #FFF3D4, #FFE6B0); color: #7A4100; }
    .kpi-coral { background: linear-gradient(135deg, #FFE6DF, #FFD3C6); color: #7A0916; }
    .kpi-lbl { font-size: 6.9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; opacity: 0.82; }
    .kpi-val { font-size: 14px; font-weight: 800; letter-spacing: -0.02em; margin: 2px 0 1px; white-space: nowrap; }
    .kpi-sub { font-size: 6.9px; opacity: 0.86; font-weight: 600; }

    /* Analytics pair */
    .two-col {
      display: grid;
      grid-template-columns: 0.9fr 1.1fr;
      gap: 9px;
      margin-bottom: 8px;
      align-items: stretch;
    }
    .factor-item { margin-bottom: 4.5px; }
    .factor-item:last-child { margin-bottom: 0; }
    .factor-row { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 2px; }
    .factor-name { font-size: 8px; font-weight: 600; color: #1F1E1C; }
    .factor-score { font-size: 8px; font-weight: 700; color: #141414; white-space: nowrap; flex-shrink: 0; }
    .factor-track { height: 5px; background: #EFEDE7; border-radius: 999px; overflow: hidden; }
    .factor-fill { height: 100%; border-radius: 999px; }
    .factor-cite { font-size: 6.4px; color: #7A756D; margin-top: 1px; line-height: 1.2; }

    /* Checklist Table */
    table { width: 100%; border-collapse: collapse; font-size: 7.5px; }
    th {
      text-align: left; font-size: 6.6px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
      color: #6E6A63; padding: 4px 8px; background: #F7F5F2; border-bottom: 1px solid #E6E2DA;
    }
    tbody tr:nth-child(even) { background: #FCFBFA; }
    tbody tr:last-child td { border-bottom: 0; }
    td { padding: 3.1px 8px; border-bottom: 1px solid #EFECE6; vertical-align: middle; }
    .td-idx { width: 22px; color: #7A756D; font-weight: 600; }
    .td-name { width: 158px; font-weight: 600; color: #141414; line-height: 1.22; }
    .td-id { width: 82px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 7.1px; color: #4A4742; }
    .td-status { width: 76px; }
    .td-impact { color: #5C5954; font-size: 6.8px; line-height: 1.24; }
    .pill { display: inline-block; padding: 1.5px 6.5px; border-radius: 999px; font-size: 6.5px; font-weight: 700; letter-spacing: 0.02em; }

    /* Memo & Financial Highlights */
    .memo-grid { display: grid; grid-template-columns: 1.24fr 0.76fr; gap: 9px; margin-bottom: 8px; align-items: stretch; }
    .memo-pane { background: #FBF9F6; border: 1px solid #E8E3DA; border-radius: 11px; padding: 8px 12px; font-size: 7.6px; line-height: 1.44; color: #2B2825; }
    .hl-row { display: flex; justify-content: space-between; align-items: center; padding: 2px 0; border-bottom: 1px dashed #EDE0C2; font-size: 7.4px; }
    .hl-row:last-of-type { border-bottom: 0; }

    /* Audit timeline */
    .audit-row { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; padding: 2.6px 0; border-bottom: 1px dashed #ECE9E2; font-size: 7.2px; line-height: 1.3; }
    .audit-row:last-child { border-bottom: 0; padding-bottom: 0; }
    .audit-main { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
    .audit-dot { width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; transform: translateY(-0.5px); }
    .audit-time { white-space: nowrap; color: #78736A; font-size: 6.7px; flex-shrink: 0; }

    /* Bottom-anchored Signature & Footer */
    .sheet-footer { margin-top: auto; padding-top: 6px; }
    .sign-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; padding-top: 7px; border-top: 1px solid #E6E2DA; }
    .sign-line { border-top: 1px dashed #B9B3A8; margin-top: 13px; padding-top: 3px; font-size: 7.1px; color: #5C5954; display: flex; justify-content: space-between; }
    .foot {
      margin-top: 6px; padding-top: 5px; border-top: 1px solid #EFECE6;
      display: flex; justify-content: space-between; font-size: 6.7px; color: #78736A;
    }
  </style>
</head>
<body>
  <div class="sheet">
    <!-- Branded Executive Header -->
    <div class="hero-band">
      <div style="display:flex;align-items:center;gap:13px;">
        <div style="width:46px;height:46px;border-radius:12px;background:rgba(255,255,255,0.12);display:grid;place-items:center;border:1px solid rgba(255,255,255,0.22);">${logoSvg}</div>
        <div>
          <div style="font-size:18px;font-weight:800;letter-spacing:-0.025em;line-height:1.1;">EasyLoan <span style="color:#FF7B76;">AI</span></div>
          <div style="font-size:7.6px;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.8);margin-top:3px;">Credit Assessment &amp; Underwriting Report</div>
        </div>
      </div>
      <div style="text-align:right;">
        <div style="display:inline-block;padding:3.5px 11px;border-radius:999px;font-size:7.8px;font-weight:800;letter-spacing:0.03em;${statusStyle(status)}">${esc(statusLabel)}</div>
        <div style="font-size:7.6px;color:rgba(255,255,255,0.82);margin-top:5px;">Report ID: <strong style="color:#fff;">${esc(reportId)}</strong></div>
        <div style="font-size:7px;color:rgba(255,255,255,0.68);margin-top:1px;">Generated: ${esc(fmtDateIST())} IST</div>
      </div>
    </div>
    <div class="hero-stripe"></div>

    <!-- Business Identity Strip -->
    <div class="card-box id-strip">
      <div class="id-cell">
        <div class="id-lbl">Business Entity</div>
        <div class="id-val-lg">${esc(bizName)}</div>
        <div class="id-sub">${esc(sector)} · ${esc(location)}</div>
      </div>
      <div class="id-cell">
        <div class="id-lbl">Applicant</div>
        <div class="id-val">${esc(ownerName)}</div>
        <div class="id-sub">Masked KYC On File</div>
      </div>
      <div class="id-cell">
        <div class="id-lbl">Risk Band</div>
        <div class="id-val" style="color:${held ? '#C7302B' : '#006A52'};">${esc(eo.risk_band || '—')} Risk</div>
        <div class="id-sub">GST–Bank Gap: <strong>${gapPct}%</strong></div>
      </div>
      <div class="id-cell last">
        <span style="display:inline-block;padding:3px 9px;border-radius:6px;background:#FFFFFF;border:1px solid #E2DDD3;font-size:6.9px;font-weight:700;letter-spacing:0.03em;color:#5C5954;">${esc(label)}</span>
      </div>
    </div>

    ${held ? `<div class="hold-strip"><strong>HOLD FOR VERIFICATION (NOT PROOF OF FRAUD):</strong> Declared GST sales vs verified bank deposits differ by <strong>${gapPct}%</strong> (&gt;25% threshold). No loan offer is recommended until invoices and deposits are reconciled.</div>` : ''}

    <!-- 4 Pastel KPI Summary Cards -->
    <div class="kpi-grid">
      <div class="kpi kpi-mint" style="flex-direction:row;align-items:center;justify-content:space-between;gap:8px;">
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
      <div class="card-box" style="margin-bottom:0;display:flex;flex-direction:column;justify-content:center;">
        <div class="sec-title"><span>Score Composition (5 Pillars)</span><span style="color:#78736A;font-weight:700;">25/25/20/15/15</span></div>
        <div style="margin:auto 0;">${donutSVG(factors, eo.total_score)}</div>
      </div>
      <div class="card-box" style="margin-bottom:0;">
        <div class="sec-title"><span>Factor Breakdown &amp; Evidence</span><span style="color:#78736A;font-weight:700;">Source Cited</span></div>
        ${factorBars}
      </div>
    </div>

    <!-- 7-Document KYC & Financial Checklist -->
    ${docRows ? `<div class="card-box" style="padding:10px 13px 8px;">
      <div class="sec-title" style="padding:0 1px;"><span>Government Document Checklist (IDs Masked — Last 4 Only)</span><span style="color:#006A52;">${readyPct}% Ready</span></div>
      <table>
        <thead><tr><th class="td-idx">#</th><th>Document</th><th class="td-id">Masked ID</th><th class="td-status">Status</th><th>Score Impact</th></tr></thead>
        <tbody>${docRows}</tbody>
      </table>
    </div>` : ''}

    <!-- Credit Officer Memo & Summary -->
    <div class="memo-grid">
      <div class="memo-pane">
        <div class="sec-title"><span>Credit Officer Underwriting Memo</span></div>
        <div>${esc(officerMemo).replace(/\n/g, '<br/>')}</div>
      </div>
      <div class="memo-pane" style="background:#FFFBF3;border-color:#EFE0BE;">
        <div class="sec-title" style="color:#8A5600;"><span>Key Financial Highlights</span></div>
        <div class="hl-row"><span>Monthly Surplus</span><strong>${rec ? esc(fmtINR(rec.verified_monthly_surplus)) : '—'}</strong></div>
        <div class="hl-row"><span>Interest Rate</span><strong>${rec ? `${rec.annual_interest_rate_pct}% p.a.` : '14% p.a.'}</strong></div>
        <div class="hl-row"><span>GST–Bank Mismatch</span><strong style="color:${held ? '#C7302B' : '#006A52'};">${gapPct}%</strong></div>
        <div class="hl-row"><span>Checklist Ready</span><strong>${readyPct}%</strong></div>
        ${ownerMemo ? `<div style="margin-top:6px;padding-top:6px;border-top:1px dashed #E8D5AA;font-size:7.2px;color:#5C503B;line-height:1.4;">${esc(ownerMemo.slice(0, 180))}${ownerMemo.length > 180 ? '…' : ''}</div>` : ''}
      </div>
    </div>

    <!-- Audit Trail -->
    ${auditRows ? `<div class="card-box" style="margin-bottom:0;">
      <div class="sec-title"><span>Immutable Decision &amp; Audit Timeline</span><span style="color:#78736A;">Timestamped</span></div>
      ${auditRows}
    </div>` : ''}

    <!-- Bottom-anchored Signature & Footer -->
    <div class="sheet-footer">
      <div class="sign-grid">
        <div>
          <div style="font-size:7px;font-weight:700;color:#78736A;text-transform:uppercase;letter-spacing:0.05em;">Prepared By</div>
          <div class="sign-line"><span>EasyLoan AI Underwriting System</span><span>Automated Assessment</span></div>
        </div>
        <div>
          <div style="font-size:7px;font-weight:700;color:#78736A;text-transform:uppercase;letter-spacing:0.05em;">Final Lending Authority</div>
          <div class="sign-line"><span>Branch Credit Manager Signature</span><span>Date: _______________</span></div>
        </div>
      </div>
      <div class="foot">
        <span>EasyLoan AI · Confidential A4 Credit Assessment · ID numbers strictly masked to last 4 digits</span>
        <span>${esc(label)} · Page 1 of 1</span>
      </div>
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
