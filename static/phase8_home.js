/* EasyLoan AI — Phase 8/11.22 Consumer-First Homepage (Apple Bento + ElevenLabs Interactive Sandbox)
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

  const PLAYGROUND_SHOPS = [
    {
      id: 'sri-lakshmi-kirana',
      short: 'Sri Lakshmi Kirana',
      name: 'Sri Lakshmi Kirana',
      meta: 'Lakshmi Narayana Rao · Hyderabad · Grocery & FMCG',
      score: 88,
      band: 'Low Risk',
      held: false,
      offer: 'Rs 14.9 lakh',
      tenure: '36 months · 14% p.a.',
      emi: 'Rs 50,925/mo',
      gap: '6.6%',
      docs: '100% ready',
      notes: {
        en: 'Good news! Your shop has steady monthly sales, clean banking habits, and comfortable room for repayment. You may qualify for up to Rs 14.9 lakh over 36 months with an estimated payment of Rs 50,925 per month.',
        te: 'శుభవార్త! మీ దుకాణానికి స్థిరమైన నెలవారీ అమ్మకాలు మరియు మంచి బ్యాంకింగ్ రికార్డు ఉన్నాయి. మీరు 36 నెలలకు రూ. 14.9 లక్షల వరకు అర్హత పొందవచ్చు (నెలవారీ వాయిదా సుమారు రూ. 50,925).',
        hi: 'अच्छी खबर! आपकी दुकान की मासिक बिक्री स्थिर है और बैंकिंग रिकॉर्ड बहुत अच्छा है। आप 36 महीनों के लिए ₹14.9 लाख तक के सुरक्षित ऋण के योग्य हो सकते हैं (अनुमानित किस्त ₹50,925/माह)।',
        ta: 'நல்ல செய்தி! உங்கள் கடைக்கு நிலையான மாதாந்திர விற்பனையும் சிறந்த வங்கிப் பதிவும் உள்ளன. 36 மாதங்களுக்கு ரூ. 14.9 லட்சம் வரை (மாதம் சுமார் ரூ. 50,925) தகுதி பெறலாம்.',
        ur: 'خوشخبری! آپ کی دکان کی ماہانہ فروخت مستحکم ہے اور بینکنگ ریکارڈ بہترین ہے۔ آپ 36 ماہ کے لیے 14.9 لاکھ روپے تک کے محفوظ قرض کے اہل ہو سکتے ہیں (ماہانہ قسط تقریباً 50,925 روپے)۔',
      },
    },
    {
      id: 'ananya-textiles',
      short: 'Ananya Textiles',
      name: 'Ananya Textiles',
      meta: 'Ananya Reddy · Vijayawada · Sarees & Apparel',
      score: 68,
      band: 'Medium Risk',
      held: false,
      offer: 'Rs 5.4 lakh',
      tenure: '24 months · 14% p.a.',
      emi: 'Rs 25,927/mo',
      gap: '6.7%',
      docs: '77% ready',
      notes: {
        en: 'Your textile shop shows healthy demand with a small dip during off-season months. A manageable offer of Rs 5.4 lakh over 24 months keeps your monthly instalment light while you build toward a higher limit.',
        te: 'మీ వస్త్ర దుకాణానికి మంచి గిరాకీ ఉంది. ఆఫ్-సీజన్ నెలలను దృష్టిలో ఉంచుకుని, 24 నెలలకు రూ. 5.4 లక్షల సురక్షిత ఆఫర్ మీ నెలవారీ వాయిదాను తేలికగా ఉంచుతుంది.',
        hi: 'आपकी कपड़ों की दुकान की मांग अच्छी है। 24 महीनों के लिए ₹5.4 लाख की सुरक्षित राशि आपकी मासिक किस्त को आसान और आरामदायक रखती है।',
        ta: 'உங்கள் துணிக்கடைக்கு நல்ல வரவேற்பு உள்ளது. 24 மாதங்களுக்கு ரூ. 5.4 லட்சம் பாதுகாப்பான சலுகை உங்கள் மாதாந்திர தவணையை எளிதாக வைத்திருக்கும்.',
        ur: 'آپ کی کپڑوں کی دکان کی طلب اچھی ہے۔ 24 ماہ کے لیے 5.4 لاکھ روپے کی محفوظ پیشکش آپ کی ماہانہ قسط کو آسان رکھتی ہے۔',
      },
    },
    {
      id: 'quickdeals-wholesale',
      short: 'QuickDeals (HOLD)',
      name: 'QuickDeals Wholesale',
      meta: 'Srinivas Prasad · Visakhapatnam · FMCG Distribution',
      score: 62,
      band: 'Hold for Check',
      held: true,
      offer: 'HOLD',
      tenure: 'No offer while held',
      emi: 'Friendly check first',
      gap: '43.6%',
      docs: 'Needs review',
      notes: {
        en: 'We paused your offer only to double-check a 44% gap between GST sales (Rs 55 lakh) and bank deposits (Rs 31 lakh). This is not blame — just share your cash bills or second bank account so the manager can review.',
        te: 'GST అమ్మకాలు (రూ. 55 లక్షలు) మరియు బ్యాంక్ డిపాజిట్ల (రూ. 31 లక్షలు) మధ్య 44% తేడాను తనిఖీ చేయడానికి మాత్రమే ఆఫర్ తాత్కాలికంగా ఆపాము. ఇది తప్పు కాదు — మీ క్యాష్ బిల్లులు లేదా మరో బ్యాంక్ ఖాతా వివరాలు పంచండి.',
        hi: 'GST बिक्री (₹55 लाख) और बैंक जमा (₹31 लाख) के बीच 44% अंतर की जांच के लिए ही आपका प्रस्ताव रोका गया है। यह कोई आरोप नहीं है — कृपया अपने नकद बिल या दूसरा बैंक खाता साझा करें।',
        ta: 'GST விற்பனை (ரூ. 55 லட்சம்) மற்றும் வங்கி வைப்பு (ரூ. 31 லட்சம்) இடையே 44% இடைவெளியை சரிபார்க்க மட்டுமே சலுகை நிறுத்தி வைக்கப்பட்டுள்ளது. இது தவறு அல்ல — உங்கள் ரொக்க ரசீதுகளைப் பகிரவும்.',
        ur: 'GST فروخت (55 لاکھ) اور بینک ڈپازٹ (31 لاکھ) کے درمیان 44 فیصد فرق کی تصدیق کے لیے پیشکش عارضی طور پر روکی گئی ہے۔ یہ الزام نہیں — براہ کرم اپنے کیش بل یا دوسرا بینک اکاؤنٹ شیئر کریں۔',
      },
    },
  ];

  const PLAYGROUND_LANGS = [
    { code: 'en', label: 'English' },
    { code: 'te', label: 'తెలుగు' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'ta', label: 'தமிழ்' },
    { code: 'ur', label: 'اردو' },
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

  function playgroundRingSVG(score, held) {
    const r = 40;
    const c = 2 * Math.PI * r;
    const off = c * (1 - Math.max(0, Math.min(100, score)) / 100);
    const stroke = held ? '#FF453A' : '#30D158';
    const track = held ? 'rgba(255,69,58,0.22)' : 'rgba(48,209,88,0.22)';
    return `<svg width="104" height="104" viewBox="0 0 100 100" aria-label="Score ${score} out of 100">
      <circle cx="50" cy="50" r="${r}" fill="none" stroke="${track}" stroke-width="10"/>
      <circle id="pgRingArc" cx="50" cy="50" r="${r}" fill="none" stroke="${stroke}" stroke-width="10" stroke-linecap="round"
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 50 50)"
        style="transition:stroke-dashoffset 420ms cubic-bezier(.22,1,.36,1),stroke 260ms ease;"/>
      <text id="pgRingNum" x="50" y="50" text-anchor="middle" font-size="24" font-weight="800" fill="#FFFFFF">${score}</text>
      <text x="50" y="64" text-anchor="middle" font-size="8.5" font-weight="700" fill="rgba(255,255,255,0.62)" letter-spacing="0.06em">OF 100</text>
    </svg>`;
  }

  /* Bind ElevenLabs-style interactive playground on homepage */
  function bindHomepagePlayground() {
    const root = document.getElementById('homePlayground');
    if (!root) return;
    let activeShop = PLAYGROUND_SHOPS[0];
    let activeLang = 'en';

    const syncView = () => {
      const s = activeShop;
      const arc = document.getElementById('pgRingArc');
      const num = document.getElementById('pgRingNum');
      if (arc) {
        const c = 2 * Math.PI * 40;
        arc.setAttribute('stroke-dashoffset', (c * (1 - s.score / 100)).toFixed(1));
        arc.setAttribute('stroke', s.held ? '#FF453A' : '#30D158');
        arc.previousElementSibling.setAttribute('stroke', s.held ? 'rgba(255,69,58,0.22)' : 'rgba(48,209,88,0.22)');
      }
      if (num) num.textContent = String(s.score);
      if (arc && arc.parentElement) arc.parentElement.setAttribute('aria-label', `Score ${s.score} out of 100`);
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('pgShopName', s.name);
      set('pgShopMeta', s.meta);
      set('pgOffer', s.offer);
      set('pgTenure', s.tenure);
      set('pgEmi', s.emi);
      set('pgGap', s.gap);
      set('pgDocs', s.docs);
      const band = document.getElementById('pgBand');
      if (band) {
        band.textContent = s.band;
        band.className = `chip ${s.held ? 'chip-red' : 'chip-green'}`;
      }
      const gapEl = document.getElementById('pgGap');
      if (gapEl) gapEl.style.color = s.held ? '#FF6B6B' : '#30D158';
      const note = document.getElementById('pgNoteText');
      if (note) {
        note.classList.add('is-swapping');
        setTimeout(() => {
          note.dir = activeLang === 'ur' ? 'rtl' : 'ltr';
          note.textContent = s.notes[activeLang] || s.notes.en;
          note.classList.remove('is-swapping');
        }, 120);
      }
      const cta = document.getElementById('pgOpenDemoBtn');
      if (cta) cta.dataset.pgOpenId = s.id;
    };

    root.querySelectorAll('[data-pg-shop]').forEach((b) => {
      b.onclick = () => {
        const next = PLAYGROUND_SHOPS.find((x) => x.id === b.dataset.pgShop);
        if (!next || next.id === activeShop.id) return;
        activeShop = next;
        const grp = b.closest('.segmented');
        if (grp) grp.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
        syncView();
        if (window.ELSyncSegs) window.ELSyncSegs();
      };
    });
    root.querySelectorAll('[data-pg-lang]').forEach((b) => {
      b.onclick = () => {
        const code = b.dataset.pgLang;
        if (code === activeLang) return;
        activeLang = code;
        if (window.ELTrackEvent) window.ELTrackEvent('memo_language_switch', { language: code });
        const grp = b.closest('.segmented');
        if (grp) grp.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
        syncView();
        if (window.ELSyncSegs) window.ELSyncSegs();
      };
    });
  }

  /* Consumer-focused Homepage (Zero tech terms!) */
  function renderHomepage(ctx) {
    const { t, brandMark, langPickerHTML, samples, publicStats } = ctx;
    const totalAppsNum = Number((publicStats && publicStats.total_applications) || 100000);
    const eligAppsNum = Number((publicStats && publicStats.eligible_and_approved) || 66869);
    const totalAppsTxt = `${totalAppsNum.toLocaleString('en-IN')}${publicStats ? '' : '+'}`;
    const eligAppsTxt = `${eligAppsNum.toLocaleString('en-IN')}${publicStats ? '' : '+'}`;
    const banksNum = Number((publicStats && publicStats.partner_banks_count) || 25);
    const langsNum = Number((publicStats && publicStats.languages_count) || 13);

    const banksDup = PARTNER_BANKS.concat(PARTNER_BANKS).map((b) =>
      `<span class="marquee-pill">${ELIcon('landmark', 13)}${esc(b)}</span>`
    ).join('');
    const langs = (window.EASYLOAN_LANGUAGES || []).map((l) => l.native);
    const langsDup = langs.concat(langs).map((l) =>
      `<span class="marquee-pill">${ELIcon('languages', 13)}${esc(l)}</span>`
    ).join('');

    const sampleCards = (samples || []).map((s) => `
      <div class="sample-card spotlight-card stagger-item">
        <div class="demo-head">
          <strong class="demo-title">${esc(s.title)}</strong>
          <span class="chip ${s.expected_status === 'HOLD' || Number(s.expected_score) < 40 ? 'chip-red' : (Number(s.expected_score) >= 75 ? 'chip-green' : 'chip-amber')}">${s.expected_score}/100</span>
        </div>
        <div class="demo-sub">${esc(s.expected_offer)}</div>
        <div style="display:flex;gap:8px;margin-top:auto;padding-top:8px;">
          <a class="btn btn-outline btn-sm" href="${esc(s.download_url)}" download="${esc(s.filename)}" data-sample-download="${esc(s.filename)}">${ELIcon('download', 14)}${esc(t('btn_download'))}</a>
          <button type="button" class="btn btn-accent btn-sm" data-run-sample="${esc(s.filename)}">${ELIcon('scan-line', 14)}${esc(t('btn_test_sample'))}</button>
        </div>
      </div>`).join('');

    const FAQS = [
      { q: t('home_faq_q1'), a: t('home_faq_a1') },
      { q: t('home_faq_q2'), a: t('home_faq_a2') },
      { q: t('home_faq_q3'), a: t('home_faq_a3') },
      { q: t('home_faq_q4'), a: t('home_faq_a4') },
      { q: t('home_faq_q5'), a: t('home_faq_a5') },
      { q: t('home_faq_q6'), a: t('home_faq_a6') },
    ];
    const faqHTML = FAQS.map((item, i) => `
      <details class="faq-item" ${i === 0 ? 'open' : ''}>
        <summary><span>${esc(item.q)}</span>${ELIcon('chevron-down', 16)}</summary>
        <p>${esc(item.a)}</p>
      </details>`).join('');

    const s0 = PLAYGROUND_SHOPS[0];
    const scriptPills = ['తెలుగు', 'हिन्दी', 'தமிழ்', 'ಕನ್ನಡ', 'বাংলা', 'मराठी', 'ગુજરાતી', 'ਪੰਜਾਬੀ', 'اردو', 'മലയാളം']
      .map((w) => `<span class="bento-script-pill">${w}</span>`).join('');

    return `
      <header class="pub-header">
        <div class="pub-header-inner">
          ${brandMark()}
          <nav class="pub-nav-links" aria-label="Page sections">
            <a href="#how-it-works" data-anchor="how-it-works">${esc(t('nav_how_it_works'))}</a>
            <a href="#homePlayground" data-anchor="homePlayground">${esc(t('nav_live_preview'))}</a>
            <a href="#samples" data-anchor="samples">${esc(t('nav_samples'))}</a>
            <a href="#faq" data-anchor="faq">${esc(t('nav_faq'))}</a>
          </nav>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            ${langPickerHTML()}
            <button type="button" class="btn btn-outline btn-sm" data-nav="login">${ELIcon('users', 15)}${esc(t('btn_signin'))}</button>
            <button type="button" class="btn btn-accent btn-sm" data-ga-cta="check_eligibility" data-nav="login">${ELIcon('store', 15)}${esc(t('btn_try_now'))}</button>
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
                <span class="cta-glow-wrap"><button type="button" class="btn btn-accent" data-demo="business_owner">${ELIcon('store', 17)}${esc(t('btn_try_demo_applicant'))}</button></span>
                <button type="button" class="btn btn-maroon" data-demo="bank_manager">${ELIcon('landmark', 17)}${esc(t('btn_try_demo_manager'))}</button>
                <button type="button" class="btn btn-outline" data-nav="login">${ELIcon('users', 15)}${esc(t('btn_signin'))}${ELIcon('arrow-right', 15)}</button>
              </div>
              <p class="hero-note">${ELIcon('lock', 13)} ${esc(t('hero_note'))}</p>
            </div>
            <div>${ELIllustrations.kiranaHero()}</div>
          </div>
        </div>
      </section>

      <div class="landing-wrap">
        <!-- Problem -> Moneylender Trap -> Family Pressure Story -->
        <section class="section-pad" id="how-it-works">
          <div class="section-head">
            <span class="eyebrow">${esc(t('story_eyebrow'))}</span>
            <h2>${esc(t('story_heading'))}</h2>
          </div>
          <div class="story-3">
            <article class="story-card spotlight-card stagger-item" style="--stagger-i:0;">
              <div class="story-step">${esc(t('story_step_1'))}</div>
              <h3>${esc(t('beat1_title'))}</h3>
              <p>${esc(t('beat1_desc'))}</p>
            </article>
            <article class="story-card spotlight-card stagger-item" style="--stagger-i:1;">
              <div class="story-step">${esc(t('story_step_2'))}</div>
              <h3>${esc(t('beat2_title'))}</h3>
              <p>${esc(t('beat2_desc'))}</p>
            </article>
            <article class="story-card spotlight-card stagger-item" style="--stagger-i:2;">
              <div class="story-step">${esc(t('story_step_3'))}</div>
              <h3>${esc(t('beat3_title'))}</h3>
              <p>${esc(t('beat3_desc'))}</p>
            </article>
          </div>
          <div class="source-strip">${esc(t('source_line'))}</div>
        </section>

        <!-- ElevenLabs-Style Interactive Live Preview Playground (Zero Sign-Up!) -->
        <section class="section-pad" style="padding-top:8px;" id="homePlayground">
          <div class="pg-shell">
            <div class="pg-head">
              <div>
                <span class="eyebrow" style="margin-bottom:4px;">${esc(t('pg_eyebrow'))}</span>
                <h2 style="margin:0;font-size:26px;letter-spacing:-0.025em;">${esc(t('pg_title'))}</h2>
                <p class="card-sub" style="margin:4px 0 0;">${esc(t('pg_sub'))}</p>
              </div>
              <div class="segmented" style="max-width:100%;overflow-x:auto;">
                ${PLAYGROUND_SHOPS.map((s, i) => `<button type="button" class="${i === 0 ? 'active' : ''}" data-pg-shop="${s.id}">${esc(s.short)}</button>`).join('')}
              </div>
            </div>

            <div class="pg-grid">
              <div class="pg-obsidian">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
                  <div>
                    <div id="pgShopName" style="font-size:20px;font-weight:800;color:#fff;letter-spacing:-0.02em;">${esc(s0.name)}</div>
                    <div id="pgShopMeta" style="font-size:12.5px;color:rgba(255,255,255,0.68);margin-top:3px;">${esc(s0.meta)}</div>
                  </div>
                  <span id="pgBand" class="chip chip-green">${esc(s0.band)}</span>
                </div>
                <div class="pg-score-row">
                  ${playgroundRingSVG(s0.score, s0.held)}
                  <div style="flex:1;min-width:0;">
                    <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:rgba(255,255,255,0.58);font-weight:700;">${esc(t('pg_offer_lbl'))}</div>
                    <div id="pgOffer" style="font-size:30px;font-weight:800;color:#fff;letter-spacing:-0.03em;line-height:1.1;margin:3px 0;">${esc(s0.offer)}</div>
                    <div id="pgTenure" style="font-size:12.5px;color:rgba(255,255,255,0.72);">${esc(s0.tenure)}</div>
                  </div>
                </div>
                <div class="pg-mini-stats">
                  <div><span>${esc(t('pg_emi_lbl'))}</span><strong id="pgEmi">${esc(s0.emi)}</strong></div>
                  <div><span>${esc(t('pg_gap_lbl'))}</span><strong id="pgGap" style="color:#30D158;">${esc(s0.gap)}</strong></div>
                  <div><span>${esc(t('pg_docs_lbl'))}</span><strong id="pgDocs">${esc(s0.docs)}</strong></div>
                </div>
              </div>

              <div class="pg-note-card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
                  <strong style="font-size:14px;display:inline-flex;align-items:center;gap:6px;">${ELIcon('languages', 16)}${esc(t('pg_note_title'))}</strong>
                  <div class="segmented" style="max-width:100%;overflow-x:auto;">
                    ${PLAYGROUND_LANGS.map((l, i) => `<button type="button" class="${i === 0 ? 'active' : ''}" data-pg-lang="${l.code}">${esc(l.label)}</button>`).join('')}
                  </div>
                </div>
                <div id="pgNoteText" class="memo-box pg-note-box">${esc(s0.notes.en)}</div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:auto;padding-top:14px;flex-wrap:wrap;">
                  <span class="card-sub">${esc(t('pg_disclaimer'))}</span>
                  <button type="button" class="btn btn-accent btn-sm" id="pgOpenDemoBtn" data-nav="login">${ELIcon('arrow-right', 14)}${esc(t('btn_signin_apply'))}</button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Outcomes with Number Tickers (Reconciled Live Totals) -->
        <section class="section-pad" style="padding-top:10px;">
          <div class="maroon-banner" style="padding:28px 30px;margin-bottom:18px;">
            <div style="margin-bottom:16px;">
              <span class="chip" style="background:rgba(255,255,255,0.12);color:#ffe2dc;border-color:rgba(255,255,255,0.2);">${esc(t('outcomes_badge'))}</span>
              <h2 style="margin:10px 0 4px;font-size:24px;color:#fff;">${esc(t('outcomes_title'))}</h2>
            </div>
            <div class="live-stats-6">
              <div class="outcome-tile spotlight-card"><strong class="countup" data-counter-id="hm-apps" data-target="${totalAppsNum}">${esc(totalAppsTxt)}</strong><span>${esc(t('stat_indexed'))}</span></div>
              <div class="outcome-tile spotlight-card"><strong class="countup" data-counter-id="hm-elig" data-target="${eligAppsNum}">${esc(eligAppsTxt)}</strong><span>${esc(t('stat_approved_offers'))}</span></div>
              <div class="outcome-tile spotlight-card"><strong>4.2 hrs</strong><span>${esc(t('stat_avg_time'))}</span></div>
              <div class="outcome-tile spotlight-card"><strong>94%</strong><span>${esc(t('stat_doc_verify'))}</span></div>
              <div class="outcome-tile spotlight-card"><strong class="countup" data-counter-id="hm-lang" data-target="${langsNum}">${langsNum}</strong><span>${esc(t('stat_langs'))}</span></div>
              <div class="outcome-tile spotlight-card"><strong class="countup" data-counter-id="hm-bank" data-target="${banksNum}">${banksNum}</strong><span>${esc(t('stat_partner_banks'))}</span></div>
            </div>
          </div>
          <div class="marquee-box"><div class="marquee-track">${banksDup}</div></div>
          <div class="marquee-box" style="margin-top:6px;"><div class="marquee-track reverse">${langsDup}</div></div>
        </section>

        <!-- Apple Small Business Asymmetric Bento Showcase -->
        <section class="section-pad" style="padding-top:12px;">
          <div class="card-head">
            <div><h2 class="card-title">${ELIcon('shield-check', 20)}${esc(t('trust_title'))}</h2><p class="card-sub">${esc(t('trust_sub'))}</p></div>
          </div>
          <div class="apple-bento">
            <div class="ab-card ab-dark ab-wide spotlight-card">
              <div>
                <span class="chip" style="background:rgba(255,255,255,0.12);color:#e7d9dc;border-color:rgba(255,255,255,0.18);">${esc(t('bento_lang_badge'))}</span>
                <h3>${esc(t('bento_lang_title'))}</h3>
                <p>${esc(t('bento_lang_desc'))}</p>
              </div>
              <div class="bento-script-grid">${scriptPills}</div>
            </div>

            <div class="ab-card ab-mint ab-narrow spotlight-card">
              <div>
                <div style="color:#007867;margin-bottom:8px;">${ELIcon('lock', 24)}</div>
                <h3>${esc(t('bento_mask_title'))}</h3>
                <p>${esc(t('bento_mask_desc'))}</p>
              </div>
              <div class="ab-mini-mask">
                <div><span>PAN Card</span><strong>•••• 829K</strong></div>
                <div><span>GSTIN</span><strong>•••• K1Z4</strong></div>
                <div><span>Udyam</span><strong>•••• 8192</strong></div>
              </div>
            </div>

            <div class="ab-card ab-white ab-narrow spotlight-card">
              <div>
                <div style="color:#C7302B;margin-bottom:8px;">${ELIcon('gauge', 24)}</div>
                <h3>${esc(t('bento_emi_title'))}</h3>
                <p>${esc(t('bento_emi_desc'))}</p>
              </div>
              <div class="ab-mini-gauge">
                <svg width="160" height="84" viewBox="0 0 160 84" aria-hidden="true">
                  <path d="M 18 74 A 62 62 0 0 1 142 74" fill="none" stroke="#ECE9E2" stroke-width="12" stroke-linecap="round"/>
                  <path d="M 18 74 A 62 62 0 0 1 92 14" fill="none" stroke="#00A76F" stroke-width="12" stroke-linecap="round"/>
                  <text x="80" y="64" text-anchor="middle" font-size="20" font-weight="800" fill="#141414">42%</text>
                  <text x="80" y="79" text-anchor="middle" font-size="9.5" font-weight="600" fill="#5C5954">${esc(t('bento_emi_zone'))}</text>
                </svg>
              </div>
            </div>

            <div class="ab-card ab-amber ab-wide spotlight-card">
              <div>
                <div style="color:#92400E;margin-bottom:8px;">${ELIcon('landmark', 24)}</div>
                <h3>${esc(t('bento_mgr_title'))}</h3>
                <p>${esc(t('bento_mgr_desc'))}</p>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:8px;">
                <div class="avatar-cluster">
                  ${ELAvatar('seeded-manager', 38, 'Anitha Reddy', 'manager')}
                  ${ELAvatar('mgr-chennai', 38, 'Arjun Murugan', 'manager')}
                  ${ELAvatar('sri-lakshmi-kirana', 38, 'Lakshmi Rao', 'applicant')}
                </div>
                <span class="chip chip-green" style="background:#FFFFFF;font-size:12px;padding:6px 12px;">${ELIcon('check-circle', 14)}${esc(t('bento_mgr_badge'))}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Realistic Portrait Photo Testimonials -->
        <section class="section-pad" style="padding-top:8px;">
          <div class="card-head"><div><h2 class="card-title">${ELIcon('users', 19)}${esc(t('stories_title'))}</h2><p class="card-sub">${esc(t('stories_sub'))}</p></div></div>
          <div class="testimonial-3">
            <div class="testimonial-card spotlight-card stagger-item" style="--stagger-i:0;">
              <p style="margin:0;font-size:13.5px;">&ldquo;Before EasyLoan AI, a moneylender asked me for 3% every month. Now I got a clear Rs 14.9 lakh offer in Telugu with a comfortable monthly payment.&rdquo;</p>
              <div class="cell-person">${ELAvatar('sri-lakshmi-kirana', 42, 'Lakshmi Narayana Rao', 'applicant')}<div><strong>Lakshmi Narayana Rao</strong><div class="card-sub">Sri Lakshmi Kirana · Hyderabad</div></div></div>
            </div>
            <div class="testimonial-card spotlight-card stagger-item" style="--stagger-i:1;">
              <p style="margin:0;font-size:13.5px;">&ldquo;As a branch manager, I see clean, verified figures from the shop's own statements. It helps us approve deserving families much faster.&rdquo;</p>
              <div class="cell-person">${ELAvatar('seeded-manager', 42, 'Anitha Reddy', 'manager')}<div><strong>Anitha Reddy</strong><div class="card-sub">Bank Manager · Deccan MSME Bank</div></div></div>
            </div>
            <div class="testimonial-card spotlight-card stagger-item" style="--stagger-i:2;">
              <p style="margin:0;font-size:13.5px;">&ldquo;I did not have to leave my saree shop or fill confusing English forms. Everything was explained calmly so I could decide with confidence.&rdquo;</p>
              <div class="cell-person">${ELAvatar('ananya-textiles', 42, 'Ananya Reddy', 'applicant')}<div><strong>Ananya Reddy</strong><div class="card-sub">Ananya Textiles · Vijayawada</div></div></div>
            </div>
          </div>
        </section>

        <!-- Sample Documents Download Section -->
        <section class="section-pad" style="padding-top:8px;" id="samples">
          <div class="card-head"><div><h2 class="card-title">${ELIcon('file-text', 18)}${esc(t('step_samples'))}</h2><p class="card-sub">${esc(t('samples_sub'))}</p></div></div>
          <div class="sample-3">${sampleCards}</div>
        </section>

        <!-- Simple-Language FAQ -->
        <section class="section-pad" style="padding-top:8px;" id="faq">
          <div class="card-head"><div><h2 class="card-title">${ELIcon('help-circle', 19)}${esc(t('faq_title'))}</h2><p class="card-sub">${esc(t('faq_sub'))}</p></div></div>
          <div class="faq-list">${faqHTML}</div>
        </section>

        <!-- Bold Closing Call-to-Action Band -->
        <section class="section-pad" style="padding-top:4px;padding-bottom:18px;">
          <div class="closing-cta">
            <span class="chip" style="background:rgba(255,255,255,0.12);color:#ffe2dc;border-color:rgba(255,255,255,0.2);">${esc(t('closing_badge'))}</span>
            <h2>${esc(t('closing_title'))}</h2>
            <p>${esc(t('closing_sub'))}</p>
            <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
              <span class="cta-glow-wrap"><button type="button" class="btn btn-accent" data-demo="business_owner">${ELIcon('store', 16)}${esc(t('btn_try_demo_applicant'))}</button></span>
              <button type="button" class="btn btn-outline" style="background:rgba(255,255,255,0.08);color:#fff;border-color:rgba(255,255,255,0.24);" data-demo="bank_manager">${ELIcon('landmark', 16)}${esc(t('btn_try_demo_manager'))}</button>
              <button type="button" class="btn btn-outline" style="background:transparent;color:#fff;border-color:rgba(255,255,255,0.2);" data-nav="login">${ELIcon('users', 16)}${esc(t('btn_signin'))}</button>
            </div>
          </div>
        </section>
      </div>

      <footer class="pub-footer pub-footer-monument" aria-label="Site footer">
        <div class="pub-footer-dots" aria-hidden="true"></div>
        <div class="pub-footer-inner">
          <div class="pub-footer-links">
            <div class="pub-footer-spacer" aria-hidden="true"></div>
            <div class="pub-footer-col">
              <h4>${esc(t('footer_col_product'))}</h4>
              <a href="#how-it-works" data-anchor="how-it-works">${esc(t('nav_how_it_works'))}</a>
              <a href="#homePlayground" data-anchor="homePlayground">${esc(t('nav_live_preview'))}</a>
              <a href="#samples" data-anchor="samples">${esc(t('nav_samples'))}</a>
              <a href="#how-to-use" data-info="how-to-use">${esc(t('footer_how_to_use'))}</a>
              <a href="#homePlayground" data-anchor="homePlayground">${esc(t('footer_13_langs'))}</a>
            </div>
            <div class="pub-footer-col">
              <h4>${esc(t('footer_col_portals'))}</h4>
              <button type="button" class="link-btn" data-demo="business_owner">${esc(t('footer_demo_applicant'))}</button>
              <button type="button" class="link-btn" data-demo="bank_manager">${esc(t('footer_demo_manager'))}</button>
              <button type="button" class="link-btn" data-demo="super_admin">${esc(t('footer_demo_admin'))}</button>
              <button type="button" class="link-btn" data-nav="login">${esc(t('btn_signin'))}</button>
            </div>
            <div class="pub-footer-col">
              <h4>${esc(t('footer_col_legal'))}</h4>
              <a href="#faq" data-anchor="faq">${esc(t('faq_title'))}</a>
              <a href="#terms" data-info="terms">${esc(t('footer_terms'))}</a>
              <a href="#privacy" data-info="privacy">${esc(t('footer_privacy'))}</a>
              <a href="#fair-terms" data-info="fair-terms">${esc(t('footer_fair'))}</a>
            </div>
          </div>
        </div>
        <div class="pub-footer-wordmark-wrap" aria-label="EasyLoanAI">
          <div class="pub-footer-wordmark" aria-hidden="true">
            <span class="wf-main">EasyLoan</span><span class="wf-ai">AI</span>
          </div>
        </div>
        <div class="pub-footer-meta">
          <span>${esc(t('source_line'))}</span>
          <span>${esc(t('footer_tagline'))}</span>
        </div>
      </footer>`;
  }

  function renderFooterMonument(t) {
    return `
      <footer class="pub-footer pub-footer-monument" aria-label="Site footer">
        <div class="pub-footer-dots" aria-hidden="true"></div>
        <div class="pub-footer-inner">
          <div class="pub-footer-links">
            <div class="pub-footer-spacer" aria-hidden="true"></div>
            <div class="pub-footer-col">
              <h4>${esc(t('footer_col_product'))}</h4>
              <a href="#how-it-works" data-anchor="how-it-works">${esc(t('nav_how_it_works'))}</a>
              <a href="#homePlayground" data-anchor="homePlayground">${esc(t('nav_live_preview'))}</a>
              <a href="#samples" data-anchor="samples">${esc(t('nav_samples'))}</a>
              <a href="#how-to-use" data-info="how-to-use">${esc(t('footer_how_to_use'))}</a>
              <a href="#homePlayground" data-anchor="homePlayground">${esc(t('footer_13_langs'))}</a>
            </div>
            <div class="pub-footer-col">
              <h4>${esc(t('footer_col_portals'))}</h4>
              <button type="button" class="link-btn" data-demo="business_owner">${esc(t('footer_demo_applicant'))}</button>
              <button type="button" class="link-btn" data-demo="bank_manager">${esc(t('footer_demo_manager'))}</button>
              <button type="button" class="link-btn" data-demo="super_admin">${esc(t('footer_demo_admin'))}</button>
              <button type="button" class="link-btn" data-nav="login">${esc(t('btn_signin'))}</button>
            </div>
            <div class="pub-footer-col">
              <h4>${esc(t('footer_col_legal'))}</h4>
              <a href="#faq" data-anchor="faq">${esc(t('faq_title'))}</a>
              <a href="#terms" data-info="terms">${esc(t('footer_terms'))}</a>
              <a href="#privacy" data-info="privacy">${esc(t('footer_privacy'))}</a>
              <a href="#fair-terms" data-info="fair-terms">${esc(t('footer_fair'))}</a>
            </div>
          </div>
        </div>
        <div class="pub-footer-wordmark-wrap" aria-label="EasyLoanAI">
          <div class="pub-footer-wordmark" aria-hidden="true">
            <span class="wf-main">EasyLoan</span><span class="wf-ai">AI</span>
          </div>
        </div>
        <div class="pub-footer-meta">
          <span>${esc(t('source_line'))}</span>
          <span>${esc(t('footer_tagline'))}</span>
        </div>
      </footer>`;
  }

  const INFO_CONTENT = {
    terms: {
      eyebrow: 'Legal & Governance',
      title: 'Terms & Conditions',
      subtitle: 'Plain-language rules explaining how EasyLoanAI works for business applicants and participating bank branches.',
      updated: 'Updated December 2026',
      sections: [
        {
          heading: '1. Purpose & Indicative Offers',
          body: 'EasyLoanAI prepares a structured readiness summary from your uploaded business documents. Any loan amount, tenure, or 14% p.a. reducing-balance payment figure shown on screen is strictly indicative and is not a binding sanction letter or guarantee of credit approval.',
        },
        {
          heading: '2. Bank Manager Final Authority',
          body: 'Every credit decision — approval, hold, or rejection — is reviewed and signed by a qualified branch manager after checking your submitted documents. No automated score alone approves or declines any applicant.',
        },
        {
          heading: '3. Verification Holds (GST vs Bank Deposits)',
          body: 'If reported GST sales and bank deposits differ by more than 25%, the file is paused for a friendly verification check. This is a routine documentation flag, never proof of wrongdoing or fraud. Sharing missing invoices or alternate bank accounts helps complete the review.',
        },
        {
          heading: '4. Acceptable Document Uploads & Demo Data',
          body: 'Upload only genuine statements belonging to your business. Sample businesses, downloadable practice packs, and demo portfolios are clearly labelled as illustrative demonstration records designed to help shop owners and reviewers explore the platform safely.',
        },
      ],
    },
    privacy: {
      eyebrow: 'Data Protection & Respect',
      title: 'Privacy & ID Masking Policy',
      subtitle: 'Your financial documents and identity numbers stay private, masked, and visible only to authorised reviewers.',
      updated: 'Updated December 2026',
      sections: [
        {
          heading: '1. Automatic Last-4 Masking',
          body: 'Across dashboards, approval queues, checklists, and downloadable credit summaries, sensitive identifiers including PAN, GSTIN, and Udyam registration numbers are masked so only the last 4 characters appear on screen.',
        },
        {
          heading: '2. Role-Based Visibility',
          body: 'Business applicants see only their own active documents and readiness summary. Branch managers review submitted applications assigned to their lending desk. Oversight reviewers view read-only portfolio metrics, and every inspection is logged in the audit trail.',
        },
        {
          heading: '3. Clear Audit Accountability',
          body: 'Whenever a branch manager records an approval, verification hold, or rejection, the action stores the officer name, reason, and timestamp so applicants and partner banks always share one clear, traceable record.',
        },
        {
          heading: '4. Your Choice & Document Control',
          body: 'You choose which bank statements, GST summaries, and UPI settlement sheets to share during your review. Never share account passwords, ATM PINs, or one-time login codes anywhere inside uploaded documents or notes.',
        },
      ],
    },
    'how-to-use': {
      eyebrow: 'Step-by-Step Guide',
      title: 'How to Use EasyLoan AI',
      subtitle: 'A simple walkthrough for first-time small business applicants, branch managers, and reviewers.',
      updated: 'Updated December 2026',
      sections: [
        {
          heading: '1. For Business Applicants',
          body: 'Select your preferred language from the top bar, sign in or try the Applicant Demo, and upload your 6-month bank statement, GST summary, and UPI export. Within moments you will see your 0–100 readiness score, safe monthly payment comfort check, document checklist, and plain-language summary.',
        },
        {
          heading: '2. Using Sample Document Packs',
          body: 'Not ready to upload real shop records yet? Open the Sample Packs section on the home page or inside the dashboard to download practice PDFs for retail, textiles, mobile accessories, wholesale, and grocery businesses — or test them directly with one click.',
        },
        {
          heading: '3. For Bank Managers',
          body: 'Enter the Bank Manager view to inspect incoming applications, filter by status, language, score band, or verification hold flags, open detailed document page references, and record Approve, Hold, or Reject decisions with clear reasons.',
        },
        {
          heading: '4. Switching Across 13 Indian Languages',
          body: 'EasyLoanAI supports English, Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese, and Urdu (with right-to-left reading layout). Change languages anytime from the top switcher or the Summary language tabs.',
        },
      ],
    },
    'fair-terms': {
      eyebrow: 'Transparent Lending',
      title: 'Fair Lending & 14% p.a. Guide',
      subtitle: 'Clear explanation of how readiness bands, repayment comfort, and indicative loan tenures work together.',
      updated: 'Updated December 2026',
      sections: [
        {
          heading: '1. Indicative Score Bands & Tenures',
          body: 'Applications are grouped into transparent bands: scores of 75 and above qualify for indicative 36-month terms, scores from 55 to 74 qualify for 24-month terms, and scores from 40 to 54 qualify for smaller 18-month starter offers when no verification hold is active.',
        },
        {
          heading: '2. Monthly Payment Comfort Cap',
          body: 'Safe loan sizing is capped strictly by your verified monthly cash surplus after existing repayments so your monthly instalment stays comfortable (at or below 50% of verified surplus). Illustrations use an indicative 14% p.a. reducing-balance rate.',
        },
        {
          heading: '3. Why We Built EasyLoanAI',
          body: 'According to the SIDBI and Crisil Intelligence report (May 2025, survey of 2,097 MSMEs), Indian small businesses face an estimated Rs 30 lakh crore unmet credit demand, with trading businesses experiencing roughly a 33% gap. Clear documentation helps deserving shops access fair bank credit instead of high-cost informal loans.',
        },
        {
          heading: '4. Independent Check Always Available',
          body: 'Before accepting any final loan offer from a partner bank, compare the exact interest rate, processing fee, prepayment terms, and total repayment schedule on your official bank sanction letter.',
        },
      ],
    },
  };

  function renderInfoHeader(page) {
    const key = INFO_CONTENT[page] ? page : 'terms';
    const doc = INFO_CONTENT[key];
    return `
      <div class="eyebrow">${esc(doc.eyebrow)}</div>
      <h1>${esc(doc.title)}</h1>
      <p>${esc(doc.subtitle)}</p>
      <div class="card-sub" style="margin-top:8px;">${esc(doc.updated)}</div>`;
  }

  function renderInfoGrid(page) {
    const key = INFO_CONTENT[page] ? page : 'terms';
    const doc = INFO_CONTENT[key];
    return doc.sections.map((s) => `
      <article class="info-card">
        <h2>${esc(s.heading)}</h2>
        <p>${esc(s.body)}</p>
      </article>
    `).join('');
  }

  function renderInfoPage(ctx) {
    const { page, t, brandMark, langPickerHTML } = ctx;
    const key = INFO_CONTENT[page] ? page : 'terms';
    const pills = [
      ['how-to-use', 'How to Use'],
      ['terms', 'Terms & Conditions'],
      ['privacy', 'Privacy & Masking'],
      ['fair-terms', 'Fair Lending Guide'],
    ].map(([id, label]) => `
      <button type="button" role="tab" aria-selected="${id === key ? 'true' : 'false'}" class="info-pill ${id === key ? 'active' : ''}" data-info="${id}">${esc(label)}</button>
    `).join('');

    return `
      <header class="pub-header">
        <div class="pub-header-inner">
          ${brandMark()}
          <nav class="pub-nav-links" aria-label="Page sections">
            <a href="#how-it-works" data-anchor="how-it-works">${esc(t('nav_how_it_works'))}</a>
            <a href="#homePlayground" data-anchor="homePlayground">${esc(t('nav_live_preview'))}</a>
            <a href="#samples" data-anchor="samples">${esc(t('nav_samples'))}</a>
            <a href="#faq" data-anchor="faq">${esc(t('nav_faq'))}</a>
          </nav>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            ${langPickerHTML()}
            <button type="button" class="btn btn-outline btn-sm" data-nav="login">${ELIcon('users', 15)}${esc(t('btn_signin'))}</button>
            <button type="button" class="btn btn-accent btn-sm" data-ga-cta="check_eligibility" data-nav="login">${ELIcon('store', 15)}${esc(t('btn_try_now'))}</button>
          </div>
        </div>
      </header>

      <main class="info-page-wrap">
        <div class="info-hero">
          <div class="info-back-row">
            <button type="button" class="btn btn-outline btn-sm info-back-btn" data-nav="landing">${ELIcon('arrow-left', 14)}Back to Home</button>
          </div>
          <div id="infoHeaderPane">${renderInfoHeader(key)}</div>
          <div class="info-pill-nav" role="tablist" aria-label="Documentation pages"><span class="info-pill-thumb no-anim" aria-hidden="true"></span>${pills}</div>
        </div>

        <div id="infoGridPane" class="info-grid">${renderInfoGrid(key)}</div>
      </main>

      ${renderFooterMonument(t)}`;
  }

  const LOGIN_STORY_SLIDES = [
    {
      chapter: '01 / THE PROBLEM',
      avatarKey: 'sri-lakshmi-kirana',
      name: 'Lakshmi Narayana Rao',
      role: 'Kirana Owner · Hyderabad',
      ring: 'applicant',
      quote: '“Moneylenders asked for 3% every month because banks couldn’t verify my daily shop sales.”',
      url: 'easyloan.ai/impact',
      mockupHTML: `
        <div class="auth3-m-grid3">
          <div class="auth3-m-kpi"><span>Unmet Demand</span><strong>Rs 30L Cr</strong><small>Indian MSMEs</small></div>
          <div class="auth3-m-kpi"><span>Trading Gap</span><strong style="color:#FF8F8A;">33%</strong><small>Underserved</small></div>
          <div class="auth3-m-kpi"><span>First Read</span><strong style="color:#30D158;">&lt; 2 min</strong><small>Clear offer</small></div>
        </div>
        <div class="auth3-m-panel">
          <div class="auth3-m-row"><span>Why shop owners wait weeks</span><span class="auth3-m-tag auth3-m-red">No clear trail</span></div>
          <div class="auth3-m-bars">
            <div><label>Daily Cash &amp; UPI</label><span style="width:82%;background:linear-gradient(90deg,#C7302B,#FF8F8A);"></span></div>
            <div><label>Monthly GST Filings</label><span style="width:68%;background:linear-gradient(90deg,#FFAB00,#FFD666);"></span></div>
            <div><label>Verified Bank Flow</label><span style="width:91%;background:linear-gradient(90deg,#00A76F,#5BE49B);"></span></div>
          </div>
        </div>
        <div class="auth3-m-note">Source: SIDBI &amp; Crisil Intelligence, May 2025 (2,097 MSME survey)</div>`,
    },
    {
      chapter: '02 / HOW IT WORKS',
      avatarKey: 'ananya-textiles',
      name: 'Ananya Reddy',
      role: 'Saree Boutique · Vijayawada',
      ring: 'applicant',
      quote: '“I shared my 6-month bank, GST, and UPI files once — every number stayed masked and safe.”',
      url: 'easyloan.ai/upload',
      mockupHTML: `
        <div class="auth3-m-steps">
          <div class="auth3-m-step active"><b>1</b><span>Upload Papers</span></div>
          <div class="auth3-m-step"><b>2</b><span>Page-Cited Figures</span></div>
          <div class="auth3-m-step"><b>3</b><span>Safe Offer</span></div>
        </div>
        <div class="auth3-m-panel">
          <div class="auth3-m-row"><span>PAN Card</span><strong class="auth3-m-mono">•••• 829K</strong></div>
          <div class="auth3-m-row"><span>GSTIN Certificate</span><strong class="auth3-m-mono">•••• K1Z4</strong></div>
          <div class="auth3-m-row"><span>Udyam Registration</span><strong class="auth3-m-mono">•••• 8192</strong></div>
        </div>
        <div class="auth3-m-row" style="padding:2px 4px 0;"><span style="color:rgba(255,255,255,0.68);">6-month Bank Statement · GST · UPI</span><span class="auth3-m-tag auth3-m-green">Masked</span></div>`,
    },
    {
      chapter: '03 / FAIR SCORE',
      avatarKey: 'city-mobile-accessories',
      name: 'Imran Shaik',
      role: 'Mobile Accessories · Warangal',
      ring: 'applicant',
      quote: '“Every point showed the exact document page and kept my monthly EMI comfortably inside surplus.”',
      url: 'easyloan.ai/score',
      mockupHTML: `
        <div class="auth3-m-score-head">
          <div class="auth3-m-ring"><span>88</span><small>/100</small></div>
          <div>
            <div style="font-size:10px;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.58);">Sri Lakshmi Kirana · Low Risk</div>
            <div style="font-size:21px;font-weight:700;letter-spacing:-0.02em;color:#FFFFFF;">Rs 14.9 lakh</div>
            <div style="font-size:11.5px;color:#5BE49B;">36 months · Rs 50,925 / mo</div>
          </div>
        </div>
        <div class="auth3-m-panel auth3-m-bars">
          <div><label>Cashflow</label><span style="width:92%;background:#30D158;"></span></div>
          <div><label>Repayment</label><span style="width:88%;background:#5BE49B;"></span></div>
          <div><label>Customers</label><span style="width:85%;background:#00B8D9;"></span></div>
          <div><label>Discipline</label><span style="width:94%;background:#FFAB00;"></span></div>
          <div><label>Doc Check</label><span style="width:80%;background:#FF8F8A;"></span></div>
        </div>`,
    },
    {
      chapter: '04 / 13 INDIAN LANGUAGES',
      avatarKey: 'ravi-traders',
      name: 'Ravi Kumar',
      role: 'Hardware Trader · Guntur',
      ring: 'applicant',
      quote: '“Reading my loan offer calmly in Telugu with zero bank jargon gave my whole family confidence.”',
      url: 'easyloan.ai/languages',
      mockupHTML: `
        <div class="auth3-m-pills">
          <span class="active">తెలుగు</span><span>हिन्दी</span><span>தமிழ்</span><span>ಕನ್ನಡ</span><span>বাংলা</span><span>मराठी</span><span>اردو · RTL</span>
        </div>
        <div class="auth3-m-panel">
          <div style="font-size:11px;color:#FFD666;font-weight:700;margin-bottom:6px;">తెలుగు వివరణ · Clear Summary</div>
          <p style="margin:0;font-size:12.5px;line-height:1.58;color:rgba(255,255,255,0.92);">
            శుభవార్త! మీ దుకాణానికి స్థిరమైన నెలవారీ అమ్మకాలు ఉన్నాయి. 36 నెలలకు రూ. 14.9 లక్షల వరకు అర్హత పొందవచ్చు (సుమారు రూ. 50,925/నెల).
          </p>
        </div>
        <div class="auth3-m-note">13 Indian languages · Latin digits (0–9) always clear · Urdu RTL ready</div>`,
    },
    {
      chapter: '05 / REAL BANK MANAGERS',
      avatarKey: 'seeded-manager',
      name: 'Anitha Reddy',
      role: 'Branch Manager · Deccan MSME Bank',
      ring: 'manager',
      quote: '“No black box. Every approval and friendly verification hold is reviewed and signed by our desk.”',
      url: 'easyloan.ai/branch-desk',
      mockupHTML: `
        <div class="auth3-m-panel" style="gap:9px;">
          <div class="auth3-m-row">
            <div><strong style="color:#fff;font-size:12.5px;">Sri Lakshmi Kirana</strong><div style="font-size:10.5px;color:rgba(255,255,255,0.58);">Hyderabad · Score 88/100</div></div>
            <span class="auth3-m-tag auth3-m-green">Approved</span>
          </div>
          <div class="auth3-m-row">
            <div><strong style="color:#fff;font-size:12.5px;">Ananya Textiles</strong><div style="font-size:10.5px;color:rgba(255,255,255,0.58);">Vijayawada · Score 68/100</div></div>
            <span class="auth3-m-tag auth3-m-amber">24m Review</span>
          </div>
          <div class="auth3-m-row">
            <div><strong style="color:#fff;font-size:12.5px;">QuickDeals Wholesale</strong><div style="font-size:10.5px;color:rgba(255,255,255,0.58);">GST vs Bank gap 44%</div></div>
            <span class="auth3-m-tag auth3-m-red">Friendly Check</span>
          </div>
        </div>
        <div class="auth3-m-row" style="padding:2px 4px 0;"><span style="color:rgba(255,255,255,0.72);">Audit-logged every decision</span><span class="auth3-m-tag auth3-m-green">Human-Signed</span></div>`,
    },
  ];

  /* Fluted-Glass Interactive 5-Slide Application Story Carousel (Auth Section 3 inspired) */
  function renderLoginLeftPanel(ctx) {
    const { t } = ctx;
    const slidesHTML = LOGIN_STORY_SLIDES.map((s, idx) => `
      <article class="auth3-slide ${idx === 0 ? 'active' : ''}" data-slide-idx="${idx}" aria-hidden="${idx === 0 ? 'false' : 'true'}">
        <div class="auth3-story-top">
          <div class="auth3-chapter">${esc(s.chapter)}</div>
          <div class="auth3-author">
            ${ELAvatar(s.avatarKey, 42, s.name, s.ring)}
            <div>
              <strong>${esc(s.name)}</strong>
              <span>${esc(s.role)}</span>
            </div>
          </div>
          <blockquote class="auth3-quote">${esc(s.quote)}</blockquote>
        </div>

        <div class="auth3-mockup-shell">
          <div class="auth3-mockup-window">
            <div class="auth3-win-bar">
              <span class="auth3-wdot"></span>
              <span class="auth3-wdot"></span>
              <span class="auth3-wdot"></span>
              <span class="auth3-win-url">${esc(s.url)}</span>
            </div>
            <div class="auth3-win-body">${s.mockupHTML}</div>
          </div>
        </div>
      </article>`).join('');

    const dotsHTML = LOGIN_STORY_SLIDES.map((s, idx) => `
      <button type="button" class="auth3-dot ${idx === 0 ? 'active' : ''}" data-auth-slide="${idx}" aria-label="View story slide ${idx + 1}: ${esc(s.chapter)}"></button>`
    ).join('');

    return `
      <aside class="auth3-right" id="authStoryCarousel" aria-label="EasyLoan AI application story">
        <div class="auth3-fluted-glow" aria-hidden="true"></div>
        <div class="auth3-fluted-bg" aria-hidden="true"></div>
        <div class="auth3-fluted-grain" aria-hidden="true"></div>

        <div class="auth3-right-inner">
          <div class="auth3-carousel-top">
            <div style="display:flex;align-items:center;gap:9px;">
              ${ELMoneyBagLogo(30, 'moneybag-hover')}
              <span class="brand-name" style="color:#fff;font-size:18px;">EasyLoan <span style="color:#ff9b96;">AI</span></span>
            </div>
            <div class="auth3-carousel-controls">
              <span class="auth3-counter" id="authSlideCounter">01 / 05</span>
              <button type="button" class="auth3-nav-btn" id="authSlidePrev" aria-label="Previous story slide">${ELIcon('arrow-left', 15)}</button>
              <button type="button" class="auth3-nav-btn" id="authSlideNext" aria-label="Next story slide">${ELIcon('arrow-right', 15)}</button>
            </div>
          </div>

          <div class="auth3-slides">${slidesHTML}</div>

          <div class="auth3-carousel-foot">
            <div class="auth3-dots" role="tablist" aria-label="Story slides">${dotsHTML}</div>
            <span class="auth3-source-mini">${esc(t('source_line'))}</span>
          </div>
        </div>
      </aside>`;
  }

  function bindLoginStoryCarousel() {
    if (window.__elLoginSlideTimer) {
      clearInterval(window.__elLoginSlideTimer);
      window.__elLoginSlideTimer = null;
    }
    const root = document.getElementById('authStoryCarousel');
    if (!root || root.dataset.carouselBound) return;
    root.dataset.carouselBound = '1';

    const slides = Array.from(root.querySelectorAll('.auth3-slide'));
    const dots = Array.from(root.querySelectorAll('[data-auth-slide]'));
    const counter = root.querySelector('#authSlideCounter');
    const prevBtn = root.querySelector('#authSlidePrev');
    const nextBtn = root.querySelector('#authSlideNext');
    if (!slides.length) return;

    let activeIdx = 0;
    let paused = false;
    let touchStartX = null;

    const reduced = (() => {
      try {
        return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch (_) {
        return false;
      }
    })();

    const show = (nextIdx) => {
      activeIdx = (nextIdx + slides.length) % slides.length;
      slides.forEach((el, i) => {
        const isAct = i === activeIdx;
        el.classList.toggle('active', isAct);
        el.setAttribute('aria-hidden', isAct ? 'false' : 'true');
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === activeIdx);
      });
      if (counter) {
        counter.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      }
    };

    if (prevBtn) prevBtn.onclick = () => show(activeIdx - 1);
    if (nextBtn) nextBtn.onclick = () => show(activeIdx + 1);
    dots.forEach((dot) => {
      dot.onclick = () => show(Number(dot.dataset.authSlide || 0));
    });

    root.addEventListener('mouseenter', () => { paused = true; });
    root.addEventListener('mouseleave', () => { paused = false; });
    root.addEventListener('focusin', () => { paused = true; });
    root.addEventListener('focusout', () => { paused = false; });

    root.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches.length) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    root.addEventListener('touchend', (e) => {
      if (touchStartX == null || !e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 42) show(dx < 0 ? activeIdx + 1 : activeIdx - 1);
    }, { passive: true });

    if (!reduced) {
      window.__elLoginSlideTimer = setInterval(() => {
        if (!paused && document.body.contains(root)) show(activeIdx + 1);
      }, 6500);
    }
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
    renderInfoPage,
    renderInfoHeader,
    renderInfoGrid,
    renderLoginLeftPanel,
    bindLoginStoryCarousel,
    renderReadableExtractedDetails,
    bindHomepagePlayground,
  };
})();
