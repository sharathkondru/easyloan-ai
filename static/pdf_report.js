/* EasyLoan AI — Apple-Style Bento A4 Credit Assessment Report (Pure Vector Print Edition)
 * Engineered specifically for crisp, blade-free PDF export across Preview, Acrobat, & Chrome:
 *   - ZERO CSS filter: drop-shadow(), ZERO heavy blurred box-shadows, ZERO alpha overlay pseudo-elements
 *   - Pure crisp hairline borders (#E5E5EA) & clean vector SVG gradients (400% zoom sharp)
 *   - Tight-tracked SF/Inter display typography, obsidian score tile, cobalt/crimson loan tile
 *   - Symmetrical 2x4 Document Wallet grid with graceful missing-ID labels (never blank "— ·")
 *   - Contextual Next-Steps / Key Strengths pills inside the Summary card so zero empty dead box
 *   - Exact 1-page A4 (210mm x 297mm) with balanced margins and clean signature footer
 */
(function () {
  const FACTOR_PALETTE = [
    { solid: '#28B84E', tint: '#E9F9EE', icon: '<path d="M3 12h4l3-7 4 14 3-7h4"/>' },
    { solid: '#5856D6', tint: '#EFEFFC', icon: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M3 10h18"/>' },
    { solid: '#E68A00', tint: '#FFF4E2', icon: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.2"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M14.5 19c0-2 1.5-3.6 3.5-3.6 1.2 0 2.2.4 2.8 1"/>' },
    { solid: '#0071E3', tint: '#E8F2FC', icon: '<path d="M3 10 12 4l9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 18h18"/>' },
    { solid: '#E02D53', tint: '#FDECEF', icon: '<path d="M12 3 4 6.5V12c0 4.8 3.4 8.2 8 9.5 4.6-1.3 8-4.7 8-9.5V6.5L12 3z"/><path d="m9 12 2 2 4-4"/>' },
  ];

  const DOC_BADGES = [
    { bg: '#0071E3', icon: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M13.5 10h4.5M13.5 13.5h3.5"/>' },
    { bg: '#5856D6', icon: '<path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M9 13h6M9 16.5h4"/>' },
    { bg: '#28B84E', icon: '<path d="M3 9 4.5 4h15L21 9"/><path d="M5 9v10h14V9"/><path d="M9 19v-5h6v5"/>' },
    { bg: '#0A9BB8', icon: '<path d="M3 10 12 3l9 7"/><path d="M5 10v8M12 10v8M19 10v8M3 18h18"/>' },
    { bg: '#E68A00', icon: '<path d="M12 3v18M17 7.5c0-1.9-2.2-3-5-3s-5 1.1-5 3 2.2 2.8 5 3.5 5 1.6 5 3.5-2.2 3-5 3-5-1.1-5-3"/>' },
    { bg: '#9B4DE0', icon: '<path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 1 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/>' },
    { bg: '#D92B4B', icon: '<path d="M12 3 4 6.5V12c0 4.8 3.4 8.2 8 9.5 4.6-1.3 8-4.7 8-9.5V6.5L12 3z"/><path d="m9 12 2 2 4-4"/>' },
  ];

  const DOC_SHORT_NOTES = [
    'Core KYC identity',
    'Sales & tax cross-check',
    'MSME priority status',
    '6m cashflow source',
    'Annual tax filing',
    'Premises verification',
    'Operating trade licence',
  ];

  const BIZ_OWNER_FALLBACK = {
    'Sri Lakshmi Kirana': 'Lakshmi Narayana Rao',
    'Ananya Textiles': 'Ananya Reddy',
    'City Mobile Accessories': 'Imran Shaik',
    'Ravi Traders': 'Ravi Kumar',
    'QuickDeals Wholesale': 'Srinivas Prasad',
    'Kaveri Agro Inputs': 'Ramesh Naidu',
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtINR(n) {
    const v = Math.round(Number(n));
    if (!isFinite(v) || v <= 0) return '—';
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
    if (!s) return '';
    return `•••• ${s.slice(-4)}`;
  }

  function svgIcon(body, size, stroke) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  /* Pure-vector Activity Ring: ZERO CSS filter/drop-shadow so zero raster blades in PDF viewers */
  function heroActivityRingSVG(score, held) {
    const r = 33;
    const c = 2 * Math.PI * r;
    const pct = Math.max(0, Math.min(100, Number(score || 0)));
    const off = c * (1 - pct / 100);
    const stroke = held ? '#FF6B4A' : '#32D74B';
    const track = held ? '#4A2B26' : '#263C32';
    const halo = held ? '#3A1E1B' : '#1E3128';
    return `<svg width="88" height="88" viewBox="0 0 88 88" style="flex-shrink:0;">
      <circle cx="44" cy="44" r="39" fill="none" stroke="${halo}" stroke-width="2.5"/>
      <circle cx="44" cy="44" r="${r}" fill="none" stroke="${track}" stroke-width="8.5"/>
      <circle cx="44" cy="44" r="${r}" fill="none" stroke="${stroke}" stroke-width="8.5" stroke-linecap="round"
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 44 44)"/>
      <text x="44" y="47" text-anchor="middle" font-family="-apple-system,Inter,sans-serif" font-size="16" font-weight="800" fill="#FFFFFF">${pct}</text>
      <text x="44" y="57" text-anchor="middle" font-family="-apple-system,Inter,sans-serif" font-size="6.3" font-weight="700" fill="#A1A1A6" letter-spacing="0.06em">SCORE</text>
    </svg>`;
  }

  function donutSVG(factors, totalScore) {
    const circ = 2 * Math.PI * 41;
    const sum = Math.max(1, factors.reduce((s, f) => s + Number(f.score || 0), 0));
    let off = 0;
    const segs = factors.map((f, i) => {
      const val = Number(f.score || 0);
      const len = (val / sum) * circ;
      const gap = Math.min(2.2, len * 0.08);
      const seg = `<circle cx="52" cy="52" r="41" fill="none" stroke="${FACTOR_PALETTE[i % FACTOR_PALETTE.length].solid}" stroke-width="15" stroke-linecap="butt"
        stroke-dasharray="${Math.max(1, len - gap).toFixed(2)} ${(circ - Math.max(1, len - gap)).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 52 52)"/>`;
      off += len;
      return seg;
    }).join('');
    const legend = factors.map((f, i) => {
      const p = FACTOR_PALETTE[i % FACTOR_PALETTE.length];
      const short = String(f.label || '').split(' ')[0];
      return `<div class="dleg-row">
        <span class="dleg-lbl"><span class="dleg-dot" style="background:${p.solid};"></span>${esc(short)}</span>
        <strong class="dleg-val">${f.score}<span style="color:#86868B;font-weight:600;">/${f.max_score}</span></strong>
      </div>`;
    }).join('');
    return `<div style="display:flex;align-items:center;gap:14px;">
      <svg width="104" height="104" viewBox="0 0 104 104" style="flex-shrink:0;">
        <circle cx="52" cy="52" r="41" fill="none" stroke="#F2F2F7" stroke-width="15"/>
        ${segs}
        <text x="52" y="51" text-anchor="middle" font-family="-apple-system,Inter,sans-serif" font-size="19" font-weight="800" fill="#1D1D1F" letter-spacing="-0.03em">${totalScore}</text>
        <text x="52" y="62" text-anchor="middle" font-family="-apple-system,Inter,sans-serif" font-size="6.4" font-weight="700" fill="#86868B" letter-spacing="0.06em">OF 100</text>
      </svg>
      <div style="flex:1;min-width:0;">${legend}</div>
    </div>`;
  }

  function statusPillStyle(status) {
    const s = String(status || '').toUpperCase();
    if (s === 'APPROVED' || s === 'VERIFIED') return 'background:#E6F7EC;color:#0E7433;border:0.75px solid #BFE9CC;';
    if (s === 'HOLD' || s === 'REJECTED' || s === 'MISSING') return 'background:#FEECEF;color:#BD1C36;border:0.75px solid #F6C5CE;';
    return 'background:#FFF4E0;color:#8F5200;border:0.75px solid #F3D9A6;';
  }

  function statusDotColor(status) {
    const s = String(status || '').toUpperCase();
    if (s.includes('APPROVED') || s === 'VERIFIED') return '#28B84E';
    if (s.includes('HOLD') || s.includes('REJECTED') || s === 'MISSING') return '#E02D53';
    if (s.includes('SCORED')) return '#0071E3';
    if (s.includes('ADMIN_VIEWED') || s.includes('VIEW')) return '#5856D6';
    return '#E68A00';
  }

  function buildReportHTML(opts) {
    const eo = opts.engineOutput || {};
    const factors = eo.factors || [];
    const rec = eo.loan_recommendation || null;
    const held = !!eo.held;
    const status = String(held ? 'HOLD' : (opts.queueStatus || eo.status || 'APPROVED')).toUpperCase();
    const statusLabel = status.replace(/_/g, ' ');
    const stageRaw = String(opts.queueStatus || eo.status || '').toUpperCase().replace(/_/g, ' ');
    const bizName = opts.businessName || eo.business_name || 'Business Applicant';
    const rawOwner = opts.ownerName || '';
    const ownerName = (rawOwner && rawOwner !== 'Verified Applicant')
      ? rawOwner
      : (BIZ_OWNER_FALLBACK[bizName] || rawOwner || 'Verified Applicant');
    const sector = opts.sector || eo.sector || 'MSME';
    const location = opts.location || eo.location || 'India';
    const reportId = opts.reportId || 'EL-RPT-DEMO';
    const label = opts.label || (eo.is_synthetic ? 'SYNTHETIC DEMO' : 'VERIFIED REPORT');
    const gapPct = Math.round(Number(eo.gst_bank_mismatch_pct || 0));
    const checklist = (opts.checklist && opts.checklist.items) || [];
    const readyPct = (opts.checklist && opts.checklist.readiness_pct != null)
      ? opts.checklist.readiness_pct
      : (checklist.length ? Math.round((checklist.filter((i) => i.status === 'VERIFIED').length / checklist.length) * 100) : 100);
    const missingDocs = checklist.filter((i) => i.status === 'MISSING').length;
    const surplusVal = rec && Number(rec.verified_monthly_surplus) > 0 ? Number(rec.verified_monthly_surplus) : 0;
    const officerMemo = (opts.memo && opts.memo.officer_memo) || eo.decision_summary || 'Prepared from verified document data and deterministic underwriting rules.';
    const ownerMemo = (opts.memo && (opts.memo.owner_explanation || (opts.memo.owner_explanations || {}).en)) || '';
    const audit = (opts.auditTrail || []).slice(0, 5);
    const logoSvg = window.ELMoneyBagLogo ? window.ELMoneyBagLogo(22, '') : '';

    const heroSubColor = held ? '#D92B4B' : '#0071E3';
    const heroHeadline = held
      ? 'Verification required.'
      : (rec ? `Eligible for ${esc(rec.recommended_amount_display)}.` : 'Assessment complete.');

    const factorRows = factors.map((f, i) => {
      const p = FACTOR_PALETTE[i % FACTOR_PALETTE.length];
      const useRed = held && f.key === 'documentation_integrity';
      const pct = Math.max(5, Math.min(100, Math.round((Number(f.score || 0) / Math.max(1, Number(f.max_score || 1))) * 100)));
      return `<div class="f-item">
        <div class="f-ico" style="background:${useRed ? '#FDECEF' : p.tint};">${svgIcon(p.icon, 11, useRed ? '#D92B4B' : p.solid)}</div>
        <div class="f-body">
          <div class="f-top">
            <span class="f-name">${esc(f.label)}</span>
            <span class="f-score">${f.score}<span class="f-max">/${f.max_score}</span></span>
          </div>
          <div class="f-track"><div class="f-fill" style="width:${pct}%;background:${useRed ? '#E02D53' : p.solid};"></div></div>
          <div class="f-cite">${esc(f.source_page || 'Verified source')}</div>
        </div>
      </div>`;
    }).join('');

    const docTilesCore = checklist.map((it, idx) => {
      const badge = DOC_BADGES[idx % DOC_BADGES.length];
      const shortNote = DOC_SHORT_NOTES[idx] || 'Submitted record';
      const masked = fmtMasked(it.masked_id);
      const subHTML = masked
        ? `<span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#3A3A3C;font-weight:600;">${esc(masked)}</span> · ${esc(shortNote)}`
        : `<span style="color:#8E8E93;font-style:italic;">Not uploaded</span> · ${esc(shortNote)}`;
      return `<div class="doc-tile">
        <div class="doc-app-ico" style="background:${badge.bg};">${svgIcon(badge.icon, 13, '#FFFFFF')}</div>
        <div class="doc-meta">
          <div class="doc-name">${esc(it.name)}</div>
          <div class="doc-sub">${subHTML}</div>
        </div>
        <span class="doc-chip" style="${statusPillStyle(it.status)}">
          <span style="width:4.5px;height:4.5px;border-radius:50%;background:${statusDotColor(it.status)};display:inline-block;"></span>
          ${esc(it.status)}
        </span>
      </div>`;
    }).join('');

    const privacyTile = checklist.length % 2 === 1 ? `<div class="doc-tile doc-privacy">
        <div class="doc-app-ico" style="background:#1D1D1F;">${svgIcon('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>', 12, '#FFFFFF')}</div>
        <div class="doc-meta">
          <div class="doc-name">Privacy &amp; Data Masking</div>
          <div class="doc-sub" style="color:#5856D6;font-weight:600;">All IDs encrypted · Last 4 digits shown</div>
        </div>
        <span class="doc-chip" style="background:#FFFFFF;color:#5856D6;border:0.75px solid #D8D7F8;">PROTECTED</span>
      </div>` : '';
    const docTiles = docTilesCore + privacyTile;

    const actionChips = held
      ? [
          'Reconcile GSTR-3B vs 6m bank credits',
          missingDocs > 0 ? `Upload ${missingDocs} missing document${missingDocs > 1 ? 's' : ''}` : 'Verify uploaded KYC originals',
          'Re-submit for credit officer clearance',
        ]
      : [
          'Proceed with branch KYC verification',
          `Indicative limit ${rec ? esc(rec.recommended_amount_display) : '—'} at ${rec ? rec.annual_interest_rate_pct : 14}% p.a.`,
          'Final sanction by branch credit manager',
        ];
    const actionChipsHTML = actionChips.map((txt, idx) => `<div class="act-chip">
      <span class="act-num" style="background:${held ? '#FDECEF' : '#E9F9EE'};color:${held ? '#BD1C36' : '#0E7433'};">${idx + 1}</span>
      <span>${txt}</span>
    </div>`).join('');

    const auditRows = audit.map((ev) => {
      const act = String(ev.action || ev.decision || '');
      const col = statusDotColor(act);
      return `<div class="aud-row">
        <span class="aud-left">
          <span class="aud-dot" style="background:${col};"></span>
          <span><strong style="color:#1D1D1F;">${esc(act)}</strong> <span style="color:#AEAEB2;">·</span> <span style="color:#48484A;font-weight:500;">${esc(ev.actor || ev.manager_name || 'System')}</span> <span style="color:#6E6E73;">— ${esc(String(ev.note || ev.reason || '').slice(0, 74))}</span></span>
        </span>
        <span class="aud-time">${esc(fmtDateIST(ev.timestamp))}</span>
      </div>`;
    }).join('');

    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>EasyLoan AI — ${esc(bizName)} — Credit Assessment Report</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    html, body {
      margin: 0; padding: 0;
      background: #F5F5F7;
      color: #1D1D1F;
      font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Inter', sans-serif;
      font-size: 9px;
      line-height: 1.4;
    }
    .sheet {
      width: 210mm;
      height: 297mm;
      padding: 9mm 11mm 8mm;
      margin: 0 auto;
      background: #F5F5F7;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    /* Minimalist Top Brand Bar */
    .nav-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 2px 7px;
      border-bottom: 1px solid #DFDFE5;
      margin-bottom: 9px;
    }
    .brand { display: flex; align-items: center; gap: 8px; }
    .brand-icon {
      width: 30px; height: 30px; border-radius: 9px;
      background: #FFFFFF;
      border: 1px solid #E5E5EA;
      display: grid; place-items: center;
    }
    .brand-word { font-size: 13.5px; font-weight: 800; letter-spacing: -0.03em; color: #1D1D1F; }
    .brand-word span { color: #C7302B; }
    .brand-tag { font-size: 7.4px; color: #6E6E73; font-weight: 500; margin-left: 6px; padding-left: 8px; border-left: 1px solid #D1D1D6; }
    .nav-right { display: flex; align-items: center; gap: 9px; font-size: 7.2px; color: #6E6E73; }
    .status-pill {
      display: inline-flex; align-items: center; gap: 4.5px;
      padding: 3px 9.5px; border-radius: 999px;
      font-size: 7px; font-weight: 700; letter-spacing: 0.03em;
    }

    /* Apple Editorial Hero */
    .hero-head { margin-bottom: 9px; }
    .hero-title {
      font-size: 21.5px; font-weight: 800; letter-spacing: -0.035em; line-height: 1.08; color: #1D1D1F; margin: 0;
    }
    .hero-subline {
      font-size: 15px; font-weight: 700; letter-spacing: -0.028em; line-height: 1.18; margin: 1px 0 4px;
      color: ${heroSubColor};
    }
    .hero-meta {
      display: flex; align-items: center; gap: 7px; flex-wrap: wrap;
      font-size: 7.8px; color: #515154; font-weight: 500;
    }
    .meta-sep { width: 3px; height: 3px; border-radius: 50%; background: #C7C7CC; }
    .label-tag {
      background: #FFFFFF; color: #48484A; font-size: 6.4px; font-weight: 700;
      letter-spacing: 0.05em; padding: 2px 7px; border-radius: 999px;
      border: 0.75px solid #DFDFE5;
    }

    /* Crisp Flat-Vector Bento Tile (ZERO muddy shadows / blades) */
    .tile {
      background: #FFFFFF;
      border-radius: 15px;
      padding: 10px 13px;
      border: 0.85px solid #E4E4EA;
    }
    .eyebrow {
      font-size: 6.7px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.065em; color: #86868B;
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;
    }

    /* Row 1: Asymmetric Bento Hero */
    .bento-top {
      display: grid;
      grid-template-columns: 1.38fr 1.04fr 0.86fr;
      gap: 9px;
      margin-bottom: 8px;
    }
    .tile-obsidian {
      background: #1C1C1E;
      border: 0.85px solid #2C2C2E;
      color: #FFFFFF;
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 11px 15px;
    }
    .obs-lbl { font-size: 6.9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #A1A1A6; }
    .obs-val { font-size: 32px; font-weight: 800; letter-spacing: -0.04em; line-height: 1; margin: 5px 0 6px; }
    .obs-val span { font-size: 13px; color: #8E8E93; font-weight: 600; }
    .obs-pill {
      display: inline-flex; align-items: center; gap: 4.5px;
      background: #2C2C2E; border: 0.75px solid #3A3A3C;
      border-radius: 999px; padding: 2.5px 8.5px; font-size: 6.7px; font-weight: 700; letter-spacing: 0.03em; color: #F5F5F7;
    }

    .tile-loan {
      background: ${held ? '#9E1F2E' : '#1E40AF'};
      border: 0.85px solid ${held ? '#821825' : '#1A3696'};
      color: #FFFFFF;
      display: flex; flex-direction: column; justify-content: space-between;
      padding: 11px 14px;
    }
    .loan-ico {
      width: 24px; height: 24px; border-radius: 7px;
      background: ${held ? '#B83344' : '#3358C7'};
      display: grid; place-items: center;
    }
    .loan-val { font-size: 20px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.08; margin: 4px 0 2px; white-space: nowrap; }
    .loan-sub { font-size: 7.2px; color: ${held ? '#F7D2D6' : '#CFE0FF'}; font-weight: 500; }
    .loan-emi {
      display: inline-block; margin-top: 5px; padding: 2px 8px; border-radius: 999px;
      background: ${held ? '#7F1724' : '#163186'}; font-size: 6.8px; font-weight: 700; color: #FFFFFF;
    }

    .stack-col { display: flex; flex-direction: column; gap: 8px; }
    .mini-tile {
      flex: 1; border-radius: 13px; padding: 8px 12px;
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .mini-mint { background: #E7F8EE; border: 0.85px solid #C6EAD4; color: #0B5D2A; }
    .mini-warm { background: ${gapPct > 25 ? '#FDECEF' : '#FFF4E0'}; border: 0.85px solid ${gapPct > 25 ? '#F5C7D0' : '#F3DCAD'}; color: ${gapPct > 25 ? '#9E1B32' : '#7C4700'}; }
    .mini-ico {
      width: 28px; height: 28px; border-radius: 9px; display: grid; place-items: center; flex-shrink: 0;
    }
    .mini-val { font-size: 17px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.05; }
    .mini-lbl { font-size: 6.9px; font-weight: 600; opacity: 0.82; margin-top: 1px; }

    /* HOLD alert strip */
    .hold-pill {
      background: #FDECEF;
      border: 0.85px solid #F3BDC8;
      border-left: 3.5px solid #D92B4B;
      border-radius: 10px; padding: 5.5px 11px; margin-bottom: 8px;
      display: flex; align-items: center; gap: 8px;
      font-size: 7.3px; color: #8C152B; line-height: 1.3;
    }

    /* Row 2: Analytics Bento */
    .bento-mid {
      display: grid; grid-template-columns: 0.92fr 1.08fr; gap: 9px; margin-bottom: 8px; align-items: stretch;
    }
    .dleg-row { display: flex; justify-content: space-between; align-items: center; padding: 3px 0; border-bottom: 0.75px solid #F0F0F5; font-size: 7.7px; }
    .dleg-row:last-child { border-bottom: 0; }
    .dleg-lbl { display: inline-flex; align-items: center; gap: 5.5px; color: #3A3A3C; font-weight: 500; }
    .dleg-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
    .dleg-val { color: #1D1D1F; font-weight: 700; }

    .f-item { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 4.5px; }
    .f-item:last-child { margin-bottom: 0; }
    .f-ico { width: 20px; height: 20px; border-radius: 6px; display: grid; place-items: center; flex-shrink: 0; margin-top: 1px; }
    .f-body { flex: 1; min-width: 0; }
    .f-top { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; margin-bottom: 2px; }
    .f-name { font-size: 7.8px; font-weight: 600; color: #1D1D1F; }
    .f-score { font-size: 7.8px; font-weight: 800; color: #1D1D1F; white-space: nowrap; }
    .f-max { color: #86868B; font-weight: 600; font-size: 6.9px; }
    .f-track { height: 4.5px; background: #EFEFF4; border-radius: 999px; overflow: hidden; }
    .f-fill { height: 100%; border-radius: 999px; }
    .f-cite { font-size: 6.1px; color: #86868B; margin-top: 1px; }

    /* Row 3: Symmetrical 2x4 Document Wallet */
    .doc-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 5.5px 10px;
    }
    .doc-tile {
      display: flex; align-items: center; gap: 8px;
      padding: 5.5px 9px; border-radius: 10px;
      background: #F8F8FA;
      border: 0.75px solid #EAEAF0;
    }
    .doc-privacy { background: #F1F1FC; border-color: #DCDCF5; }
    .doc-app-ico {
      width: 24px; height: 24px; border-radius: 7px;
      display: grid; place-items: center; flex-shrink: 0;
    }
    .doc-meta { flex: 1; min-width: 0; }
    .doc-name { font-size: 7.5px; font-weight: 700; color: #1D1D1F; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .doc-sub { font-size: 6.4px; color: #6E6E73; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; }
    .doc-chip {
      display: inline-flex; align-items: center; gap: 3.5px;
      padding: 1.8px 6px; border-radius: 999px; font-size: 5.9px; font-weight: 700; flex-shrink: 0; letter-spacing: 0.02em;
    }

    /* Row 4: Memo + Next Steps + Financial Snapshot */
    .bento-memo {
      display: grid; grid-template-columns: 1.32fr 0.68fr; gap: 9px; margin-bottom: 8px; align-items: stretch;
    }
    .memo-text { font-size: 7.6px; line-height: 1.46; color: #2C2C2E; }
    .owner-note { margin-top: 5px; padding-top: 5px; border-top: 0.75px solid #EFEFF4; font-size: 6.8px; color: #6E6E73; line-height: 1.36; }
    .act-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: 8px; padding-top: 7px; border-top: 0.75px solid #EFEFF4; }
    .act-chip { display: flex; align-items: flex-start; gap: 5px; font-size: 6.5px; color: #3A3A3C; font-weight: 500; line-height: 1.28; background: #F8F8FA; border: 0.6px solid #ECECF2; border-radius: 8px; padding: 5px 6px; }
    .act-num { width: 13px; height: 13px; border-radius: 50%; display: grid; place-items: center; font-size: 6.2px; font-weight: 800; flex-shrink: 0; }

    .tile-pearl { background: #FAFAFD; }
    .snap-row { display: flex; justify-content: space-between; align-items: center; padding: 3.8px 0; border-bottom: 0.75px solid #ECECF2; font-size: 7.5px; }
    .snap-row:last-child { border-bottom: 0; }
    .snap-row span { color: #6E6E73; font-weight: 500; }
    .snap-row strong { color: #1D1D1F; font-weight: 700; }

    /* Row 5: Audit Strip */
    .aud-row { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; padding: 2.7px 0; border-bottom: 0.75px solid #F0F0F5; font-size: 6.9px; }
    .aud-row:last-child { border-bottom: 0; padding-bottom: 0; }
    .aud-left { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
    .aud-dot { width: 5.5px; height: 5.5px; border-radius: 50%; flex-shrink: 0; transform: translateY(-0.5px); }
    .aud-time { white-space: nowrap; color: #86868B; font-size: 6.5px; font-variant-numeric: tabular-nums; flex-shrink: 0; }

    /* Bottom-anchored Signature & Legal Footnote */
    .footer-wrap { margin-top: auto; padding-top: 8px; }
    .sign-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; padding-top: 8px; border-top: 0.85px solid #DFDFE5; }
    .sign-lbl { font-size: 6.4px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #86868B; }
    .sign-line { border-top: 0.85px solid #C7C7CC; margin-top: 15px; padding-top: 3px; display: flex; justify-content: space-between; font-size: 6.8px; color: #6E6E73; }
    .footnote { margin-top: 6px; display: flex; justify-content: space-between; font-size: 6.3px; color: #86868B; }
  </style>
</head>
<body>
  <div class="sheet">
    <!-- Minimalist Brand Strip -->
    <div class="nav-bar">
      <div class="brand">
        <div class="brand-icon">${logoSvg}</div>
        <div class="brand-word">EasyLoan <span>AI</span></div>
        <div class="brand-tag">Credit Assessment Report</div>
      </div>
      <div class="nav-right">
        <span>ID <strong style="color:#1D1D1F;">${esc(reportId)}</strong></span>
        <span>·</span>
        <span>${esc(fmtDateIST())} IST</span>
        <span class="status-pill" style="${statusPillStyle(status)}">
          <span style="width:5px;height:5px;border-radius:50%;background:${statusDotColor(status)};display:inline-block;"></span>
          ${esc(statusLabel)}
        </span>
      </div>
    </div>

    <!-- Editorial Apple Display Hero -->
    <div class="hero-head">
      <h1 class="hero-title">${esc(bizName)}</h1>
      <div class="hero-subline">${heroHeadline}</div>
      <div class="hero-meta">
        <span>${esc(ownerName)}</span><span class="meta-sep"></span>
        <span>${esc(sector)}</span><span class="meta-sep"></span>
        <span>${esc(location)}</span>
        ${stageRaw && stageRaw !== statusLabel ? `<span class="meta-sep"></span><span>Stage: ${esc(stageRaw)}</span>` : ''}
        <span class="meta-sep"></span>
        <span class="label-tag">${esc(label)}</span>
      </div>
    </div>

    ${held ? `<div class="hold-pill">${svgIcon('<path d="M12 9v4M12 17h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', 14, '#D92B4B')}<span><strong>Hold for Verification (not proof of fraud):</strong> GST sales vs bank deposits differ by <strong>${gapPct}%</strong> (&gt;25% threshold). No loan offer is recommended until reconciled.</span></div>` : ''}

    <!-- Row 1: Crisp Vector Bento Hero Grid -->
    <div class="bento-top">
      <div class="tile tile-obsidian">
        <div>
          <div class="obs-lbl">Underwriting Score</div>
          <div class="obs-val">${eo.total_score}<span>/100</span></div>
          <div class="obs-pill">
            <span style="width:5px;height:5px;border-radius:50%;background:${held ? '#FF6B4A' : '#32D74B'};display:inline-block;"></span>
            ${esc(eo.risk_band || '—')} RISK BAND
          </div>
        </div>
        ${heroActivityRingSVG(eo.total_score, held)}
      </div>

      <div class="tile tile-loan">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="obs-lbl" style="color:${held ? '#F7D2D6' : '#CFE0FF'};">Safe Loan Offer</span>
          <span class="loan-ico">${svgIcon('<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>', 13, '#FFFFFF')}</span>
        </div>
        <div>
          <div class="loan-val">${rec && !held ? esc(rec.recommended_amount_display) : 'HOLD'}</div>
          <div class="loan-sub">${rec && !held ? `${rec.tenure_months} months · ${rec.annual_interest_rate_pct}% p.a. illustrative` : 'No offer issued while held'}</div>
          <span class="loan-emi">${rec && !held ? `Est. EMI ${esc(fmtINR(rec.estimated_monthly_emi))}/mo` : 'Pending reconciliation'}</span>
        </div>
      </div>

      <div class="stack-col">
        <div class="mini-tile mini-mint">
          <div>
            <div class="mini-val">${readyPct}%</div>
            <div class="mini-lbl">Docs Verified</div>
          </div>
          <div class="mini-ico" style="background:#28B84E;">${svgIcon('<path d="M12 3 4 6.5V12c0 4.8 3.4 8.2 8 9.5 4.6-1.3 8-4.7 8-9.5V6.5L12 3z"/><path d="m9 12 2 2 4-4"/>', 14, '#FFFFFF')}</div>
        </div>
        <div class="mini-tile mini-warm">
          <div>
            <div class="mini-val">${gapPct}%</div>
            <div class="mini-lbl">GST–Bank Gap</div>
          </div>
          <div class="mini-ico" style="background:${gapPct > 25 ? '#D92B4B' : '#E68A00'};">${svgIcon('<path d="M12 3v18M5 8h14M6 8l-2 5h4l-2-5zM18 8l-2 5h4l-2-5z"/>', 14, '#FFFFFF')}</div>
        </div>
      </div>
    </div>

    <!-- Row 2: Score Pillars Donut + Evidence Breakdown -->
    <div class="bento-mid">
      <div class="tile" style="display:flex;flex-direction:column;">
        <div class="eyebrow"><span>Score Composition</span><span>Weights 25·25·20·15·15</span></div>
        <div style="margin:auto 0;">${donutSVG(factors, eo.total_score)}</div>
      </div>
      <div class="tile">
        <div class="eyebrow"><span>Evidence &amp; Pillar Breakdown</span><span>Source Cited</span></div>
        ${factorRows}
      </div>
    </div>

    <!-- Row 3: Symmetrical 2x4 Document Wallet -->
    ${docTiles ? `<div class="tile" style="margin-bottom:8px;padding:9px 12px;">
      <div class="eyebrow"><span>Document Wallet · IDs Masked (Last 4 Only)</span><span style="color:#0E7433;">${readyPct}% Complete</span></div>
      <div class="doc-grid">${docTiles}</div>
    </div>` : ''}

    <!-- Row 4: Memo + Next Steps + Financial Snapshot -->
    <div class="bento-memo">
      <div class="tile">
        <div class="eyebrow"><span>Credit Officer Summary</span><span style="color:#5856D6;">Underwriting Note</span></div>
        <div class="memo-text">${esc(officerMemo).replace(/\n/g, '<br/>')}</div>
        ${ownerMemo ? `<div class="owner-note">${esc(ownerMemo.slice(0, 180))}${ownerMemo.length > 180 ? '…' : ''}</div>` : ''}
        <div class="act-list">${actionChipsHTML}</div>
      </div>
      <div class="tile tile-pearl">
        <div class="eyebrow"><span>Financial Snapshot</span><span>Key Figures</span></div>
        <div class="snap-row"><span>Monthly Surplus</span><strong>${surplusVal ? esc(fmtINR(surplusVal)) : 'Pending check'}</strong></div>
        <div class="snap-row"><span>Indicative Rate</span><strong>${rec ? `${rec.annual_interest_rate_pct}% p.a.` : '14% p.a.'}</strong></div>
        <div class="snap-row"><span>GST–Bank Gap</span><strong style="color:${held ? '#BD1C36' : '#0E7433'};">${gapPct}%</strong></div>
        <div class="snap-row"><span>Docs Ready</span><strong>${readyPct}%</strong></div>
        <div class="snap-row"><span>Missing Docs</span><strong style="color:${missingDocs > 0 ? '#BD1C36' : '#0E7433'};">${missingDocs} of ${checklist.length || 7}</strong></div>
      </div>
    </div>

    <!-- Row 5: Audit Timeline -->
    ${auditRows ? `<div class="tile" style="padding:11px 14px;">
      <div class="eyebrow"><span>Activity &amp; Audit Trail</span><span>Immutable · IST</span></div>
      ${auditRows}
    </div>` : ''}

    <!-- Bottom-anchored Signature & Legal Footnote -->
    <div class="footer-wrap">
      <div class="sign-grid">
        <div>
          <div class="sign-lbl">Prepared By</div>
          <div class="sign-line"><span>EasyLoan AI Underwriting System</span><span>Automated Assessment</span></div>
        </div>
        <div>
          <div class="sign-lbl">Final Lending Authority</div>
          <div class="sign-line"><span>Branch Credit Manager Signature</span><span>Date: _______________</span></div>
        </div>
      </div>
      <div class="footnote">
        <span>EasyLoan AI · Confidential A4 Credit Assessment · All government IDs masked to last 4 digits</span>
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
              <strong style="font-size:14px;letter-spacing:-0.015em;">A4 Credit Report Preview</strong>
              <span class="chip" style="font-size:11px;background:#F5F5F7;color:#48484A;">210 × 297 mm</span>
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
