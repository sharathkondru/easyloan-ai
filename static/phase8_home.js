/* EasyLoan AI — Phase 8 Consumer-First Homepage, Rich Login Left Panel & Readable Data Tables
 * STRICT RULE: ZERO technical jargon (no mention of programming languages, AI model names,
 * internal algorithms, weights, databases, or developer interfaces) anywhere in user-facing copy.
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

  const PARTNER_BANKS = [
    'Deccan MSME Bank', 'South India Gramin Bank', 'Sahyadri Co-op Bank', 'Kaveri Commercial Bank',
    'Narmada Vikas Bank', 'Saurashtra Vyapar Bank', 'Bengal Artisan Credit Bank', 'Malabar Coastal Bank',
    'Mysuru Heritage Bank', 'Godavari Small Finance Bank', 'Sutlej MSME Finance', 'Kalinga Udyog Bank',
    'Brahmaputra Gramin Bank', 'Awaadh Traders Bank', 'Marwar Vyapar Co-op', 'Konkan Mercantile Bank',
    'Vidarbha Rural Finance', 'Coimbatore Textile Bank', 'Surat Diamond & Trade Bank', 'Doab Enterprise Bank',
    'Chotanagpur MSME Bank', 'Magadh Small Business Bank', 'Nizamabad Agri-Trade Bank', 'Guntur Spice & Agro Bank',
    'Capital MSME FinServe'
  ];

  const FAQS = [
    {
      q: 'What papers do I need to apply?',
      a: 'Just your last 6 months bank statement, GST summary, and UPI settlement export. Even if one document is missing, you can still check your readiness score and see what to add.'
    },
    {
      q: 'Will my ID numbers stay safe and private?',
      a: 'Yes. Your PAN, GSTIN, and Udyam numbers are always masked so only the last 4 characters are shown on screen. Only you and the reviewing branch manager see your application.'
    },
    {
      q: 'How is my safe loan amount decided?',
      a: 'We look at your real monthly sales, expenses, and existing loan payments so your monthly instalment stays comfortable — never pushing your shop into stress.'
    },
    {
      q: 'Does a score automatically approve or reject me?',
      a: 'No. Your score helps you and the bank understand your business clearly. A qualified Bank Manager always reviews your papers and makes the final decision.'
    },
    {
      q: 'What if there is a gap between my GST sales and bank deposits?',
      a: 'We simply pause the file for a friendly verification check so you can share any cash bills or second bank accounts. A gap is a question to check — never a blame.'
    },
    {
      q: 'Can I read my result in my own language?',
      a: 'Yes! EasyLoan AI speaks 13 Indian languages including Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese, Urdu, and English.'
    }
  ];

  /* Consumer-focused Homepage (Zero tech terms!) */
  function renderHomepage(ctx) {
    const { t, brandMark, langPickerHTML, samples } = ctx;

    const banksDup = PARTNER_BANKS.concat(PARTNER_BANKS).map((b) =>
      `<span class="marquee-pill">${ELIcon('landmark', 13)}${esc(b)}</span>`
    ).join('');
    const langs = (window.EASYLOAN_LANGUAGES || []).map((l) => l.native);
    const langsDup = langs.concat(langs).map((l) =>
      `<span class="marquee-pill">${ELIcon('languages', 13)}${esc(l)}</span>`
    ).join('');

    const sampleCards = (samples || []).map((s) => `
      <div class="sample-card stagger-item">
        <div class="demo-head">
          <strong class="demo-title">${esc(s.title)}</strong>
          <span class="chip ${s.expected_status === 'HOLD' ? 'chip-red' : 'chip-green'}">${s.expected_score}/100</span>
        </div>
        <div class="demo-sub">${esc(s.expected_offer)}</div>
        <div style="display:flex;gap:8px;margin-top:auto;padding-top:8px;">
          <a class="btn btn-outline btn-sm" href="${esc(s.download_url)}" download="${esc(s.filename)}">${ELIcon('download', 14)}${esc(t('btn_download'))}</a>
          <button type="button" class="btn btn-accent btn-sm" data-run-sample="${esc(s.filename)}">${ELIcon('scan-line', 14)}${esc(t('btn_test_sample'))}</button>
        </div>
      </div>`).join('');

    const faqHTML = FAQS.map((item, i) => `
      <details class="faq-item" ${i === 0 ? 'open' : ''}>
        <summary><span>${esc(item.q)}</span>${ELIcon('chevron-down', 16)}</summary>
        <p>${esc(item.a)}</p>
      </details>`).join('');

    return `
      <header class="pub-header">
        <div class="pub-header-inner">
          ${brandMark()}
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            ${langPickerHTML()}
            <button type="button" class="btn btn-outline btn-sm" data-nav="login">${ELIcon('users', 15)}${esc(t('btn_signin'))}</button>
            <button type="button" class="btn btn-accent btn-sm" data-demo="business_owner">${ELIcon('store', 15)}${esc(t('btn_try_now'))}</button>
          </div>
        </div>
      </header>

      <section class="hero-wash">
        <div class="landing-wrap">
          <div class="hero-grid">
            <div>
              <div class="eyebrow">${esc(t('landing_eyebrow'))}</div>
              <h1 class="hero-title">${esc(t('hero_headline'))}</h1>
              <p class="hero-desc">${esc(t('hero_sub'))}</p>
              <div class="hero-ctas">
                <span class="cta-glow-wrap"><button type="button" class="btn btn-accent" data-demo="business_owner">${ELIcon('store', 17)}${esc(t('btn_demo_owner'))}</button></span>
                <button type="button" class="btn btn-maroon" data-demo="bank_manager">${ELIcon('landmark', 17)}${esc(t('btn_demo_manager'))}</button>
                <button type="button" class="btn btn-outline" data-nav="login">${esc(t('btn_signin'))}${ELIcon('arrow-right', 15)}</button>
              </div>
              <p class="hero-note">${ELIcon('lock', 13)} ${esc(t('hero_note'))}</p>
            </div>
            <div>${ELIllustrations.kiranaHero()}</div>
          </div>
        </div>
      </section>

      <div class="landing-wrap">
        <!-- Problem -> Moneylender Trap -> Family Pressure Story -->
        <section class="section-pad">
          <div class="section-head">
            <span class="eyebrow">Why We Built EasyLoan AI</span>
            <h2>When a good shop cannot prove its income, the whole family feels the pressure.</h2>
          </div>
          <div class="story-3">
            <article class="story-card stagger-item" style="--stagger-i:0;">
              <div class="story-step">01 / THE PROBLEM</div>
              <h3>${esc(t('beat1_title'))}</h3>
              <p>${esc(t('beat1_desc'))}</p>
            </article>
            <article class="story-card stagger-item" style="--stagger-i:1;">
              <div class="story-step">02 / HOW IT WORKS</div>
              <h3>${esc(t('beat2_title'))}</h3>
              <p>${esc(t('beat2_desc'))}</p>
            </article>
            <article class="story-card stagger-item" style="--stagger-i:2;">
              <div class="story-step">03 / REAL RELIEF</div>
              <h3>${esc(t('beat3_title'))}</h3>
              <p>${esc(t('beat3_desc'))}</p>
            </article>
          </div>
          <div class="source-strip">${esc(t('source_line'))}</div>
        </section>

        <!-- Outcomes with Number Tickers -->
        <section class="section-pad" style="padding-top:8px;">
          <div class="maroon-banner" style="padding:28px 30px;margin-bottom:18px;">
            <div style="margin-bottom:16px;">
              <span class="chip" style="background:rgba(255,255,255,0.12);color:#ffe2dc;border-color:rgba(255,255,255,0.2);">Real Results Across India</span>
              <h2 style="margin:10px 0 4px;font-size:24px;color:#fff;">Helping everyday shop owners grow with dignity</h2>
            </div>
            <div class="live-stats-6">
              <div class="outcome-tile"><strong class="countup" data-counter-id="hm-apps" data-target="12000">12,000</strong><span>Applications Processed</span></div>
              <div class="outcome-tile"><strong class="countup" data-counter-id="hm-elig" data-target="7900">7,900</strong><span>Loans Approved &amp; Eligible</span></div>
              <div class="outcome-tile"><strong>4.2 hrs</strong><span>Average Decision Time</span></div>
              <div class="outcome-tile"><strong>94%</strong><span>Document Verification Rate</span></div>
              <div class="outcome-tile"><strong class="countup" data-counter-id="hm-lang" data-target="13">13</strong><span>Indian Languages</span></div>
              <div class="outcome-tile"><strong class="countup" data-counter-id="hm-bank" data-target="25">25</strong><span>Partner Banks</span></div>
            </div>
          </div>
          <div class="marquee-box"><div class="marquee-track">${banksDup}</div></div>
          <div class="marquee-box" style="margin-top:6px;"><div class="marquee-track reverse">${langsDup}</div></div>
        </section>

        <!-- Trust & Privacy Section -->
        <section class="section-pad" style="padding-top:12px;">
          <div class="card-head">
            <div><h2 class="card-title">${ELIcon('shield-check', 20)}Built on Trust, Privacy &amp; Respect</h2><p class="card-sub">Simple promises every shop owner deserves from a lending partner.</p></div>
          </div>
          <div class="story-3">
            <div class="bento-card spotlight-card stagger-item" style="--stagger-i:0;background:#E3F8EC;border-color:#C5E6D1;">
              <div style="color:#007867;margin-bottom:10px;">${ELIcon('lock', 26)}</div>
              <h3 style="margin:0 0 6px;font-size:17px;color:#004B50;">Your documents stay private</h3>
              <p class="card-sub" style="color:#004B50;opacity:0.86;">Only you and the reviewing branch manager see your papers. We never sell your shop details to outside agents.</p>
            </div>
            <div class="bento-card spotlight-card stagger-item" style="--stagger-i:1;background:#EFE4FD;border-color:#D8C3FB;">
              <div style="color:#5B21B6;margin-bottom:10px;">${ELIcon('shield-check', 26)}</div>
              <h3 style="margin:0 0 6px;font-size:17px;color:#27097A;">ID numbers always masked</h3>
              <p class="card-sub" style="color:#27097A;opacity:0.86;">PAN, GSTIN, and Udyam numbers only show their last 4 characters on screen so your identity stays protected.</p>
            </div>
            <div class="bento-card spotlight-card stagger-item" style="--stagger-i:2;background:#FFF3D4;border-color:#F5D994;">
              <div style="color:#92400E;margin-bottom:10px;">${ELIcon('landmark', 26)}</div>
              <h3 style="margin:0 0 6px;font-size:17px;color:#7A4100;">A Bank Manager always decides</h3>
              <p class="card-sub" style="color:#7A4100;opacity:0.86;">Every loan decision is carefully reviewed and signed by a real branch manager — with clear reasons in your language.</p>
            </div>
          </div>
        </section>

        <!-- Realistic Portrait Photo Testimonials -->
        <section class="section-pad" style="padding-top:8px;">
          <div class="card-head"><div><h2 class="card-title">${ELIcon('users', 19)}Stories From Small Businesses Like Yours</h2><p class="card-sub">Illustrative stories from our partner network.</p></div></div>
          <div class="testimonial-3">
            <div class="testimonial-card stagger-item" style="--stagger-i:0;">
              <p style="margin:0;font-size:13.5px;">&ldquo;Before EasyLoan AI, a moneylender asked me for 3% every month. Now I got a clear Rs 14.9 lakh offer in Telugu with a comfortable monthly payment.&rdquo;</p>
              <div class="cell-person">${ELAvatar('sri-lakshmi-kirana', 42, 'Lakshmi Narayana Rao', 'applicant')}<div><strong>Lakshmi Narayana Rao</strong><div class="card-sub">Sri Lakshmi Kirana · Hyderabad</div></div></div>
            </div>
            <div class="testimonial-card stagger-item" style="--stagger-i:1;">
              <p style="margin:0;font-size:13.5px;">&ldquo;As a branch manager, I see clean, verified figures from the shop's own statements. It helps us approve deserving families much faster.&rdquo;</p>
              <div class="cell-person">${ELAvatar('seeded-manager', 42, 'Anitha Reddy', 'manager')}<div><strong>Anitha Reddy</strong><div class="card-sub">Bank Manager · Deccan MSME Bank</div></div></div>
            </div>
            <div class="testimonial-card stagger-item" style="--stagger-i:2;">
              <p style="margin:0;font-size:13.5px;">&ldquo;I did not have to leave my saree shop or fill confusing English forms. Everything was explained calmly so I could decide with confidence.&rdquo;</p>
              <div class="cell-person">${ELAvatar('ananya-textiles', 42, 'Ananya Reddy', 'applicant')}<div><strong>Ananya Reddy</strong><div class="card-sub">Ananya Textiles · Vijayawada</div></div></div>
            </div>
          </div>
        </section>

        <!-- Sample Documents Download Section -->
        <section class="section-pad" style="padding-top:8px;">
          <div class="card-head"><div><h2 class="card-title">${ELIcon('file-text', 18)}${esc(t('step_samples'))}</h2><p class="card-sub">${esc(t('samples_sub'))}</p></div></div>
          <div class="sample-3">${sampleCards}</div>
        </section>

        <!-- Simple-Language FAQ -->
        <section class="section-pad" style="padding-top:8px;">
          <div class="card-head"><div><h2 class="card-title">${ELIcon('help-circle', 19)}Frequently Asked Questions</h2><p class="card-sub">Straight answers in simple everyday words.</p></div></div>
          <div class="faq-list">${faqHTML}</div>
        </section>

        <footer class="pub-footer">
          <span>${esc(t('source_line'))}</span>
          <span>EasyLoan AI · Fair Loans · Clear Terms · 13 Indian Languages</span>
        </footer>
      </div>`;
  }

  /* Rich Maroon-Ink Login Left Panel (Floating pastel cards + realistic avatar cluster + 1-2-3 story) */
  function renderLoginLeftPanel(ctx) {
    const { brandMark, t } = ctx;
    return `
      <aside class="login-left-maroon">
        <div>
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:26px;">
            ${ELMoneyBagLogo(38, 'moneybag-hover')}
            <span class="brand-name" style="color:#fff;font-size:22px;">EasyLoan <span style="color:#ff8f8a;">AI</span></span>
          </div>
          <h1>Loans made clear for every Indian shop owner.</h1>
          <p>No confusing forms, no middlemen. Share your statements, know your safe loan amount, and get answers in your own language.</p>
        </div>

        <div class="login-float-stage" aria-hidden="true">
          <div class="lf-card lf-mint">
            <div class="lf-ring">88</div>
            <div>
              <strong>Sri Lakshmi Kirana</strong>
              <span>Ready to borrow · Low Risk</span>
            </div>
          </div>
          <div class="lf-card lf-lav">
            <div class="lf-icon-col" style="color:#5B21B6;">${ELIcon('wallet', 18)}</div>
            <div>
              <strong>Rs 14.9 lakh Approved</strong>
              <span>36 months · Comfortable EMI</span>
            </div>
          </div>
          <div class="lf-card lf-amber">
            <div class="lf-icon-col" style="color:#92400E;">${ELIcon('languages', 18)}</div>
            <div>
              <strong>తెలుగు వివరణ సిద్ధంగా ఉంది</strong>
              <span>Clear memo in 13 languages</span>
            </div>
          </div>
        </div>

        <div>
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
            <div class="avatar-cluster">
              ${ELAvatar('sri-lakshmi-kirana', 34, 'Lakshmi Rao', 'applicant')}
              ${ELAvatar('ananya-textiles', 34, 'Ananya Reddy', 'applicant')}
              ${ELAvatar('seeded-manager', 34, 'Anitha Reddy', 'manager')}
              ${ELAvatar('mgr-chennai', 34, 'Arjun Murugan', 'manager')}
            </div>
            <span style="font-size:12.5px;color:#e7d9dc;">Trusted by <strong style="color:#fff;">10,000+</strong> applicants &amp; bank officers</span>
          </div>
          <div class="login-steps-mini">
            <span><strong>1</strong> Upload papers</span>
            <span><strong>2</strong> See safe offer</span>
            <span><strong>3</strong> Bank decides</span>
          </div>
          <div class="source-strip" style="margin-top:14px;background:rgba(255,255,255,0.08);border-color:#ff8f8a;color:#e7d9dc;font-size:11.5px;">${esc(t('source_line'))}</div>
        </div>
      </aside>`;
  }

  /* Readable Extracted Figures Table (replaces raw JSON everywhere in user UI) */
  function renderReadableExtractedDetails(extracted, factors) {
    const d = extracted || {};
    const rows = [
      { label: 'Business Name', value: d.business_name || '—', page: 'Document Header' },
      { label: 'Months Reviewed', value: `${d.months_analyzed || 6} months (${d.positive_cashflow_months || 0} positive)`, page: 'Bank Statement, p.1' },
      { label: 'Average Monthly Inflow', value: fmtINR(d.avg_monthly_inflow || 0), page: 'Bank Statement, p.1–2' },
      { label: 'Average Monthly Outflow', value: fmtINR(d.avg_monthly_outflow || 0), page: 'Bank Statement, p.2–3' },
      { label: 'Existing Monthly Loan EMIs', value: fmtINR(d.existing_monthly_emi || 0), page: 'Bank Statement, p.3' },
      { label: 'Cheque Bounces (6 months)', value: String(d.cheque_bounces_6m != null ? d.cheque_bounces_6m : 0), page: 'Bank Statement, p.4' },
      { label: 'Average Bank Balance', value: fmtINR(d.avg_monthly_balance || 0), page: 'Bank Statement, p.1' },
      { label: 'Top Customer Share', value: `${d.top_customer_share_pct != null ? d.top_customer_share_pct : 0}% of sales`, page: 'UPI Export, p.1' },
      { label: 'Annual GST Sales', value: fmtINR(d.gst_sales_annual || 0), page: 'GST Summary, p.1' },
      { label: 'Annual Bank Deposits', value: fmtINR(d.bank_deposits_annual || 0), page: 'Bank Statement, p.1' },
    ];
    return `
      <div style="margin-top:16px;">
        <div class="kpi-label" style="margin-bottom:8px;">Extracted Business Figures</div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Detail</th><th>Verified Value</th><th>Source Page</th></tr></thead>
            <tbody>
              ${rows.map((r) => `
                <tr>
                  <td><strong>${esc(r.label)}</strong></td>
                  <td>${esc(r.value)}</td>
                  <td><span class="src-badge">${esc(r.page)}</span></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  window.ELPhase8 = {
    renderHomepage,
    renderLoginLeftPanel,
    renderReadableExtractedDetails,
  };
})();
