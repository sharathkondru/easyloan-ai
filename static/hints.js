/* EasyLoan AI — Card Hint Button & Calculation Explanation Pop-Up
 * Adds a subtle circular '?' button to every KPI & analytics card across
 * Business Applicant, Bank Manager, and Admin dashboards — zero layout change.
 */
(function () {
  const CARD_HINTS = [
    // --- Business Applicant KPIs ---
    {
      match: /credit score|readiness score/i,
      title: 'Credit Readiness Score (0–100)',
      what: 'Measures how ready your business is for a fair bank working-capital loan based strictly on your verified documents.',
      values: ['Cashflow stability (25 pts)', 'Repayment capacity (25 pts)', 'Customer concentration (20 pts)', 'Banking discipline (15 pts)', 'Documentation & GST match (15 pts)'],
      formula: 'Sum of the 5 factor scores (max 100). Bands: >=75 Low Risk (36m), 55–74 Medium Risk (24m), 40–54 High Risk (18m). GST vs bank deposit gap >25% places the file on HOLD.',
    },
    {
      match: /safe loan amount|recommended loan/i,
      title: 'Safe Loan Amount',
      what: 'The maximum comfortable loan amount your business can repay without stressing monthly cash flow.',
      values: ['Verified monthly cash surplus', 'Existing monthly EMIs', 'Score-band tenure (36 / 24 / 18 months)', 'Illustrative interest rate: 14% p.a.'],
      formula: 'Calculated using reducing-balance EMI capacity capped by verified monthly surplus. Shows "Held" whenever GST sales vs bank deposits differ by >25%.',
    },
    {
      match: /monthly surplus/i,
      title: 'Verified Monthly Surplus',
      what: 'The net cash left over every month after business outflows and existing loan repayments.',
      values: ['6-month average bank & UPI inflows', '6-month average outflows', 'Existing monthly EMIs'],
      formula: 'Monthly Surplus = Verified Monthly Inflow - Monthly Outflow - Existing EMIs.',
    },
    {
      match: /doc readiness|document checklist/i,
      title: 'Document Readiness (%)',
      what: 'Shows how complete and verified your 7-document Indian MSME KYC & financial checklist is.',
      values: ['PAN, GST Registration & Udyam', '6-month Bank Statement', 'ITR, Address Proof & Shop Licence', 'All ID numbers masked to last 4 digits'],
      formula: 'Percentage calculated as (Verified × 100% + Uploaded × 70% + In Review × 30%) ÷ 7 total documents.',
    },

    // --- Bank Manager KPIs ---
    {
      match: /pending review/i,
      title: 'Pending Review',
      what: 'Total loan applications currently waiting in the bank credit queue for an officer decision.',
      values: ['Live submitted files', 'Indexed portfolio applications in Pending Review status'],
      formula: 'Count of live Pending Review records combined with the portfolio summary.',
    },
    {
      match: /approved this month/i,
      title: 'Approved This Month',
      what: 'Number of MSME loan files approved during the current monthly cycle.',
      values: ['Current month Approved decisions', 'Live branch approvals'],
      formula: 'Count of applications approved in December 2026 across live and indexed portfolio data.',
    },
    {
      match: /held for verification|held \(gst verify\)|held files/i,
      title: 'Held for GST–Bank Verification',
      what: 'Files paused because declared GST sales and actual bank deposits differ by more than 25%. This is a verification flag, not proof of fraud.',
      values: ['Annualised GST turnover (GSTR-3B)', 'Verified bank & UPI deposits', 'GST-to-bank mismatch %'],
      formula: 'Mismatch % = |GST Sales - Bank Deposits| / max(GST Sales, Bank Deposits) × 100. Above 25% = HOLD, no loan offer issued.',
    },
    {
      match: /avg decision time/i,
      title: 'Average Decision Time (SLA)',
      what: 'Average turnaround time in hours from application submission to final Approve, Hold, or Reject decision.',
      values: ['Submitted timestamp', 'Manager decision timestamp'],
      formula: 'Mean elapsed hours across completed underwriting decisions in the active period.',
    },

    // --- Admin KPIs ---
    {
      match: /total applications/i,
      title: 'Total Applications',
      what: 'Total MSME loan applications indexed across live submissions and the 1 lakh illustrative portfolio.',
      values: ['Live submitted & sample applications', '1,00,000 indexed portfolio applications'],
      formula: 'Live application count plus the instant portfolio summary.',
    },
    {
      match: /active users/i,
      title: 'Active Users (10K)',
      what: 'Total registered platform accounts across Business Applicants, Bank Managers, and Audit/Admin staff.',
      values: ['8,500+ business applicants', '1,400+ bank managers across partner banks', '100+ audit oversight records'],
      formula: 'Owners + Bank Managers + Admin accounts combined across live and indexed records.',
    },
    {
      match: /portfolio value/i,
      title: 'Recommended Portfolio Value',
      what: 'Combined safe working-capital loan value recommended across eligible (non-held) MSME applications.',
      values: ['Recommended loan amount of every APPROVED & CONDITIONAL file', 'Excludes HELD files (no offer issued)'],
      formula: 'Sum of all eligible recommended loan amounts converted into Crores (INR / 1,00,00,000).',
    },

    // --- Charts & Analytics Cards ---
    {
      match: /score composition/i,
      title: 'Score Composition (5 Factors)',
      what: 'Visual breakdown showing how each of the 5 underwriting pillars adds up to your total score.',
      values: ['Cashflow (max 25)', 'Repayment (max 25)', 'Customers (max 20)', 'Discipline (max 15)', 'Doc Check (max 15)'],
      formula: 'Donut centre displays the exact sum of all 5 verified factor scores.',
    },
    {
      match: /monthly inflow vs outflow/i,
      title: 'Monthly Inflow vs Outflow (6 Months)',
      what: 'Compares money coming into your business against money going out across the last 6 months.',
      values: ['Bank statement credits & debits', 'UPI settlement totals'],
      formula: 'Grouped monthly bars anchored on extracted 6-month bank & UPI totals.',
    },
    {
      match: /factor scores vs sector peer/i,
      title: 'My Factor Scores vs Sector Peer Average',
      what: 'Compares your 5 factor scores directly against typical businesses in your same sector.',
      values: ['Your factor score & exact document page', 'Sector peer average benchmark'],
      formula: 'Green bar shows your verified score; amber bar shows your sector benchmark.',
    },
    {
      match: /portfolio score|average score|avg score/i,
      title: 'Portfolio Score (0–100)',
      what: 'The mean credit readiness score across live submitted files and indexed MSME applications in the portfolio.',
      values: ['Total verified credit score across all applications', 'Total live + indexed application count'],
      formula: 'Portfolio Score = Sum of all application scores ÷ Total number of applications.',
    },
    {
      match: /business vs peer radar|portfolio risk factors|portfolio risk profile|risk factor profile/i,
      title: '5-Axis Risk Profile Radar',
      what: 'Displays balance across all 5 risk pillars — wider, balanced shapes indicate stronger credit health.',
      values: ['Cashflow, Repayment, Customers, Discipline, Doc Check normalised to 0–100%'],
      formula: 'Each axis equals (factor score / max possible factor score) × 100.',
    },
    {
      match: /monthly payment & comfort/i,
      title: 'EMI Affordability & What-If Simulator',
      what: 'Lets you slide loan amount and tenure to preview your estimated monthly EMI against your surplus.',
      values: ['Selected loan amount', 'Tenure (18 / 24 / 36 months)', 'Illustrative 14% p.a. reducing-balance rate'],
      formula: 'EMI = P × r × (1+r)^n / ((1+r)^n - 1), where r = 0.14 / 12.',
    },
    {
      match: /applications by status|queue by status/i,
      title: 'Applications by Status',
      what: 'Shows the distribution of underwriting decisions across Approved, Conditional, Pending, and Held files.',
      values: ['Approved', 'Conditional', 'Pending Review', 'Held (Verify >25% GST–bank gap)'],
      formula: 'Each slice shows exact count and percentage of the 4 active decision buckets shown in the centre.',
    },
    {
      match: /monthly underwriting volume|received vs approved/i,
      title: 'Monthly Underwriting Volume',
      what: 'Tracks how many loan applications arrived and how many were approved, conditional, or held each month.',
      values: ['6 Months or YTD (12 months) toggle', 'Live current-month records + indexed monthly totals'],
      formula: 'Grouped monthly counts aggregated per status bucket.',
    },
    {
      match: /regional msme volume/i,
      title: 'Regional MSME Volume & Approval Rates',
      what: 'Ranks the top Indian states by total loan applications and displays each state’s approval rate.',
      values: ['Total applications per state', 'Approved + Conditional share (%)'],
      formula: 'Approval Rate % = (Approved + Conditional) / Total State Applications × 100.',
    },
    {
      match: /approval rate by business type/i,
      title: 'Approval Rate by Business Type',
      what: 'Compares lending approval performance across MSME sectors such as Kirana, Textiles, Retail, and Agro.',
      values: ['Total applications per sector', 'Approved + Conditional count'],
      formula: 'Approval Rate % = (Approved + Conditional) / Sector Applications × 100.',
    },
    {
      match: /activity feed|recent applications feed/i,
      title: 'Recent Activity Feed',
      what: 'Quick preview of the most recent extracted documents, citations, or submitted MSME applications.',
      values: ['Business name & owner', 'Verified score & city/language', 'Source-page citations'],
      formula: 'Sorted with newest submissions and pinned demo personas first.',
    },
    {
      match: /timeline|application journey/i,
      title: 'Journey & Audit Timeline',
      what: 'Chronological history of application progress, manager approvals/holds/rejections, and oversight views.',
      values: ['Action status', 'Reason & actor ID', 'Exact IST/UTC timestamp'],
      formula: 'Immutable audit entries deduplicated by minute & idempotency key.',
    },
    {
      match: /credit summary|credit memo|owner explanation/i,
      title: 'Credit Summary & Explanation',
      what: 'Plain-language applicant explanation and formal loan officer note prepared strictly from verified score factors.',
      values: ['Verified 0–100 score & risk band', 'Safe loan amount, tenure & EMI', 'GST–bank verification hold note (if any)'],
      formula: 'Translated cleanly into the selected Indian language (13 scripts including Urdu RTL) using verified figures only.',
    },
  ];

  function findHint(label) {
    const txt = String(label || '').trim();
    if (!txt) return null;
    return CARD_HINTS.find((h) => h.match.test(txt)) || null;
  }

  function closeHintModal() {
    const m = document.getElementById('cardHintModal');
    if (m) m.classList.remove('open');
  }

  function openHintModal(hint) {
    if (!hint) return;
    let m = document.getElementById('cardHintModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'cardHintModal';
      m.className = 'hint-modal-backdrop';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.innerHTML = `
        <div class="hint-modal-card">
          <div class="hint-modal-head">
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="hint-modal-badge">?</span>
              <h3 id="hintModalTitle"></h3>
            </div>
            <button type="button" class="hint-modal-close" id="hintModalClose" aria-label="Close hint">&times;</button>
          </div>
          <p class="hint-modal-what" id="hintModalWhat"></p>
          <div class="hint-modal-sec">
            <span class="hint-modal-lbl">Values Evaluated</span>
            <ul id="hintModalValues"></ul>
          </div>
          <div class="hint-modal-formula">
            <span class="hint-modal-lbl">How It Is Calculated</span>
            <p id="hintModalFormula"></p>
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:16px;">
            <button type="button" class="btn btn-accent btn-sm" id="hintModalOk">Got it</button>
          </div>
        </div>`;
      document.body.appendChild(m);
      m.addEventListener('click', (e) => { if (e.target === m) closeHintModal(); });
      m.querySelector('#hintModalClose').onclick = closeHintModal;
      m.querySelector('#hintModalOk').onclick = closeHintModal;
    }
    m.querySelector('#hintModalTitle').textContent = hint.title;
    m.querySelector('#hintModalWhat').textContent = hint.what;
    m.querySelector('#hintModalValues').innerHTML = (hint.values || [])
      .map((v) => `<li>${v}</li>`)
      .join('');
    m.querySelector('#hintModalFormula').textContent = hint.formula;
    requestAnimationFrame(() => m.classList.add('open'));
  }

  function makeHintBtn(hint) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'card-hint-btn';
    btn.title = `About ${hint.title}`;
    btn.setAttribute('aria-label', `Details about ${hint.title}`);
    btn.textContent = '?';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openHintModal(hint);
    });
    return btn;
  }

  function attachHints() {
    // 1. Pastel KPI cards (place tiny '?' right next to trend pill in top row)
    document.querySelectorAll('.pastel-kpi').forEach((card) => {
      if (card.dataset.hintBound) return;
      const lblEl = card.querySelector('.pastel-lbl');
      const hint = card.dataset.hintKey ? findHint(card.dataset.hintKey) : (lblEl ? findHint(lblEl.textContent) : null);
      if (!hint) return;
      card.dataset.hintBound = '1';
      const top = card.querySelector('.pastel-top');
      if (top) {
        let right = top.querySelector('.pastel-top-right');
        const trend = top.querySelector('.pastel-trend');
        if (!right) {
          right = document.createElement('div');
          right.className = 'pastel-top-right';
          if (trend) {
            top.insertBefore(right, trend);
            right.appendChild(trend);
          } else {
            top.appendChild(right);
          }
        }
        right.appendChild(makeHintBtn(hint));
      }
    });

    // 2. Analytics / Chart / Feed cards (place tiny '?' right beside .card-title)
    document.querySelectorAll('.dash-content .card').forEach((card) => {
      if (card.dataset.hintBound) return;
      const titleEl = card.querySelector('.card-title');
      const hint = card.dataset.hintKey ? findHint(card.dataset.hintKey) : (titleEl ? findHint(titleEl.textContent) : null);
      if (!hint) return;
      card.dataset.hintBound = '1';
      titleEl.appendChild(makeHintBtn(hint));
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeHintModal();
  });

  window.ELHints = { attachHints, openHintModal, closeHintModal, CARD_HINTS };
})();
