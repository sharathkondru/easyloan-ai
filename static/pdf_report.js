/* EasyLoan AI — Apple-Style Bento A4 Credit Assessment Report
 * Glossy, minimalist editorial A4 (210mm x 297mm) inspired by Apple Small Business:
 *   - Soft alabaster #F5F5F7 canvas with sculpted white, obsidian, & jewel-gradient bento tiles
 *   - Tight-tracked SF/Inter display typography & luminous specular highlights
 *   - Apple Activity-style glossy score ring + 5-pillar donut + vibrant pill bars with mini icons
 *   - Colorful rounded-square app-icon Document Wallet grid (masked IDs, last 4 only)
 *   - Executive Credit Note, Financial Snapshot, Audit Timeline & bottom-anchored signature footer
 * Zero external image/chart libraries; print-exact colors on 1 single A4 page.
 */
(function () {
  const FACTOR_PALETTE = [
    { solid: '#30D158', grad: 'linear-gradient(90deg, #34C759, #30D158)', tint: '#E8FBEF', icon: '<path d="M3 12h4l3-7 4 14 3-7h4"/>' },
    { solid: '#5E5CE6', grad: 'linear-gradient(90deg, #5E5CE6, #7D7AFF)', tint: '#EEEDFD', icon: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M3 10h18"/>' },
    { solid: '#FF9F0A', grad: 'linear-gradient(90deg, #FF9500, #FFBF3C)', tint: '#FFF5E5', icon: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.2"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M14.5 19c0-2 1.5-3.6 3.5-3.6 1.2 0 2.2.4 2.8 1"/>' },
    { solid: '#0A84FF', grad: 'linear-gradient(90deg, #007AFF, #40A9FF)', tint: '#E7F3FF', icon: '<path d="M3 10 12 4l9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 18h18"/>' },
    { solid: '#FF375F', grad: 'linear-gradient(90deg, #FF2D55, #FF6482)', tint: '#FFEBF0', icon: '<path d="M12 3 4 6.5V12c0 4.8 3.4 8.2 8 9.5 4.6-1.3 8-4.7 8-9.5V6.5L12 3z"/><path d="m9 12 2 2 4-4"/>' },
  ];

  const DOC_BADGES = [
    { code: 'PAN', bg: 'linear-gradient(135deg, #0A84FF, #0055D4)', icon: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M13.5 10h4.5M13.5 13.5h3.5"/>' },
    { code: 'GST', bg: 'linear-gradient(135deg, #5E5CE6, #4338CA)', icon: '<path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M9 13h6M9 16.5h4"/>' },
    { code: 'UDY', bg: 'linear-gradient(135deg, #30D158, #059669)', icon: '<path d="M3 9 4.5 4h15L21 9"/><path d="M5 9v10h14V9"/><path d="M9 19v-5h6v5"/>' },
    { code: 'BNK', bg: 'linear-gradient(135deg, #00C7BE, #0284C7)', icon: '<path d="M3 10 12 3l9 7"/><path d="M5 10v8M12 10v8M19 10v8M3 18h18"/>' },
    { code: 'ITR', bg: 'linear-gradient(135deg, #FF9F0A, #EA580C)', icon: '<path d="M12 3v18M17 7.5c0-1.9-2.2-3-5-3s-5 1.1-5 3 2.2 2.8 5 3.5 5 1.6 5 3.5-2.2 3-5 3-5-1.1-5-3"/>' },
    { code: 'ADR', bg: 'linear-gradient(135deg, #BF5AF2, #7C3AED)', icon: '<path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 1 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/>' },
    { code: 'TRD', bg: 'linear-gradient(135deg, #FF375F, #C7302B)', icon: '<path d="M12 3 4 6.5V12c0 4.8 3.4 8.2 8 9.5 4.6-1.3 8-4.7 8-9.5V6.5L12 3z"/><path d="m9 12 2 2 4-4"/>' },
  ];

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
    return `•••• ${s.slice(-4)}`;
  }

  function svgIcon(body, size, stroke) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function heroActivityRingSVG(score, held) {
    const r = 34;
    const c = 2 * Math.PI * r;
    const pct = Math.max(0, Math.min(100, Number(score || 0)));
    const off = c * (1 - pct / 100);
    const gid = held ? 'ringHoldGrad' : 'ringOkGrad';
    const c1 = held ? '#FF453A' : '#30D158';
    const c2 = held ? '#FF9F0A' : '#00C7BE';
    return `<svg width="90" height="90" viewBox="0 0 88 88" style="flex-shrink:0;filter:drop-shadow(0 0 10px ${held ? 'rgba(255,69,58,0.45)' : 'rgba(48,209,88,0.42)'});">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <circle cx="44" cy="44" r="${r}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="9"/>
      <circle cx="44" cy="44" r="${r}" fill="none" stroke="url(#${gid})" stroke-width="9" stroke-linecap="round"
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 44 44)"/>
      <circle cx="44" cy="44" r="22" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
      <text x="44" y="47" text-anchor="middle" font-family="-apple-system,Inter,sans-serif" font-size="16" font-weight="800" fill="#FFFFFF">${pct}</text>
      <text x="44" y="57" text-anchor="middle" font-family="-apple-system,Inter,sans-serif" font-size="6.5" font-weight="600" fill="rgba(255,255,255,0.62)" letter-spacing="0.06em">SCORE</text>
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
        <circle cx="52" cy="52" r="41" fill="none" stroke="#F0F0F5" stroke-width="15"/>
        ${segs}
        <text x="52" y="51" text-anchor="middle" font-family="-apple-system,Inter,sans-serif" font-size="19" font-weight="800" fill="#1D1D1F" letter-spacing="-0.03em">${totalScore}</text>
        <text x="52" y="62" text-anchor="middle" font-family="-apple-system,Inter,sans-serif" font-size="6.4" font-weight="700" fill="#86868B" letter-spacing="0.06em">OF 100</text>
      </svg>
      <div style="flex:1;min-width:0;">${legend}</div>
    </div>`;
  }

  function statusPillStyle(status) {
    const s = String(status || '').toUpperCase();
    if (s === 'APPROVED' || s === 'VERIFIED') return 'background:#E6F9EC;color:#0A7B34;';
    if (s === 'HOLD' || s === 'REJECTED' || s === 'MISSING') return 'background:#FFECEE;color:#C71E2E;';
    return 'background:#FFF4E0;color:#9A5B00;';
  }

  function statusDotColor(status) {
    const s = String(status || '').toUpperCase();
    if (s.includes('APPROVED') || s === 'VERIFIED') return '#30D158';
    if (s.includes('HOLD') || s.includes('REJECTED') || s === 'MISSING') return '#FF375F';
    if (s.includes('SCORED')) return '#0A84FF';
    if (s.includes('ADMIN_VIEWED') || s.includes('VIEW')) return '#5E5CE6';
    return '#FF9F0A';
  }

  const DOC_SHORT_NOTES = [
    'Core KYC identity',
    'Sales & tax cross-check',
    'MSME priority status',
    '6m cashflow source',
    'Annual tax filing',
    'Premises verification',
    'Operating trade licence',
  ];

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
    const label = opts.label || (eo.is_synthetic ? 'SYNTHETIC DEMO' : 'VERIFIED REPORT');
    const gapPct = Math.round(Number(eo.gst_bank_mismatch_pct || 0));
    const checklist = (opts.checklist && opts.checklist.items) || [];
    const readyPct = (opts.checklist && opts.checklist.readiness_pct != null)
      ? opts.checklist.readiness_pct
      : (checklist.length ? Math.round((checklist.filter((i) => i.status === 'VERIFIED').length / checklist.length) * 100) : 100);
    const officerMemo = (opts.memo && opts.memo.officer_memo) || eo.decision_summary || 'Prepared from verified document data and deterministic underwriting rules.';
    const ownerMemo = (opts.memo && (opts.memo.owner_explanation || (opts.memo.owner_explanations || {}).en)) || '';
    const audit = (opts.auditTrail || []).slice(0, 5);
    const logoSvg = window.ELMoneyBagLogo ? window.ELMoneyBagLogo(24, '') : '';

    const heroSubGrad = held
      ? 'background:linear-gradient(90deg,#FF2D55,#FF6B4A);-webkit-background-clip:text;-webkit-text-fill-color:transparent;'
      : 'background:linear-gradient(90deg,#007AFF,#5E5CE6,#BF5AF2);-webkit-background-clip:text;-webkit-text-fill-color:transparent;';
    const heroHeadline = held
      ? 'Verification required.'
      : (rec ? `Eligible for ${esc(rec.recommended_amount_display)}.` : 'Assessment complete.');

    const factorRows = factors.map((f, i) => {
      const p = FACTOR_PALETTE[i % FACTOR_PALETTE.length];
      const useRed = held && f.key === 'documentation_integrity';
      const pct = Math.max(5, Math.min(100, Math.round((Number(f.score || 0) / Math.max(1, Number(f.max_score || 1))) * 100)));
      return `<div class="f-item">
        <div class="f-ico" style="background:${useRed ? '#FFEBEE' : p.tint};">${svgIcon(p.icon, 11, useRed ? '#FF375F' : p.solid)}</div>
        <div class="f-body">
          <div class="f-top">
            <span class="f-name">${esc(f.label)}</span>
            <span class="f-score">${f.score}<span class="f-max">/${f.max_score}</span></span>
          </div>
          <div class="f-track"><div class="f-fill" style="width:${pct}%;background:${useRed ? 'linear-gradient(90deg,#FF375F,#FF6482)' : p.grad};"></div></div>
          <div class="f-cite">${esc(f.source_page || 'Verified source')}</div>
        </div>
      </div>`;
    }).join('');

    const docTilesCore = checklist.map((it, idx) => {
      const badge = DOC_BADGES[idx % DOC_BADGES.length];
      const shortNote = DOC_SHORT_NOTES[idx] || 'Submitted record';
      return `<div class="doc-tile">
        <div class="doc-app-ico" style="background:${badge.bg};">${svgIcon(badge.icon, 13, '#FFFFFF')}</div>
        <div class="doc-meta">
          <div class="doc-name">${esc(it.name)}</div>
          <div class="doc-sub"><span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#48484A;font-weight:600;">${esc(fmtMasked(it.masked_id))}</span> · ${esc(shortNote)}</div>
        </div>
        <span class="doc-chip" style="${statusPillStyle(it.status)}">
          <span style="width:4.5px;height:4.5px;border-radius:50%;background:${statusDotColor(it.status)};display:inline-block;"></span>
          ${esc(it.status)}
        </span>
      </div>`;
    }).join('');
    const privacyTile = checklist.length % 2 === 1 ? `<div class="doc-tile" style="background:linear-gradient(135deg,#F3F5FF,#ECEFFF);box-shadow:inset 0 0 0 0.7px rgba(94,92,230,0.16);">
        <div class="doc-app-ico" style="background:linear-gradient(135deg,#1D1D1F,#48484A);">${svgIcon('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>', 12, '#FFFFFF')}</div>
        <div class="doc-meta">
          <div class="doc-name" style="color:#1D1D1F;">Privacy &amp; Data Masking</div>
          <div class="doc-sub" style="color:#5E5CE6;font-weight:500;">All IDs encrypted · Last 4 digits shown</div>
        </div>
        <span class="doc-chip" style="background:#FFFFFF;color:#5E5CE6;box-shadow:0 1px 3px rgba(0,0,0,0.06);">PROTECTED</span>
      </div>` : '';
    const docTiles = docTilesCore + privacyTile;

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

    const loanTileGrad = held
      ? 'linear-gradient(140deg, #2C1216 0%, #6E1C28 55%, #C7302B 100%)'
      : 'linear-gradient(140deg, #1D2671 0%, #3E45E0 52%, #0A84FF 100%)';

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
      padding: 10mm 11mm 9mm;
      margin: 0 auto;
      background: #F5F5F7;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      position: relative;
    }
    /* Subtle ambient Apple specular wash behind bento grid */
    .sheet::before {
      content: '';
      position: absolute;
      top: -60px; right: -50px;
      width: 260px; height: 220px;
      background: radial-gradient(circle, rgba(94,92,230,0.10) 0%, rgba(10,132,255,0.05) 45%, transparent 72%);
      pointer-events: none;
    }

    /* Top Minimalist Nav Bar */
    .nav-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 2px 8px;
      border-bottom: 1px solid rgba(0,0,0,0.07);
      margin-bottom: 10px;
      position: relative;
    }
    .brand { display: flex; align-items: center; gap: 8px; }
    .brand-icon {
      width: 30px; height: 30px; border-radius: 9px;
      background: linear-gradient(145deg, #FFFFFF, #F2F2F7);
      box-shadow: 0 2px 8px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.9);
      display: grid; place-items: center;
    }
    .brand-word { font-size: 13.5px; font-weight: 800; letter-spacing: -0.03em; color: #1D1D1F; }
    .brand-word span { color: #C7302B; }
    .brand-tag { font-size: 7.4px; color: #6E6E73; font-weight: 500; margin-left: 6px; padding-left: 8px; border-left: 1px solid rgba(0,0,0,0.14); }
    .nav-right { display: flex; align-items: center; gap: 9px; font-size: 7.2px; color: #6E6E73; }
    .status-pill {
      display: inline-flex; align-items: center; gap: 4.5px;
      padding: 3px 9.5px; border-radius: 999px;
      font-size: 7.1px; font-weight: 700; letter-spacing: 0.03em;
    }

    /* Apple Editorial Hero */
    .hero-head { margin-bottom: 10px; position: relative; }
    .hero-title {
      font-size: 23px; font-weight: 800; letter-spacing: -0.038em; line-height: 1.08; color: #1D1D1F; margin: 0;
    }
    .hero-subline {
      font-size: 17px; font-weight: 700; letter-spacing: -0.03em; line-height: 1.18; margin: 1px 0 4px;
    }
    .hero-meta {
      display: flex; align-items: center; gap: 7px; flex-wrap: wrap;
      font-size: 7.8px; color: #6E6E73; font-weight: 500;
    }
    .meta-sep { width: 3px; height: 3px; border-radius: 50%; background: #C7C7CC; }
    .label-tag {
      background: #FFFFFF; color: #48484A; font-size: 6.4px; font-weight: 700;
      letter-spacing: 0.05em; padding: 1.8px 6.5px; border-radius: 999px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    }

    /* Shared Bento Tile */
    .tile {
      background: #FFFFFF;
      border-radius: 17px;
      padding: 11px 14px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.04), inset 0 0 0 0.7px rgba(0,0,0,0.035);
      position: relative;
      overflow: hidden;
    }
    .eyebrow {
      font-size: 6.9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.065em; color: #86868B;
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 7px;
    }

    /* Row 1: Asymmetric Bento Hero (5 + 4 + 3) */
    .bento-top {
      display: grid;
      grid-template-columns: 1.38fr 1.05fr 0.85fr;
      gap: 9px;
      margin-bottom: 9px;
    }
    .tile-obsidian {
      background: ${held
        ? 'radial-gradient(circle at 86% 24%, rgba(255,69,58,0.34), transparent 55%), radial-gradient(circle at 12% 95%, rgba(255,159,10,0.22), transparent 52%), #161618'
        : 'radial-gradient(circle at 86% 24%, rgba(48,209,88,0.34), transparent 55%), radial-gradient(circle at 12% 95%, rgba(10,132,255,0.26), transparent 52%), #161618'};
      color: #FFFFFF;
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 13px 16px;
      box-shadow: 0 10px 24px rgba(0,0,0,0.14);
    }
    .tile-obsidian::after {
      content: ''; position: absolute; inset: 0;
      background: linear-gradient(155deg, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0) 40%);
      pointer-events: none;
    }
    .obs-lbl { font-size: 7px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: rgba(255,255,255,0.62); }
    .obs-val { font-size: 32px; font-weight: 800; letter-spacing: -0.04em; line-height: 1; margin: 4px 0 3px; }
    .obs-val span { font-size: 13px; color: rgba(255,255,255,0.52); font-weight: 600; }
    .obs-pill {
      display: inline-flex; align-items: center; gap: 4px;
      background: rgba(255,255,255,0.13); border: 1px solid rgba(255,255,255,0.18);
      border-radius: 999px; padding: 2px 8px; font-size: 6.8px; font-weight: 700; letter-spacing: 0.03em; color: #fff;
    }

    .tile-loan {
      background: ${loanTileGrad};
      color: #FFFFFF;
      display: flex; flex-direction: column; justify-content: space-between;
      padding: 13px 15px;
      box-shadow: 0 10px 22px ${held ? 'rgba(199,48,43,0.22)' : 'rgba(62,69,224,0.22)'};
    }
    .tile-loan::after {
      content: ''; position: absolute; top: -35px; right: -30px; width: 110px; height: 110px;
      border-radius: 50%; background: radial-gradient(circle, rgba(255,255,255,0.24), transparent 68%);
      pointer-events: none;
    }
    .loan-ico {
      width: 24px; height: 24px; border-radius: 7px; background: rgba(255,255,255,0.18);
      display: grid; place-items: center;
    }
    .loan-val { font-size: 20px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.08; margin: 6px 0 2px; white-space: nowrap; }
    .loan-sub { font-size: 7.4px; color: rgba(255,255,255,0.82); font-weight: 500; }
    .loan-emi {
      display: inline-block; margin-top: 6px; padding: 2.5px 8px; border-radius: 999px;
      background: rgba(255,255,255,0.16); font-size: 6.9px; font-weight: 700; color: #fff;
    }

    .stack-col { display: flex; flex-direction: column; gap: 9px; }
    .mini-tile {
      flex: 1; border-radius: 15px; padding: 9px 12px;
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .mini-mint { background: linear-gradient(135deg, #E7FCF0, #CFF7E1); color: #064E3B; }
    .mini-warm { background: ${gapPct > 25 ? 'linear-gradient(135deg, #FFECEE, #FFD6DB)' : 'linear-gradient(135deg, #FFF5E2, #FFE6BA)'}; color: ${gapPct > 25 ? '#881337' : '#78350F'}; }
    .mini-ico {
      width: 28px; height: 28px; border-radius: 9px; display: grid; place-items: center; flex-shrink: 0;
      box-shadow: 0 3px 8px rgba(0,0,0,0.08);
    }
    .mini-val { font-size: 16.5px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.05; }
    .mini-lbl { font-size: 6.9px; font-weight: 600; opacity: 0.78; margin-top: 1px; }

    /* HOLD alert strip */
    .hold-pill {
      background: linear-gradient(90deg, #FFF0F2, #FFE6EA);
      border-radius: 12px; padding: 6.5px 12px; margin-bottom: 9px;
      display: flex; align-items: center; gap: 8px;
      font-size: 7.4px; color: #9F1239; line-height: 1.32;
      box-shadow: inset 0 0 0 0.8px rgba(255,55,95,0.22);
    }

    /* Row 2: Analytics Bento */
    .bento-mid {
      display: grid; grid-template-columns: 0.92fr 1.08fr; gap: 9px; margin-bottom: 9px; align-items: stretch;
    }
    .dleg-row { display: flex; justify-content: space-between; align-items: center; padding: 3px 0; border-bottom: 1px solid #F2F2F7; font-size: 7.8px; }
    .dleg-row:last-child { border-bottom: 0; }
    .dleg-lbl { display: inline-flex; align-items: center; gap: 5.5px; color: #3A3A3C; font-weight: 500; }
    .dleg-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
    .dleg-val { color: #1D1D1F; font-weight: 700; }

    .f-item { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 6px; }
    .f-item:last-child { margin-bottom: 0; }
    .f-ico { width: 22px; height: 22px; border-radius: 7px; display: grid; place-items: center; flex-shrink: 0; margin-top: 1px; }
    .f-body { flex: 1; min-width: 0; }
    .f-top { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; margin-bottom: 2.5px; }
    .f-name { font-size: 7.9px; font-weight: 600; color: #1D1D1F; }
    .f-score { font-size: 8px; font-weight: 800; color: #1D1D1F; white-space: nowrap; }
    .f-max { color: #86868B; font-weight: 600; font-size: 7px; }
    .f-track { height: 5px; background: #F0F0F5; border-radius: 999px; overflow: hidden; }
    .f-fill { height: 100%; border-radius: 999px; }
    .f-cite { font-size: 6.2px; color: #86868B; margin-top: 1.5px; }

    /* Row 3: Apple App-Icon Document Wallet (2-column compact bento!) */
    .doc-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 7px 12px;
    }
    .doc-tile {
      display: flex; align-items: center; gap: 9px;
      padding: 6.5px 9px; border-radius: 12px; background: #F9F9FB;
      box-shadow: inset 0 0 0 0.6px rgba(0,0,0,0.035);
    }
    .doc-app-ico {
      width: 26px; height: 26px; border-radius: 7.5px;
      display: grid; place-items: center; flex-shrink: 0;
      box-shadow: 0 3px 7px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.32);
    }
    .doc-meta { flex: 1; min-width: 0; }
    .doc-name { font-size: 7.6px; font-weight: 700; color: #1D1D1F; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .doc-sub { font-size: 6.5px; color: #6E6E73; font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; }
    .doc-chip {
      display: inline-flex; align-items: center; gap: 3.5px;
      padding: 2px 6.5px; border-radius: 999px; font-size: 6.1px; font-weight: 700; flex-shrink: 0; letter-spacing: 0.02em;
    }

    /* Row 4: Memo + Financial Snapshot */
    .bento-memo {
      display: grid; grid-template-columns: 1.32fr 0.68fr; gap: 9px; margin-bottom: 9px; align-items: stretch;
    }
    .memo-text { font-size: 7.8px; line-height: 1.5; color: #2C2C2E; }
    .owner-note { margin-top: 6px; padding-top: 6px; border-top: 1px solid #F0F0F5; font-size: 7px; color: #6E6E73; line-height: 1.4; }
    .tile-pearl { background: linear-gradient(155deg, #FFFFFF 0%, #F7F7FC 100%); }
    .snap-row { display: flex; justify-content: space-between; align-items: center; padding: 4px 0; border-bottom: 1px solid rgba(0,0,0,0.055); font-size: 7.6px; }
    .snap-row:last-child { border-bottom: 0; }
    .snap-row span { color: #6E6E73; font-weight: 500; }
    .snap-row strong { color: #1D1D1F; font-weight: 700; }

    /* Row 5: Audit Strip */
    .aud-row { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; padding: 3.2px 0; border-bottom: 1px solid #F2F2F7; font-size: 7px; }
    .aud-row:last-child { border-bottom: 0; padding-bottom: 0; }
    .aud-left { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
    .aud-dot { width: 5.5px; height: 5.5px; border-radius: 50%; flex-shrink: 0; transform: translateY(-0.5px); }
    .aud-time { white-space: nowrap; color: #86868B; font-size: 6.6px; font-variant-numeric: tabular-nums; flex-shrink: 0; }

    /* Bottom-anchored Signature & Footnote */
    .footer-wrap { margin-top: auto; padding-top: 8px; }
    .sign-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; padding-top: 8px; border-top: 1px solid rgba(0,0,0,0.075); }
    .sign-lbl { font-size: 6.4px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #86868B; }
    .sign-line { border-top: 1px solid #D1D1D6; margin-top: 14px; padding-top: 3px; display: flex; justify-content: space-between; font-size: 6.9px; color: #6E6E73; }
    .footnote { margin-top: 7px; display: flex; justify-content: space-between; font-size: 6.4px; color: #86868B; }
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
      <div class="hero-subline" style="${heroSubGrad}">${heroHeadline}</div>
      <div class="hero-meta">
        <span>${esc(ownerName)}</span><span class="meta-sep"></span>
        <span>${esc(sector)}</span><span class="meta-sep"></span>
        <span>${esc(location)}</span><span class="meta-sep"></span>
        <span class="label-tag">${esc(label)}</span>
      </div>
    </div>

    ${held ? `<div class="hold-pill">${svgIcon('<path d="M12 9v4M12 17h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', 14, '#E11D48')}<span><strong>Hold for Verification (not proof of fraud):</strong> GST sales vs bank deposits differ by <strong>${gapPct}%</strong> (&gt;25% threshold). No loan offer is recommended until reconciled.</span></div>` : ''}

    <!-- Row 1: Glossy Bento Hero Grid -->
    <div class="bento-top">
      <div class="tile tile-obsidian">
        <div>
          <div class="obs-lbl">Underwriting Score</div>
          <div class="obs-val">${eo.total_score}<span>/100</span></div>
          <div class="obs-pill">
            <span style="width:5px;height:5px;border-radius:50%;background:${held ? '#FF453A' : '#30D158'};display:inline-block;"></span>
            ${esc(eo.risk_band || '—')} RISK BAND
          </div>
        </div>
        ${heroActivityRingSVG(eo.total_score, held)}
      </div>

      <div class="tile tile-loan">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="obs-lbl" style="color:rgba(255,255,255,0.74);">Safe Loan Offer</span>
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
          <div class="mini-ico" style="background:linear-gradient(135deg,#30D158,#059669);">${svgIcon('<path d="M12 3 4 6.5V12c0 4.8 3.4 8.2 8 9.5 4.6-1.3 8-4.7 8-9.5V6.5L12 3z"/><path d="m9 12 2 2 4-4"/>', 14, '#FFFFFF')}</div>
        </div>
        <div class="mini-tile mini-warm">
          <div>
            <div class="mini-val">${gapPct}%</div>
            <div class="mini-lbl">GST–Bank Gap</div>
          </div>
          <div class="mini-ico" style="background:${gapPct > 25 ? 'linear-gradient(135deg,#FF375F,#C7302B)' : 'linear-gradient(135deg,#FF9F0A,#EA580C)'};">${svgIcon('<path d="M12 3v18M5 8h14M6 8l-2 5h4l-2-5zM18 8l-2 5h4l-2-5z"/>', 14, '#FFFFFF')}</div>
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

    <!-- Row 3: Apple App-Icon Document Wallet -->
    ${docTiles ? `<div class="tile" style="margin-bottom:9px;padding:10px 13px;">
      <div class="eyebrow"><span>Document Wallet · IDs Masked (Last 4 Only)</span><span style="color:#0A7B34;">${readyPct}% Complete</span></div>
      <div class="doc-grid">${docTiles}</div>
    </div>` : ''}

    <!-- Row 4: Memo & Financial Snapshot -->
    <div class="bento-memo">
      <div class="tile">
        <div class="eyebrow"><span>Credit Officer Summary</span><span style="color:#5E5CE6;">Underwriting Note</span></div>
        <div class="memo-text">${esc(officerMemo).replace(/\n/g, '<br/>')}</div>
        ${ownerMemo ? `<div class="owner-note">${esc(ownerMemo.slice(0, 210))}${ownerMemo.length > 210 ? '…' : ''}</div>` : ''}
      </div>
      <div class="tile tile-pearl">
        <div class="eyebrow"><span>Financial Snapshot</span><span>Key Figures</span></div>
        <div class="snap-row"><span>Monthly Surplus</span><strong>${rec ? esc(fmtINR(rec.verified_monthly_surplus)) : '—'}</strong></div>
        <div class="snap-row"><span>Indicative Rate</span><strong>${rec ? `${rec.annual_interest_rate_pct}% p.a.` : '14% p.a.'}</strong></div>
        <div class="snap-row"><span>GST–Bank Gap</span><strong style="color:${held ? '#C71E2E' : '#0A7B34'};">${gapPct}%</strong></div>
        <div class="snap-row"><span>Docs Ready</span><strong>${readyPct}%</strong></div>
      </div>
    </div>

    <!-- Row 5: Audit Timeline -->
    ${auditRows ? `<div class="tile" style="padding:10px 14px;">
      <div class="eyebrow"><span>Activity &amp; Audit Trail</span><span>Immutable · IST</span></div>
      ${auditRows}
    </div>` : ''}

    <!-- Minimalist Signature & Legal Footnote -->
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
