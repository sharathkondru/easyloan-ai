/* EasyLoan AI — Phase 4 Translations for 13 Indian Languages
 * Rule: Latin digits (0-9) everywhere. Native script names in picker. Urdu RTL supported.
 */
window.EASYLOAN_LANGUAGES = [
  { code: "en", native: "English", dir: "ltr" },
  { code: "hi", native: "हिन्दी", dir: "ltr" },
  { code: "te", native: "తెలుగు", dir: "ltr" },
  { code: "ta", native: "தமிழ்", dir: "ltr" },
  { code: "kn", native: "ಕನ್ನಡ", dir: "ltr" },
  { code: "ml", native: "മലയാളം", dir: "ltr" },
  { code: "mr", native: "मराठी", dir: "ltr" },
  { code: "bn", native: "বাংলা", dir: "ltr" },
  { code: "gu", native: "ગુજરાતી", dir: "ltr" },
  { code: "pa", native: "ਪੰਜਾਬੀ", dir: "ltr" },
  { code: "or", native: "ଓଡ଼ିଆ", dir: "ltr" },
  { code: "as", native: "অসমীয়া", dir: "ltr" },
  { code: "ur", native: "اردو", dir: "rtl" }
];

window.EASYLOAN_I18N = {
  en: {
    brand_tag: "MSME Cashflow Underwriting",
    nav_home: "Home",
    nav_login: "Sign In",
    nav_owner: "Owner",
    nav_manager: "Manager",
    nav_overview: "Overview",
    nav_my_app: "My Application",
    nav_documents: "Documents",
    nav_samples: "Sample Packs",
    nav_settings: "Settings",
    nav_help: "Help & FAQ",
    nav_portfolio: "Portfolio",
    nav_analytics: "Analytics",
    nav_queue: "Approval Queue",
    nav_decisions: "Decisions",
    btn_signin: "Sign In",
    btn_signout: "Sign Out",
    btn_demo_owner: "Demo as Owner",
    btn_demo_manager: "Demo as Bank Manager",
    search_ph: "Search name, city, status...",
    mode_checking: "Connecting...",
    mode_demo: "Engine Ready",
    mode_live: "Live",
    landing_eyebrow: "Fair Loans · India's Small Businesses",
    hero_headline: "Good shops deserve fair bank loans.",
    hero_sub: "When banks cannot easily verify shop records, owners fall into costly moneylender traps. Upload your statements and get a clear loan readiness score, safe amount, and explanation in your own language.",
    hero_note: "Your papers stay private · ID numbers are always masked · No obligation to apply.",
    beat1_title: "Bank says no. Moneylender charges high.",
    beat1_desc: "Without property collateral, hardworking shopkeepers face rejections, high monthly interest, stockouts, and stress on the whole family.",
    beat2_title: "1. Upload  2. Know Your Score  3. Bank Decides",
    beat2_desc: "Share your bank statement, GST summary, and UPI export. Instantly see your safe loan amount and a simple explanation in your language.",
    beat3_title: "One fair loan brings peace back.",
    beat3_desc: "Surplus-capped working capital at an illustrative 14% p.a. unlocks inventory growth, timely payroll, and a formal credit track record.",
    source_line: "Source: SIDBI + Crisil Intelligence (May 2025), survey of 2,097 MSMEs — ~Rs 30 lakh crore estimated unmet credit demand; ~33% trading credit gap.",
    stat_gap: "Unmet MSME Demand",
    stat_trade: "Trading Credit Gap",
    stat_langs: "Indian Languages",
    stat_apps: "Portfolio Evaluated",
    login_left_title: "Loans made clear. Built for trust.",
    login_left_sub: "Five clear business health checks, verified figures, and simple explanations in 13 Indian languages.",
    login_title: "Welcome to EasyLoan AI",
    login_sub: "Sign in with Google or email — or jump straight in with 1-click Demo roles.",
    login_google: "Continue with Google",
    login_or: "or sign in with email",
    login_name_ph: "Full name (for new accounts)",
    login_email_ph: "you@business.in",
    login_pass_ph: "Password (min 6 chars)",
    login_role_lbl: "Choose your role",
    role_owner_title: "Business Owner",
    role_owner_desc: "Upload statements, see safe loan offer & submit.",
    role_mgr_title: "Bank Manager",
    role_mgr_desc: "Inspect queue, analytics & record audit decisions.",
    login_submit: "Sign In / Create Account",
    kpi_score: "Credit Score",
    kpi_loan: "Safe Loan Amount",
    kpi_docs: "Doc Readiness",
    kpi_status: "Application Status",
    upload_title: "Drop bank statement PDF, GST return, or UPI export",
    upload_sub: "We read your sales, loan payments, cheque history, and deposits — showing exact page numbers.",
    btn_choose: "Choose Files",
    btn_analyze: "Extract & Score",
    step_samples: "Downloadable Sample Document Packs",
    samples_sub: "Realistic 3-page Indian synthetic PDFs (Bank + GSTR-3B + UPI). Upload any sample to verify its exact score.",
    btn_download: "Download PDF",
    btn_test_sample: "Upload & Test",
    step_demos: "Demo Businesses (Synthetic)",
    factors_title: "How Your Score Is Built",
    factors_sub: "Five simple business health checks, each linked to your uploaded page.",
    mismatch_lbl: "GST-Bank Gap",
    checklist_title: "Government Document Checklist",
    checklist_sub: "All ID numbers are masked to display only the last 4 characters.",
    memo_title: "Summary & Plain-Language Explanation",
    memo_sub: "Clear summary prepared from your verified business figures.",
    tab_owner: "Owner Explanation",
    tab_officer: "Loan Officer Memo",
    btn_regen: "Regenerate",
    submit_title: "Submit Application to Bank",
    submit_sub: "Saves your verified figures, score, masked documents, and submits to the branch queue.",
    submit_note_ph: "Optional note for branch manager (e.g. festive season inventory)",
    btn_submit: "Submit to Bank",
    timeline_title: "Application Status & Timeline",
    timeline_sub: "Track live bank review status, manager decisions, and audit history.",
    timeline_empty: "No applications submitted yet. Score a business on Overview and click Submit to Bank.",
    mgr_kpi_received: "Received",
    mgr_kpi_approved: "Approved / Cond.",
    mgr_kpi_held: "Held (Flagged)",
    mgr_kpi_avg: "Average Score",
    mgr_kpi_value: "Recommended Value",
    chart_dist: "Score Distribution",
    chart_risk: "Portfolio Risk Mix",
    chart_lang: "Applications by Language",
    chart_band: "Avg Loan by Score Band",
    flags_title: "GST vs Bank Mismatch Flags (>25%)",
    queue_title: "Approval Queue",
    queue_empty: "No applications match the active filter or search.",
    btn_inspect: "Inspect",
    drawer_title: "Application Details",
    drawer_tab_factors: "Factors & Citations",
    drawer_tab_docs: "Documents",
    drawer_tab_memo: "Credit Memo",
    decision_title: "Manager Decision (Immutable Audit)",
    decision_reason_ph: "Enter required decision reason (logged with timestamp & manager ID)...",
    btn_approve: "Approve",
    btn_hold: "Hold",
    btn_reject: "Reject",
    audit_title: "Decision Audit Timeline",
    decisions_title: "Immutable Decisions Audit Log",
    decisions_sub: "Every Approve, Hold, or Reject action recorded across the portfolio.",
    decisions_empty: "No manager decisions recorded yet. Open an application in the Approval Queue to record a decision.",
    settings_title: "Workspace & Account Settings",
    settings_sub: "Manage language, role access, and inspect live backend health.",
    footer_note: "EasyLoan AI · Fair Loans · Clear Terms · Illustrative 14% yearly rate",
    /* Phase 5 keys */
    role_admin_title: "Super Admin",
    role_admin_desc: "Platform oversight, audit & CSV export.",
    tab_signin: "Sign In",
    tab_signup: "Create Account",
    forgot_pw: "Forgot password?",
    demo_accounts_lbl: "SYNTHETIC DEMO ACCOUNTS (1-Click Fill)",
    btn_fill_login: "Fill & Sign In",
    admin_no_signup: "Super Admin uses email + password sign-in only (no public signup).",
    err_required: "Please fill in all required fields.",
    err_email: "Enter a valid email or mobile number.",
    err_password: "Password must be at least 6 characters.",
    err_consent: "Please accept the data consent checkbox to register.",
    grp_overview: "Overview",
    grp_management: "Management",
    nav_admin_analytics: "Platform Analytics",
    nav_admin_apps: "All Applications",
    nav_admin_managers: "Banks & Managers",
    nav_admin_owners: "Business Owners",
    nav_admin_decisions: "Decisions & Audit",
    nav_admin_langs: "Languages",
    btn_export_csv: "Export CSV",
    tbl_loan_people: "Loan Requesting People",
    tbl_banks_mgrs: "Banks & Managers",
    admin_readonly_note: "Read-Only Oversight: Super Admin cannot modify scores or approve/reject. This view is logged in the audit trail."
  },
  hi: {
    nav_home: "होम", nav_login: "साइन इन", nav_overview: "सारांश", nav_my_app: "मेरा आवेदन",
    nav_documents: "दस्तावेज़", nav_samples: "नमूना पैक", nav_settings: "सेटिंग्स",
    nav_analytics: "विश्लेषण", nav_queue: "स्वीकृति कतार", nav_decisions: "निर्णय लॉग",
    btn_signin: "साइन इन", btn_signout: "साइन आउट", btn_demo_owner: "स्वामी डेमो", btn_demo_manager: "बैंक प्रबंधक डेमो",
    hero_headline: "1 समस्या। अनेक नुकसान।",
    beat1_title: "1 समस्या। अनेक नुकसान।", beat2_title: "1 समाधान। 3 आसान कदम।", beat3_title: "1 ऋण। अनेक समाधान।",
    source_line: "स्रोत: SIDBI + Crisil Intelligence (May 2025), 2,097 MSME सर्वेक्षण — ~Rs 30 lakh crore ऋण अंतर; ~33% व्यापार अंतर।",
    role_owner_title: "व्यवसाय स्वामी", role_mgr_title: "बैंक प्रबंधक",
    kpi_score: "क्रेडिट स्कोर", kpi_loan: "सुरक्षित ऋण राशि", kpi_docs: "दस्तावेज़ तैयारी", kpi_status: "आवेदन स्थिति",
    btn_choose: "फ़ाइलें चुनें", btn_analyze: "निकालें और स्कोर करें", btn_submit: "बैंक में जमा करें",
    btn_approve: "स्वीकृत करें", btn_hold: "HOLD करें", btn_reject: "अस्वीकृत करें",
    tab_owner: "स्वामी स्पष्टीकरण", tab_officer: "अधिकारी मेमो"
  },
  te: {
    nav_home: "హోమ్", nav_login: "సైన్ ఇన్", nav_overview: "అవలోకనం", nav_my_app: "నా దరఖాస్తు",
    nav_documents: "పత్రాలు", nav_samples: "నమూనా PDFలు", nav_settings: "సెట్టింగ్స్",
    nav_analytics: "అనలిటిక్స్", nav_queue: "ఆమోద క్యూ", nav_decisions: "నిర్ణయాల లాగ్",
    btn_signin: "సైన్ ఇన్", btn_signout: "సైన్ అవుట్", btn_demo_owner: "యజమాని డెమో", btn_demo_manager: "బ్యాంక్ మేనేజర్ డెమో",
    hero_headline: "1 సమస్య. అనేక నష్టాలు.",
    beat1_title: "1 సమస్య. అనేక నష్టాలు.", beat2_title: "1 పరిష్కారం. 3 సులభ దశలు.", beat3_title: "1 రుణం. అనేక పరిష్కారాలు.",
    source_line: "మూలం: SIDBI + Crisil Intelligence (May 2025), 2,097 MSME సర్వే — ~Rs 30 lakh crore రుణ గ్యాప్; ~33% ట్రేడింగ్ గ్యాప్.",
    role_owner_title: "వ్యాపార యజమాని", role_mgr_title: "బ్యాంక్ మేనేజర్",
    kpi_score: "క్రెడిట్ స్కోర్", kpi_loan: "సురక్షిత రుణ మొత్తం", kpi_docs: "పత్రాల సిద్ధత", kpi_status: "దరఖాస్తు స్థితి",
    btn_choose: "ఫైళ్లను ఎంచుకోండి", btn_analyze: "సంగ్రహించి స్కోర్ చేయండి", btn_submit: "బ్యాంకుకు సమర్పించండి",
    btn_approve: "ఆమోదించు", btn_hold: "HOLD", btn_reject: "తిరస్కరించు",
    tab_owner: "యజమాని వివరణ", tab_officer: "లోన్ ఆఫీసర్ మెమో"
  },
  ta: {
    nav_home: "முகப்பு", nav_overview: "கண்ணோட்டம்", nav_my_app: "எனது விண்ணப்பம்", nav_documents: "ஆவணங்கள்",
    nav_analytics: "பகுப்பாய்வு", nav_queue: "ஒப்புதல் வரிசை", nav_decisions: "முடிவுகள்",
    btn_demo_owner: "உரிமையாளர் டெமோ", btn_demo_manager: "மேலாளர் டெமோ",
    hero_headline: "1 பிரச்சனை. பல இழப்புகள்.", beat1_title: "1 பிரச்சனை. பல இழப்புகள்.",
    beat2_title: "1 தீர்வு. 3 எளிய படிகள்.", beat3_title: "1 கடன். பல தீர்வுகள்.",
    role_owner_title: "வணிக உரிமையாளர்", role_mgr_title: "வங்கி மேலாளர்", btn_submit: "வங்கியில் சமர்ப்பி"
  },
  kn: {
    nav_home: "ಮುಖಪುಟ", nav_overview: "ಅವಲೋಕನ", nav_my_app: "ನನ್ನ ಅರ್ಜಿ", nav_documents: "ದಾಖಲೆಗಳು",
    nav_analytics: "ವಿಶ್ಲೇಷಣೆ", nav_queue: "ಅನುಮೋದನೆ ಸರದಿ",
    btn_demo_owner: "ಮಾಲೀಕ ಡೆಮೊ", btn_demo_manager: "ವ್ಯವಸ್ಥಾಪಕ ಡೆಮೊ",
    hero_headline: "1 ಸಮಸ್ಯೆ. ಹಲವು ನಷ್ಟಗಳು.", beat1_title: "1 ಸಮಸ್ಯೆ. ಹಲವು ನಷ್ಟಗಳು.",
    beat2_title: "1 ಪರಿಹಾರ. 3 ಸರಳ ಹಂತಗಳು.", beat3_title: "1 ಸಾಲ. ಹಲವು ಪರಿಹಾರಗಳು.",
    role_owner_title: "ವ್ಯಾಪಾರ ಮಾಲೀಕ", role_mgr_title: "ಬ್ಯಾಂಕ್ ವ್ಯವಸ್ಥಾಪಕ"
  },
  ml: {
    nav_home: "ഹോം", nav_overview: "അവലോകനം", nav_my_app: "എന്റെ അപേക്ഷ", nav_documents: "രേഖകൾ",
    btn_demo_owner: "ഉടമ ഡെമോ", btn_demo_manager: "മാനേജർ ഡെമോ",
    hero_headline: "1 പ്രശ്നം. പല നഷ്ടങ്ങൾ.", beat1_title: "1 പ്രശ്നം. പല നഷ്ടങ്ങൾ.",
    beat2_title: "1 പരിഹാരം. 3 ലളിത ഘട്ടങ്ങൾ.", beat3_title: "1 വായ്പ. പല പരിഹാരങ്ങൾ."
  },
  mr: {
    nav_home: "मुख्यपृष्ठ", nav_overview: "आढावा", nav_my_app: "माझा अर्ज", nav_documents: "कागदपत्रे",
    btn_demo_owner: "मालक डेमो", btn_demo_manager: "व्यवस्थापक डेमो",
    hero_headline: "1 समस्या. अनेक नुकसान.", beat1_title: "1 समस्या. अनेक नुकसान.",
    beat2_title: "1 उपाय. 3 सोप्या पायऱ्या.", beat3_title: "1 कर्ज. अनेक उपाय."
  },
  bn: {
    nav_home: "হোম", nav_overview: "সংক্ষিপ্তসার", nav_my_app: "আমার আবেদন", nav_documents: "নথি",
    btn_demo_owner: "মালিক ডেমো", btn_demo_manager: "ম্যানেজার ডেমো",
    hero_headline: "1 সমস্যা। অনেক ক্ষতি।", beat1_title: "1 সমস্যা। অনেক ক্ষতি।",
    beat2_title: "1 সমাধান। 3 সহজ ধাপ।", beat3_title: "1 ঋণ। অনেক সমাধান।"
  },
  gu: {
    nav_home: "હોમ", nav_overview: "સારાંશ", nav_my_app: "મારી અરજી", nav_documents: "દસ્તાવેજો",
    btn_demo_owner: "માલિક ડેમો", btn_demo_manager: "મેનેજર ડેમો",
    hero_headline: "1 સમસ્યા. અનેક નુકસાન.", beat1_title: "1 સમસ્યા. અનેક નુકસાન.",
    beat2_title: "1 ઉકેલ. 3 સરળ પગલાં.", beat3_title: "1 લોન. અનેક ઉકેલ."
  },
  pa: {
    nav_home: "ਹੋਮ", nav_overview: "ਸੰਖੇਪ", nav_my_app: "ਮੇਰੀ ਅਰਜ਼ੀ", nav_documents: "ਦਸਤਾਵੇਜ਼",
    btn_demo_owner: "ਮਾਲਕ ਡੈਮੋ", btn_demo_manager: "ਮੈਨੇਜਰ ਡੈਮੋ",
    hero_headline: "1 ਸਮੱਸਿਆ। ਕਈ ਨੁਕਸਾਨ।", beat1_title: "1 ਸਮੱਸਿਆ। ਕਈ ਨੁਕਸਾਨ।",
    beat2_title: "1 ਹੱਲ। 3 ਆਸਾਨ ਕਦਮ।", beat3_title: "1 ਲੋਨ। ਕਈ ਹੱਲ।"
  },
  or: {
    nav_home: "ହୋମ୍", nav_overview: "ସାରାଂଶ", nav_my_app: "ମୋର ଆବେଦନ", nav_documents: "ଦସ୍ତାବିଜ",
    btn_demo_owner: "ମାଲିକ ଡେମୋ", btn_demo_manager: "ମ୍ୟାନେଜର ଡେମୋ",
    hero_headline: "1 ସମସ୍ୟା। ଅନେକ କ୍ଷତି।", beat1_title: "1 ସମସ୍ୟା। ଅନେକ କ୍ଷତି।",
    beat2_title: "1 ସମାଧାନ। 3 ସରଳ ପଦକ୍ଷେପ।", beat3_title: "1 ଋଣ। ଅନେକ ସମାଧାନ।"
  },
  as: {
    nav_home: "হোম", nav_overview: "সাৰাংশ", nav_my_app: "মোৰ আবেদন", nav_documents: "নথি",
    btn_demo_owner: "মালিক ডেমো", btn_demo_manager: "মেনেজাৰ ডেমো",
    hero_headline: "1 সমস্যা। বহুতো ক্ষতি।", beat1_title: "1 সমস্যা। বহুতো ক্ষতি।",
    beat2_title: "1 সমাধান। 3 সহজ পদক্ষেপ।", beat3_title: "1 ঋণ। বহুতো সমাধান।"
  },
  ur: {
    nav_home: "ہوم", nav_login: "سائن ان", nav_overview: "جائزہ", nav_my_app: "میری درخواست",
    nav_documents: "دستاویزات", nav_samples: "نمونہ فائلیں", nav_settings: "ترتیبات",
    nav_analytics: "تجزیہ", nav_queue: "منظوری قطار", nav_decisions: "فیصلوں کا لاگ",
    btn_signin: "سائن ان", btn_signout: "سائن آؤٹ", btn_demo_owner: "مالک ڈیمو", btn_demo_manager: "بینک مینیجر ڈیمو",
    hero_headline: "1 مسئلہ۔ کئی نقصانات۔",
    beat1_title: "1 مسئلہ۔ کئی نقصانات۔", beat2_title: "1 حل۔ 3 آسان مراحل۔", beat3_title: "1 قرض۔ کئی حل۔",
    role_owner_title: "کاروباری مالک", role_mgr_title: "بینک مینیجر",
    kpi_score: "کریڈٹ اسکور", kpi_loan: "محفوظ قرض کی رقم", kpi_docs: "دستاویز تیاری", kpi_status: "درخواست کی حیثیت",
    btn_submit: "بینک میں جمع کروائیں", btn_approve: "منظور کریں", btn_hold: "HOLD", btn_reject: "مسترد کریں"
  }
};


/* Phase 6 — Upload size/type validation + production strings across all 13 Indian languages */
(function () {
  const p6 = {
    en: {
      err_file_too_large: "File exceeds the 15 MB upload limit. Please compress or upload a smaller PDF.",
      err_file_type: "Unsupported file format. Please upload PDF, CSV, JSON, TXT, XLSX, PNG, or JPG.",
      err_too_many_files: "Maximum 5 files allowed per upload.",
      err_rate_limit: "Too many requests. Please wait a moment and try again.",
      btn_print_memo: "Print / Save PDF",
      cmdk_placeholder: "Search 12,000+ applications, owners, or 25 partner banks...",
      not_found_title: "Page Not Found (404)",
      not_found_desc: "The workspace route you requested does not exist. Return to EasyLoan AI Home or your dashboard."
    },
    hi: {
      err_file_too_large: "फ़ाइल 15 MB सीमा से बड़ी है। कृपया छोटी PDF अपलोड करें।",
      err_file_type: "असमर्थित फ़ाइल प्रकार। कृपया PDF, CSV, JSON, TXT, XLSX, PNG या JPG अपलोड करें।",
      err_too_many_files: "एक बार में अधिकतम 5 फ़ाइलें अपलोड की जा सकती हैं।",
      err_rate_limit: "बहुत अधिक अनुरोध। कृपया कुछ सेकंड प्रतीक्षा करें।",
      btn_print_memo: "प्रिंट / PDF सहेजें"
    },
    te: {
      err_file_too_large: "ఫైల్ 15 MB పరిమితిని మించిపోయింది. దయచేసి చిన్న PDF అప్‌లోడ్ చేయండి.",
      err_file_type: "మద్దతు లేని ఫైల్ రకం. దయచేసి PDF, CSV, JSON, TXT, XLSX, PNG లేదా JPG అప్‌లోడ్ చేయండి.",
      err_too_many_files: "ఒకేసారి గరిష్టంగా 5 ఫైళ్లు మాత్రమే అనుమతించబడతాయి.",
      err_rate_limit: "చాలా ఎక్కువ అభ్యర్థనలు. దయచేసి కొద్దిసేపు వేచి ఉండండి.",
      btn_print_memo: "ప్రింట్ / PDF సేవ్"
    },
    ta: {
      err_file_too_large: "கோப்பு 15 MB வரம்பை விட பெரியது. சிறிய PDF பதிவேற்றவும்.",
      err_file_type: "ஆதரிக்கப்படாத கோப்பு வகை. PDF, CSV, JSON, TXT, XLSX, PNG அல்லது JPG பதிவேற்றவும்.",
      err_too_many_files: "ஒருமுறை அதிகபட்சம் 5 கோப்புகள் மட்டுமே அனுமதிக்கப்படும்.",
      err_rate_limit: "அதிக கோரிக்கைகள். சற்று காத்திருந்து மீண்டும் முயற்சிக்கவும்."
    },
    kn: {
      err_file_too_large: "ಫೈಲ್ 15 MB ಮಿತಿಯನ್ನು ಮೀರಿದೆ. ದಯವಿಟ್ಟು ಚಿಕ್ಕ PDF ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
      err_file_type: "ಬೆಂಬಲಿಸದ ಫೈಲ್ ಪ್ರಕಾರ. PDF, CSV, JSON, TXT, XLSX, PNG ಅಥವಾ JPG ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
      err_too_many_files: "ಒಮ್ಮೆ ಗರಿಷ್ಠ 5 ಫೈಲ್‌ಗಳಿಗೆ ಮಾತ್ರ ಅನುಮತಿ ಇದೆ.",
      err_rate_limit: "ಹಲವು ವಿನಂತಿಗಳು. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯ ಕಾಯಿರಿ."
    },
    ml: {
      err_file_too_large: "ഫയൽ 15 MB പരിധി കവിഞ്ഞു. ചെറിയ PDF അപ്‌ലോഡ് ചെയ്യുക.",
      err_file_type: "പിന്തുണയ്ക്കാത്ത ഫയൽ തരം. PDF, CSV, JSON, TXT, XLSX, PNG അല്ലെങ്കിൽ JPG അപ്‌ലോഡ് ചെയ്യുക.",
      err_too_many_files: "പരമാവധി 5 ഫയലുകൾ മാത്രമേ അനുവദിക്കൂ.",
      err_rate_limit: "വളരെയധികം അഭ്യർത്ഥനകൾ. അല്പം കഴിഞ്ഞ് ശ്രമിക്കുക."
    },
    mr: {
      err_file_too_large: "फाइल 15 MB मर्यादेपेक्षा मोठी आहे. कृपया लहान PDF अपलोड करा.",
      err_file_type: "असमर्थित फाइल प्रकार. कृपया PDF, CSV, JSON, TXT, XLSX, PNG किंवा JPG अपलोड करा.",
      err_too_many_files: "एकावेळी कमाल 5 फाइल्स अपलोड करता येतात.",
      err_rate_limit: "खूप जास्त विनंत्या. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा."
    },
    bn: {
      err_file_too_large: "ফাইলটি 15 MB সীমার চেয়ে বড়। অনুগ্রহ করে ছোট PDF আপলোড করুন।",
      err_file_type: "অসমর্থিত ফাইল ধরন। PDF, CSV, JSON, TXT, XLSX, PNG বা JPG আপলোড করুন।",
      err_too_many_files: "একবারে সর্বোচ্চ 5টি ফাইল আপলোড করা যাবে।",
      err_rate_limit: "অনেক বেশি অনুরোধ। অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন।"
    },
    gu: {
      err_file_too_large: "ફાઇલ 15 MB મર્યાદા કરતાં મોટી છે. કૃપા કરીને નાની PDF અપલોડ કરો.",
      err_file_type: "અસમર્થિત ફાઇલ પ્રકાર. PDF, CSV, JSON, TXT, XLSX, PNG અથવા JPG અપલોડ કરો.",
      err_too_many_files: "એક સમયે મહત્તમ 5 ફાઇલોની મંજૂરી છે.",
      err_rate_limit: "ઘણી બધી વિનંતીઓ. કૃપા કરીને થોડી વાર રાહ જુઓ."
    },
    pa: {
      err_file_too_large: "ਫਾਈਲ 15 MB ਸੀਮਾ ਤੋਂ ਵੱਡੀ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਛੋਟੀ PDF ਅਪਲੋਡ ਕਰੋ।",
      err_file_type: "ਅਸਮਰਥਿਤ ਫਾਈਲ ਕਿਸਮ। PDF, CSV, JSON, TXT, XLSX, PNG ਜਾਂ JPG ਅਪਲੋਡ ਕਰੋ।",
      err_too_many_files: "ਇੱਕ ਵਾਰ ਵੱਧ ਤੋਂ ਵੱਧ 5 ਫਾਈਲਾਂ ਦੀ ਇਜਾਜ਼ਤ ਹੈ।",
      err_rate_limit: "ਬਹੁਤ ਜ਼ਿਆਦਾ ਬੇਨਤੀਆਂ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਉਡੀਕ ਕਰੋ।"
    },
    or: {
      err_file_too_large: "ଫାଇଲ୍ 15 MB ସୀମାଠାରୁ ବଡ଼। ଦୟାକରି ଛୋଟ PDF ଅପଲୋଡ୍ କରନ୍ତୁ।",
      err_file_type: "ଅସମର୍ଥିତ ଫାଇଲ୍ ପ୍ରକାର। PDF, CSV, JSON, TXT, XLSX, PNG କିମ୍ବା JPG ଅପଲୋଡ୍ କରନ୍ତୁ।",
      err_too_many_files: "ସର୍ବାଧିକ 5ଟି ଫାଇଲ୍ ଅନୁମୋଦିତ।",
      err_rate_limit: "ଅତ୍ୟଧିକ ଅନୁରୋଧ। ଦୟାକରି କିଛି ସମୟ ଅପେକ୍ଷା କରନ୍ତୁ।"
    },
    as: {
      err_file_too_large: "ফাইলটো 15 MB সীমাতকৈ ডাঙৰ। অনুগ্ৰহ কৰি সৰু PDF আপলোড কৰক।",
      err_file_type: "অসমৰ্থিত ফাইল প্ৰকাৰ। PDF, CSV, JSON, TXT, XLSX, PNG বা JPG আপলোড কৰক।",
      err_too_many_files: "সৰ্বাধিক 5টা ফাইল অনুমোদিত।",
      err_rate_limit: "অত্যাধিক অনুৰোধ। অনুগ্ৰহ কৰি কিছু সময় অপেক্ষা কৰক।"
    },
    ur: {
      err_file_too_large: "فائل 15 MB کی حد سے بڑی ہے۔ براہ کرم چھوٹی PDF اپ لوڈ کریں۔",
      err_file_type: "غیر معاون فائل فارمیٹ۔ براہ کرم PDF, CSV, JSON, TXT, XLSX, PNG یا JPG اپ لوڈ کریں۔",
      err_too_many_files: "زیادہ سے زیادہ 5 فائلیں اپ لوڈ کی جا سکتی ہیں۔",
      err_rate_limit: "بہت زیادہ درخواستیں۔ براہ کرم تھوڑی دیر انتظار کریں۔",
      btn_print_memo: "پرنٹ / PDF محفوظ کریں"
    }
  };
  Object.keys(p6).forEach((code) => {
    window.EASYLOAN_I18N[code] = Object.assign({}, window.EASYLOAN_I18N[code] || {}, p6[code]);
  });
})();


/* Phase 6 OAuth UX — calm inline Google sign-in messages across all 13 Indian languages */
(function () {
  const msgs = {
    en: {
      google_auth_unavailable: "Google sign-in is temporarily unavailable. Please sign in with your email, mobile, or a demo account below.",
      google_auth_failed: "Google sign-in could not be completed. Please try again or use email sign-in.",
      google_signing_in: "Opening Google sign-in..."
    },
    hi: {
      google_auth_unavailable: "Google साइन इन अभी उपलब्ध नहीं है। कृपया ईमेल, मोबाइल या डेमो खाते से साइन इन करें।",
      google_auth_failed: "Google साइन इन पूरा नहीं हो सका। कृपया पुनः प्रयास करें या ईमेल से साइन इन करें।",
      google_signing_in: "Google साइन इन खुल रहा है..."
    },
    te: {
      google_auth_unavailable: "Google సైన్ ఇన్ తాత్కాలికంగా అందుబాటులో లేదు. దయచేసి ఇమెయిల్, మొబైల్ లేదా డెమో ఖాతాతో సైన్ ఇన్ చేయండి.",
      google_auth_failed: "Google సైన్ ఇన్ పూర్తి కాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి లేదా ఇమెయిల్‌తో సైన్ ఇన్ చేయండి.",
      google_signing_in: "Google సైన్ ఇన్ తెరుచుకుంటోంది..."
    },
    ta: {
      google_auth_unavailable: "Google உள்நுழைவு தற்காலிகமாக கிடைக்கவில்லை. மின்னஞ்சல் அல்லது டெமோ கணக்கைப் பயன்படுத்தவும்.",
      google_auth_failed: "Google உள்நுழைவை முடிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்."
    },
    kn: {
      google_auth_unavailable: "Google ಸೈನ್ ಇನ್ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಇಮೇಲ್ ಅಥವಾ ಡೆಮೊ ಖಾತೆ ಬಳಸಿ.",
      google_auth_failed: "Google ಸೈನ್ ಇನ್ ಪೂರ್ಣಗೊಳ್ಳಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
    },
    ml: {
      google_auth_unavailable: "Google സൈൻ ഇൻ താൽക്കാലികമായി ലഭ്യമല്ല. ദയവായി ഇമെയിൽ അല്ലെങ്കിൽ ഡെമോ അക്കൗണ്ട് ഉപയോഗിക്കുക.",
      google_auth_failed: "Google സൈൻ ഇൻ പൂർത്തിയാക്കാനായില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക."
    },
    mr: {
      google_auth_unavailable: "Google साइन इन तात्पुरते उपलब्ध नाही. कृपया ईमेल किंवा डेमो खात्याने साइन इन करा.",
      google_auth_failed: "Google साइन इन पूर्ण झाले नाही. कृपया पुन्हा प्रयत्न करा."
    },
    bn: {
      google_auth_unavailable: "Google সাইন ইন সাময়িকভাবে অনুপলব্ধ। অনুগ্রহ করে ইমেইল বা ডেমো অ্যাকাউন্ট ব্যবহার করুন।",
      google_auth_failed: "Google সাইন ইন সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
    },
    gu: {
      google_auth_unavailable: "Google સાઇન ઇન હાલમાં ઉપલબ્ધ નથી. કૃપા કરીને ઇમેઇલ અથવા ડેમો ખાતાનો ઉપયોગ કરો.",
      google_auth_failed: "Google સાઇન ઇન પૂર્ણ થઈ શક્યું નથી. કૃપા કરીને ફરી પ્રયાસ કરો."
    },
    pa: {
      google_auth_unavailable: "Google ਸਾਈਨ ਇਨ ਅਸਥਾਈ ਤੌਰ 'ਤੇ ਉਪਲਬਧ ਨਹੀਂ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਈਮੇਲ ਜਾਂ ਡੈਮੋ ਖਾਤਾ ਵਰਤੋ।",
      google_auth_failed: "Google ਸਾਈਨ ਇਨ ਪੂਰਾ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।"
    },
    or: {
      google_auth_unavailable: "Google ସାଇନ୍ ଇନ୍ ସାମୟିକ ଭାବେ ଉପଲବ୍ଧ ନାହିଁ। ଦୟାକରି ଇମେଲ୍ କିମ୍ବା ଡେମୋ ଖାତା ବ୍ୟବହାର କରନ୍ତୁ।",
      google_auth_failed: "Google ସାଇନ୍ ଇନ୍ ସମ୍ପୂର୍ଣ୍ଣ ହୋଇପାରିଲା ନାହିଁ। ଦୟାକରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।"
    },
    as: {
      google_auth_unavailable: "Google ছাইন ইন সাময়িকভাৱে অনুপলব্ধ। অনুগ্ৰহ কৰি ইমেইল বা ডেমো একাউণ্ট ব্যৱহাৰ কৰক।",
      google_auth_failed: "Google ছাইন ইন সম্পূৰ্ণ নহ'ল। অনুগ্ৰহ কৰি পুনৰ চেষ্টা কৰক।"
    },
    ur: {
      google_auth_unavailable: "Google سائن ان عارضی طور پر دستیاب نہیں ہے۔ براہ کرم ای میل یا ڈیمو اکاؤنٹ سے سائن ان کریں۔",
      google_auth_failed: "Google سائن ان مکمل نہیں ہو سکا۔ براہ کرم دوبارہ کوشش کریں۔",
      google_signing_in: "Google سائن ان کھل رہا ہے..."
    }
  };
  Object.keys(msgs).forEach((code) => {
    window.EASYLOAN_I18N[code] = Object.assign({}, window.EASYLOAN_I18N[code] || {}, msgs[code]);
  });
})();


/* Phase 8 — Clean consumer copy (zero tech jargon) + Updated role names in all 13 Indian languages */
(function () {
  const updates = {
    en: {
      btn_try_now: "Check My Eligibility",
      btn_demo_owner: "Demo as Business Applicant",
      btn_demo_manager: "Demo as Bank Manager",
      btn_demo_admin: "Demo as Admin",
      role_owner_title: "Business Applicant",
      role_owner_desc: "Upload papers, see your safe loan offer & apply.",
      role_mgr_title: "Bank Manager",
      role_mgr_desc: "Review applications & record decisions.",
      role_admin_title: "Admin",
      role_admin_desc: "Platform overview, reports & export.",
      landing_eyebrow: "Fair Loans · India's Small Businesses",
      hero_headline: "Good shops deserve fair bank loans.",
      hero_sub: "When banks cannot easily verify shop records, owners fall into costly moneylender traps. Upload your statements and get a clear loan readiness score, safe amount, and explanation in your own language.",
      hero_note: "Your papers stay private · ID numbers are always masked · No obligation to apply.",
      beat1_title: "Bank says no. Moneylender charges high.",
      beat1_desc: "Without property collateral, hardworking shopkeepers face rejections, high monthly interest, stockouts, and stress on the whole family.",
      beat2_title: "1. Upload  2. Know Your Score  3. Bank Decides",
      beat2_desc: "Share your bank statement, GST summary, and UPI export. Instantly see your safe loan amount and a simple explanation in your language.",
      beat3_title: "One fair loan brings peace back.",
      beat3_desc: "Comfortable monthly instalments fitted to your real cashflow help you restock shelves, pay suppliers on time, and grow steadily.",
      login_title: "Sign in to EasyLoan AI",
      login_sub: "Access your application or branch desk securely.",
      just_exploring: "Just exploring?",
      demo_accounts_toggle: "Demo accounts (1-click sign in)",
      factors_title: "How Your Score Is Built",
      factors_sub: "Five simple business health checks, each linked to your uploaded page.",
      memo_title: "Summary & Plain-Language Explanation",
      memo_sub: "Clear summary prepared from your verified business figures.",
      tab_owner: "Applicant Explanation",
      nav_admin_analytics: "Overview",
      nav_admin_owners: "Business Applicants",
      admin_no_signup: "Admin uses email + password sign-in only.",
      admin_readonly_note: "Read-only oversight: Admin cannot alter scores or override branch decisions. This view is logged.",
      mode_demo: "Ready",
      mode_live: "Live",
      footer_note: "EasyLoan AI · Fair Loans · Masked IDs · 13 Indian Languages"
    },
    hi: {
      btn_demo_owner: "व्यवसाय आवेदक डेमो",
      btn_demo_manager: "बैंक प्रबंधक डेमो",
      btn_demo_admin: "एडमिन डेमो",
      role_owner_title: "व्यवसाय आवेदक",
      role_mgr_title: "बैंक प्रबंधक",
      role_admin_title: "एडमिन",
      hero_headline: "अच्छी दुकानों को उचित बैंक ऋण मिलना चाहिए।",
      beat1_title: "बैंक का इनकार, साहूकार का ऊँचा ब्याज।",
      beat2_title: "1. कागज़ अपलोड  2. स्कोर जानें  3. बैंक निर्णय",
      beat3_title: "एक सही ऋण से परिवार को राहत।",
      just_exploring: "सिर्फ देख रहे हैं?"
    },
    te: {
      btn_demo_owner: "వ్యాపార దరఖాస్తుదారు డెమో",
      btn_demo_manager: "బ్యాంక్ మేనేజర్ డెమో",
      btn_demo_admin: "అడ్మిన్ డెమో",
      role_owner_title: "వ్యాపార దరఖాస్తుదారు",
      role_mgr_title: "బ్యాంక్ మేనేజర్",
      role_admin_title: "అడ్మిన్",
      hero_headline: "మంచి దుకాణాలకు న్యాయమైన బ్యాంకు రుణాలు అందాలి.",
      beat1_title: "బ్యాంక్ తిరస్కరణ, అధిక వడ్డీ వల.",
      beat2_title: "1. పత్రాలు అప్‌లోడ్  2. స్కోర్ చూడండి  3. బ్యాంక్ నిర్ణయం",
      beat3_title: "ఒక సరైన రుణం, కుటుంబానికి భరోసా.",
      just_exploring: "కేవలం చూస్తున్నారా?"
    },
    ta: { role_owner_title: "வணிக விண்ணப்பதாரர்", role_mgr_title: "வங்கி மேலாளர்", role_admin_title: "நிர்வாகி", btn_demo_owner: "விண்ணப்பதாரர் டெமோ", btn_demo_admin: "நிர்வாகி டெமோ" },
    kn: { role_owner_title: "ವ್ಯಾಪಾರ ಅರ್ಜಿದಾರ", role_mgr_title: "ಬ್ಯಾಂಕ್ ವ್ಯವಸ್ಥಾಪಕ", role_admin_title: "ಆಡ್ಮಿನ್", btn_demo_owner: "ಅರ್ಜಿದಾರ ಡೆಮೊ", btn_demo_admin: "ಆಡ್ಮಿನ್ ಡೆಮೊ" },
    ml: { role_owner_title: "ബിസിനസ്സ് അപേക്ഷകൻ", role_mgr_title: "ബാങ്ക് മാനേജർ", role_admin_title: "അഡ്മിൻ", btn_demo_owner: "അപേക്ഷകൻ ഡെമോ", btn_demo_admin: "അഡ്മിൻ ഡെമോ" },
    mr: { role_owner_title: "व्यवसाय अर्जदार", role_mgr_title: "बँक व्यवस्थापक", role_admin_title: "अॅडमिन", btn_demo_owner: "अर्जदार डेमो", btn_demo_admin: "अॅडमिन डेमो" },
    bn: { role_owner_title: "ব্যবসায়িক আবেদনকারী", role_mgr_title: "ব্যাংক ম্যানেজার", role_admin_title: "অ্যাডমিন", btn_demo_owner: "আবেদনকারী ডেমো", btn_demo_admin: "অ্যাডমিন ডেমো" },
    gu: { role_owner_title: "વ્યવસાય અરજદાર", role_mgr_title: "બેંક મેનેજર", role_admin_title: "એડમિન", btn_demo_owner: "અરજદાર ડેમો", btn_demo_admin: "એડમિન ડેમો" },
    pa: { role_owner_title: "ਕਾਰੋਬਾਰੀ ਬਿਨੈਕਾਰ", role_mgr_title: "ਬੈਂਕ ਮੈਨੇਜਰ", role_admin_title: "ਐਡਮਿਨ", btn_demo_owner: "ਬਿਨੈਕਾਰ ਡੈਮੋ", btn_demo_admin: "ਐਡਮਿਨ ਡੈਮੋ" },
    or: { role_owner_title: "ବ୍ୟବସାୟ ଆବେଦନକାରୀ", role_mgr_title: "ବ୍ୟାଙ୍କ ମ୍ୟାନେଜର", role_admin_title: "ଆଡମିନ୍", btn_demo_owner: "ଆବେଦନକାରୀ ଡେମୋ", btn_demo_admin: "ଆଡମିନ୍ ଡେମୋ" },
    as: { role_owner_title: "ব্যৱসায়িক আবেদনকাৰী", role_mgr_title: "বেংক মেনেজাৰ", role_admin_title: "এডমিন", btn_demo_owner: "আবেদনকাৰী ডেমো", btn_demo_admin: "এডমিন ডেমো" },
    ur: { role_owner_title: "کاروباری درخواست دہندہ", role_mgr_title: "بینک مینیجر", role_admin_title: "ایڈمن", btn_demo_owner: "درخواست دہندہ ڈیمو", btn_demo_admin: "ایڈمن ڈیمو", just_exploring: "صرف دیکھ رہے ہیں؟" }
  };
  Object.keys(updates).forEach((code) => {
    window.EASYLOAN_I18N[code] = Object.assign({}, window.EASYLOAN_I18N[code] || {}, updates[code]);
  });
})();

/* Phase 11.24 — Complete core navigation, hero, KPI, login, upload & memo labels for ALL 13 Indian languages */
(function () {
  const core = {
    hi: {
      grp_overview: "सारांश", grp_management: "प्रबंधन",
      nav_home: "होम", nav_login: "साइन इन", nav_overview: "अवलोकन", nav_my_app: "मेरा आवेदन",
      nav_documents: "दस्तावेज़", nav_samples: "सैंपल पैक", nav_settings: "सेटिंग्स",
      nav_analytics: "एनालिटिक्स", nav_queue: "स्वीकृति कतार", nav_decisions: "निर्णय",
      nav_admin_analytics: "ओवरव्यू", nav_admin_apps: "सभी आवेदन", nav_admin_managers: "बैंक और प्रबंधक",
      nav_admin_owners: "व्यवसाय आवेदक", nav_admin_decisions: "निर्णय और ऑडिट", nav_admin_langs: "13 भाषाएँ",
      btn_try_now: "मेरी पात्रता जांचें", btn_signin: "साइन इन", btn_signout: "साइन आउट",
      btn_download: "PDF डाउनलोड", btn_test_sample: "अपलोड और जांच", btn_export_csv: "CSV निर्यात",
      btn_regen: "फिर से बनाएं", btn_print_memo: "PDF", btn_inspect: "जांचें",
      landing_eyebrow: "उचित ऋण · भारत के छोटे व्यवसाय",
      hero_sub: "जब बैंक दुकान के रिकॉर्ड आसानी से नहीं जांच पाते, तब मालिक महंगे साहूकारों के जाल में फंस जाते हैं। अपने स्टेटमेंट अपलोड करें और अपनी भाषा में सुरक्षित ऋण राशि जानें।",
      hero_note: "आपके कागज़ निजी रहते हैं · ID नंबर हमेशा छुपे रहते हैं · आवेदन करना अनिवार्य नहीं।",
      search_ph: "नाम, शहर, स्थिति खोजें...",
      login_title: "EasyLoan AI में साइन इन करें", login_sub: "अपने आवेदन या शाखा डेस्क तक सुरक्षित पहुंच।",
      login_google: "Google से जारी रखें", tab_signin: "साइन इन", tab_signup: "खाता बनाएं",
      demo_accounts_toggle: "डेमो खाते (1-क्लिक साइन इन)",
      mode_demo: "तैयार", mode_live: "लाइव"
    },
    te: {
      grp_overview: "అవలోకనం", grp_management: "నిర్వహణ",
      nav_home: "హోమ్", nav_login: "సైన్ ఇన్", nav_overview: "అవలోకనం", nav_my_app: "నా దరఖాస్తు",
      nav_documents: "పత్రాలు", nav_samples: "నమూనా పత్రాలు", nav_settings: "సెట్టింగ్స్",
      nav_analytics: "విశ్లేషణ", nav_queue: "ఆమోద క్యూ", nav_decisions: "నిర్ణయాలు",
      nav_admin_analytics: "అవలోకనం", nav_admin_apps: "అన్ని దరఖాస్తులు", nav_admin_managers: "బ్యాంకులు & మేనేజర్లు",
      nav_admin_owners: "వ్యాపార దరఖాస్తుదారులు", nav_admin_decisions: "నిర్ణయాలు & ఆడిట్", nav_admin_langs: "13 భాషలు",
      btn_try_now: "నా అర్హత చూడండి", btn_signin: "సైన్ ఇన్", btn_signout: "సైన్ అవుట్",
      btn_download: "PDF డౌన్‌లోడ్", btn_test_sample: "అప్‌లోడ్ & పరీక్ష", btn_export_csv: "CSV ఎగుమతి",
      btn_regen: "మళ్ళీ రూపొందించు", btn_print_memo: "PDF", btn_inspect: "పరిశీలించు",
      landing_eyebrow: "న్యాయమైన రుణాలు · భారత చిన్న వ్యాపారాలు",
      hero_sub: "బ్యాంకులు దుకాణం రికార్డులను సులభంగా పరిశీలించలేకపోతే యజమానులు అధిక వడ్డీ వలలో పడతారు. మీ స్టేట్‌మెంట్లు అప్‌లోడ్ చేసి సురక్షిత రుణ మొత్తం మీ భాషలోనే తెలుసుకోండి.",
      hero_note: "మీ పత్రాలు సురక్షితం · ID నంబర్లు మాస్క్ చేయబడతాయి · దరఖాస్తు చేయడం తప్పనిసరి కాదు.",
      search_ph: "పేరు, నగరం, స్థితి వెతకండి...",
      login_title: "EasyLoan AI లో సైన్ ఇన్ చేయండి", login_sub: "మీ దరఖాస్తు లేదా బ్రాంచ్ డెస్క్‌కు సురక్షితంగా లాగిన్ అవ్వండి.",
      login_google: "Google తో కొనసాగండి", tab_signin: "సైన్ ఇన్", tab_signup: "ఖాతా సృష్టించండి",
      demo_accounts_toggle: "డెమో ఖాతాలు (1-క్లిక్ సైన్ ఇన్)",
      mode_demo: "సిద్ధం", mode_live: "లైవ్"
    },
    ta: {
      grp_overview: "கண்ணோட்டம்", grp_management: "மேலாண்மை",
      nav_home: "முகப்பு", nav_login: "உள்நுழைக", nav_overview: "கண்ணோட்டம்", nav_my_app: "என் விண்ணப்பம்",
      nav_documents: "ஆவணங்கள்", nav_samples: "மாதிரி ஆவணங்கள்", nav_settings: "அமைப்புகள்",
      nav_analytics: "பகுப்பாய்வு", nav_queue: "ஒப்புதல் வரிசை", nav_decisions: "முடிவுகள்",
      nav_admin_analytics: "கண்ணோட்டம்", nav_admin_apps: "அனைத்து விண்ணப்பங்கள்", nav_admin_managers: "வங்கிகள் & மேலாளர்கள்",
      nav_admin_owners: "வணிக விண்ணப்பதாரர்கள்", nav_admin_decisions: "முடிவுகள் & தணிக்கை", nav_admin_langs: "13 மொழிகள்",
      btn_try_now: "தகுதியைச் சரிபார்க்க", btn_signin: "உள்நுழைக", btn_signout: "வெளியேறு",
      btn_demo_manager: "வங்கி மேலாளர் டெமோ", btn_download: "PDF பதிவிறக்கு", btn_test_sample: "பதிவேற்று & சோதி",
      btn_export_csv: "CSV ஏற்றுமதி", btn_regen: "மீண்டும் உருவாக்கு", btn_print_memo: "PDF", btn_inspect: "ஆய்வு",
      btn_choose: "கோப்பைத் தேர்ந்தெடு", btn_analyze: "பிரித்தெடுத்து மதிப்பிடு", btn_submit: "வங்கிக்குச் சமர்ப்பி",
      btn_approve: "ஒப்புதல்", btn_hold: "நிறுத்தி வை", btn_reject: "நிராகரி",
      kpi_score: "கடன் மதிப்பெண்", kpi_loan: "பாதுகாப்பான கடன்", kpi_docs: "ஆவணத் தயார்நிலை", kpi_status: "நிலை",
      tab_owner: "விண்ணப்பதாரர் விளக்கம்", tab_officer: "அதிகாரி குறிப்பு",
      landing_eyebrow: "நியாயமான கடன்கள் · இந்தியச் சிறு வணிகங்கள்",
      hero_sub: "உங்கள் வங்கி அறிக்கைகளைப் பதிவேற்றி பாதுகாப்பான கடன் தொகை மற்றும் விளக்கத்தை உங்கள் மொழியிலேயே உடனே பெறுங்கள்.",
      hero_note: "உங்கள் ஆவணங்கள் தனிப்பட்டவை · ID எண்கள் மறைக்கப்பட்டிருக்கும்.",
      search_ph: "பெயர், நகரம், நிலை தேடுக...", login_title: "EasyLoan AI உள்நுழைவு", login_google: "Google மூலம் தொடரவும்",
      tab_signin: "உள்நுழைக", tab_signup: "கணக்கு தொடங்கு", just_exploring: "பார்க்க மட்டும் செய்கிறீர்களா?",
      demo_accounts_toggle: "டெமோ கணக்குகள்", mode_demo: "தயார்", mode_live: "நேரலை"
    },
    kn: {
      grp_overview: "ಅವಲೋಕನ", grp_management: "ನಿರ್ವಹಣೆ",
      nav_home: "ಮುಖಪುಟ", nav_login: "ಸೈನ್ ಇನ್", nav_overview: "ಅವಲೋಕನ", nav_my_app: "ನನ್ನ ಅರ್ಜಿ",
      nav_documents: "ದಾಖಲೆಗಳು", nav_samples: "ಮಾದರಿ ಪತ್ರಗಳು", nav_settings: "ಸೆಟ್ಟಿಂಗ್ಸ್",
      nav_analytics: "ವಿಶ್ಲೇಷಣೆ", nav_queue: "ಅನುಮೋದನೆ ಸರತಿ", nav_decisions: "ನಿರ್ಧಾರಗಳು",
      nav_admin_analytics: "ಅವಲೋಕನ", nav_admin_apps: "ಎಲ್ಲಾ ಅರ್ಜಿಗಳು", nav_admin_managers: "ಬ್ಯಾಂಕುಗಳು & ಮ್ಯಾನೇಜರ್",
      nav_admin_owners: "ವ್ಯಾಪಾರ ಅರ್ಜಿದಾರರು", nav_admin_decisions: "ನಿರ್ಧಾರಗಳು & ಆಡಿಟ್", nav_admin_langs: "13 ಭಾಷೆಗಳು",
      btn_try_now: "ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ", btn_signin: "ಸೈನ್ ಇನ್", btn_signout: "ಸೈನ್ ಔಟ್",
      btn_demo_manager: "ಬ್ಯಾಂಕ್ ವ್ಯವಸ್ಥಾಪಕ ಡೆಮೊ", btn_download: "PDF ಡೌನ್‌ಲೋಡ್", btn_test_sample: "ಅಪ್‌ಲೋಡ್ & ಪರೀಕ್ಷೆ",
      btn_export_csv: "CSV ರಫ್ತು", btn_regen: "ಮತ್ತೆ ರಚಿಸಿ", btn_print_memo: "PDF", btn_inspect: "ಪರಿಶೀಲಿಸಿ",
      btn_choose: "ಫೈಲ್ ಆಯ್ಕೆ", btn_analyze: "ವಿಶ್ಲೇಷಿಸಿ & ಅಂಕ", btn_submit: "ಬ್ಯಾಂಕ್‌ಗೆ ಸಲ್ಲಿಸಿ",
      btn_approve: "ಅನುಮೋದಿಸಿ", btn_hold: "ತಡೆಹಿಡಿಯಿರಿ", btn_reject: "ತಿರಸ್ಕರಿಸಿ",
      kpi_score: "ಕ್ರೆಡಿಟ್ ಸ್ಕೋರ್", kpi_loan: "ಸುರಕ್ಷಿತ ಸಾಲ", kpi_docs: "ದಾಖಲೆ ಸಿದ್ಧತೆ", kpi_status: "ಸ್ಥಿತಿ",
      tab_owner: "ಅರ್ಜಿದಾರರ ವಿವರಣೆ", tab_officer: "ಅಧಿಕಾರಿ ಟಿಪ್ಪಣಿ",
      landing_eyebrow: "ನ್ಯಾಯಯುತ ಸಾಲಗಳು · ಭಾರತದ ಸಣ್ಣ ವ್ಯಾಪಾರಗಳು",
      hero_sub: "ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಸ್ಟೇಟ್‌ಮೆಂಟ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಸುರಕ್ಷಿತ ಸಾಲದ ಮೊತ್ತ ಮತ್ತು ವಿವರಣೆಯನ್ನು ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲೇ ಪಡೆಯಿರಿ.",
      hero_note: "ನಿಮ್ಮ ದಾಖಲೆಗಳು ಸುರಕ್ಷಿತ · ID ಸಂಖ್ಯೆಗಳು ಮರೆಮಾಡಲ್ಪಡುತ್ತವೆ.",
      search_ph: "ಹೆಸರು, ನಗರ, ಸ್ಥಿತಿ ಹುಡುಕಿ...", login_title: "EasyLoan AI ಸೈನ್ ಇನ್", login_google: "Google ಮೂಲಕ ಮುಂದುವರಿಯಿರಿ",
      tab_signin: "ಸೈನ್ ಇನ್", tab_signup: "ಖಾತೆ ತೆರೆಯಿರಿ", just_exploring: "ಸುಮ್ಮನೆ ನೋಡುತ್ತಿದ್ದೀರಾ?",
      demo_accounts_toggle: "ಡೆಮೊ ಖಾತೆಗಳು", mode_demo: "ಸಿದ್ಧ", mode_live: "ಲೈವ್"
    },
    ml: {
      grp_overview: "അവലോകനം", grp_management: "മാനേജ്മെന്റ്",
      nav_home: "ഹോം", nav_login: "സൈൻ ഇൻ", nav_overview: "അവലോകനം", nav_my_app: "എന്റെ അപേക്ഷ",
      nav_documents: "രേഖകൾ", nav_samples: "മാതൃകാ രേഖകൾ", nav_settings: "ക്രമീകരണങ്ങൾ",
      nav_analytics: "അനലിറ്റിക്സ്", nav_queue: "അംഗീകാര നിര", nav_decisions: "തീരുമാനങ്ങൾ",
      nav_admin_analytics: "അവലോകനം", nav_admin_apps: "എല്ലാ അപേക്ഷകളും", nav_admin_managers: "ബാങ്കുകളും മാനേജർമാരും",
      nav_admin_owners: "ബിസിനസ്സ് അപേക്ഷകർ", nav_admin_decisions: "തീരുമാനങ്ങളും ഓഡിറ്റും", nav_admin_langs: "13 ഭാഷകൾ",
      btn_try_now: "യോഗ്യത പരിശോധിക്കുക", btn_signin: "സൈൻ ഇൻ", btn_signout: "സൈൻ ഔട്ട്",
      btn_demo_manager: "ബാങ്ക് മാനേജർ ഡെമോ", btn_download: "PDF ഡൗൺലോഡ്", btn_test_sample: "അപ്‌ലോഡ് & പരിശോധന",
      btn_export_csv: "CSV കയറ്റുമതി", btn_print_memo: "PDF", btn_inspect: "പരിശോധിക്കുക",
      kpi_score: "ക്രെഡിറ്റ് സ്കോർ", kpi_loan: "സുരക്ഷിത വായ്പ", kpi_docs: "രേഖാ സജ്ജത", kpi_status: "നില",
      tab_owner: "അപേക്ഷകനുള്ള വിശദീകരണം", tab_officer: "ഓഫീസർ കുറിപ്പ്",
      search_ph: "പേര്, നഗരം, നില തിരയുക...", login_title: "EasyLoan AI സൈൻ ഇൻ", login_google: "Google വഴി തുടരുക",
      tab_signin: "സൈൻ ഇൻ", tab_signup: "അക്കൗണ്ട് ഉണ്ടാക്കുക", just_exploring: "വെറുതെ നോക്കുകയാണോ?",
      mode_demo: "തയ്യാർ", mode_live: "ലൈവ്"
    },
    mr: {
      grp_overview: "आढावा", grp_management: "व्यवस्थापन",
      nav_home: "होम", nav_login: "साइन इन", nav_overview: "आढावा", nav_my_app: "माझा अर्ज",
      nav_documents: "कागदपत्रे", nav_samples: "नमुना पॅक", nav_settings: "सेटिंग्ज",
      nav_analytics: "विश्लेषण", nav_queue: "मंजुरी रांग", nav_decisions: "निर्णय",
      nav_admin_analytics: "आढावा", nav_admin_apps: "सर्व अर्ज", nav_admin_managers: "बँका आणि व्यवस्थापक",
      nav_admin_owners: "व्यवसाय अर्जदार", nav_admin_decisions: "निर्णय व ऑडिट", nav_admin_langs: "13 भाषा",
      btn_try_now: "पात्रता तपासा", btn_signin: "साइन इन", btn_signout: "साइन आउट",
      btn_demo_manager: "बँक व्यवस्थापक डेमो", btn_download: "PDF डाउनलोड", btn_test_sample: "अपलोड व तपासणी",
      btn_export_csv: "CSV निर्यात", btn_print_memo: "PDF", btn_inspect: "तपासा",
      kpi_score: "क्रेडिट स्कोअर", kpi_loan: "सुरक्षित कर्ज", kpi_docs: "कागदपत्र तयारी", kpi_status: "स्थिती",
      tab_owner: "अर्जदारासाठी स्पष्टीकरण", tab_officer: "अधिकारी टीप",
      search_ph: "नाव, शहर, स्थिती शोधा...", login_title: "EasyLoan AI मध्ये साइन इन करा", login_google: "Google ने सुरू ठेवा",
      tab_signin: "साइन इन", tab_signup: "खाते तयार करा", just_exploring: "फक्त पाहत आहात?",
      mode_demo: "तयार", mode_live: "लाईव्ह"
    },
    bn: {
      grp_overview: "সংক্ষিপ্ত বিবরণ", grp_management: "ব্যবস্থাপনা",
      nav_home: "হোম", nav_login: "সাইন ইন", nav_overview: "সংক্ষিপ্ত বিবরণ", nav_my_app: "আমার আবেদন",
      nav_documents: "নথিপত্র", nav_samples: "নমুনা প্যাক", nav_settings: "সেটিংস",
      nav_analytics: "বিশ্লেষণ", nav_queue: "অনুমোদনের সারি", nav_decisions: "সিদ্ধান্ত",
      nav_admin_analytics: "সংক্ষিপ্ত বিবরণ", nav_admin_apps: "সব আবেদন", nav_admin_managers: "ব্যাংক ও ম্যানেজার",
      nav_admin_owners: "ব্যবসায়িক আবেদনকারী", nav_admin_decisions: "সিদ্ধান্ত ও অডিট", nav_admin_langs: "13টি ভাষা",
      btn_try_now: "যোগ্যতা যাচাই করুন", btn_signin: "সাইন ইন", btn_signout: "সাইন আউট",
      btn_demo_manager: "ব্যাংক ম্যানেজার ডেমো", btn_download: "PDF ডাউনলোড", btn_test_sample: "আপলোড ও পরীক্ষা",
      btn_export_csv: "CSV এক্সপোর্ট", btn_print_memo: "PDF", btn_inspect: "দেখুন",
      kpi_score: "ক্রেডিট স্কোর", kpi_loan: "নিরাপদ ঋণ", kpi_docs: "নথি প্রস্তুতি", kpi_status: "অবস্থা",
      tab_owner: "আবেদনকারীর ব্যাখ্যা", tab_officer: "অফিসার নোট",
      search_ph: "নাম, শহর, অবস্থা খুঁজুন...", login_title: "EasyLoan AI সাইন ইন", login_google: "Google দিয়ে চালিয়ে যান",
      tab_signin: "সাইন ইন", tab_signup: "অ্যাকাউন্ট তৈরি করুন", just_exploring: "শুধু দেখছেন?",
      mode_demo: "প্রস্তুত", mode_live: "লাইভ"
    },
    gu: {
      grp_overview: "વિહંગાવલોકન", grp_management: "વ્યવસ્થાપન",
      nav_home: "હોમ", nav_login: "સાઇન ઇન", nav_overview: "વિહંગાવલોકન", nav_my_app: "મારી અરજી",
      nav_documents: "દસ્તાવેજો", nav_samples: "નમૂના પેક", nav_settings: "સેટિંગ્સ",
      nav_analytics: "વિશ્લેષણ", nav_queue: "મંજૂરી કતાર", nav_decisions: "નિર્ણયો",
      nav_admin_analytics: "વિહંગાવલોકન", nav_admin_apps: "બધી અરજીઓ", nav_admin_managers: "બેંકો અને મેનેજર",
      nav_admin_owners: "વ્યવસાય અરજદારો", nav_admin_decisions: "નિર્ણય અને ઓડિટ", nav_admin_langs: "13 ભાષાઓ",
      btn_try_now: "પાત્રતા તપાસો", btn_signin: "સાઇન ઇન", btn_signout: "સાઇન આઉટ",
      btn_demo_manager: "બેંક મેનેજર ડેમો", btn_download: "PDF ડાઉનલોડ", btn_test_sample: "અપલોડ અને તપાસ",
      btn_export_csv: "CSV નિકાસ", btn_print_memo: "PDF", btn_inspect: "તપાસો",
      kpi_score: "ક્રેડિટ સ્કોર", kpi_loan: "સુરક્ષિત લોન", kpi_docs: "દસ્તાવેજ તૈયારી", kpi_status: "સ્થિતિ",
      tab_owner: "અરજદાર સમજૂતી", tab_officer: "અધિકારી નોંધ",
      search_ph: "નામ, શહેર, સ્થિતિ શોધો...", login_title: "EasyLoan AI સાઇન ઇન", login_google: "Google સાથે ચાલુ રાખો",
      tab_signin: "સાઇન ઇન", tab_signup: "ખાતું બનાવો", just_exploring: "માત્ર જોઈ રહ્યા છો?",
      mode_demo: "તૈયાર", mode_live: "લાઇવ"
    },
    pa: {
      grp_overview: "ਸੰਖੇਪ ਜਾਣਕਾਰੀ", grp_management: "ਪ੍ਰਬੰਧਨ",
      nav_home: "ਹੋਮ", nav_login: "ਸਾਈਨ ਇਨ", nav_overview: "ਸੰਖੇਪ", nav_my_app: "ਮੇਰੀ ਅਰਜ਼ੀ",
      nav_documents: "ਦਸਤਾਵੇਜ਼", nav_samples: "ਨਮੂਨਾ ਪੈਕ", nav_settings: "ਸੈਟਿੰਗਜ਼",
      nav_analytics: "ਵਿਸ਼ਲੇਸ਼ਣ", nav_queue: "ਮਨਜ਼ੂਰੀ ਕਤਾਰ", nav_decisions: "ਫੈਸਲੇ",
      nav_admin_analytics: "ਸੰਖੇਪ", nav_admin_apps: "ਸਾਰੀਆਂ ਅਰਜ਼ੀਆਂ", nav_admin_managers: "ਬੈਂਕ ਅਤੇ ਮੈਨੇਜਰ",
      nav_admin_owners: "ਕਾਰੋਬਾਰੀ ਬਿਨੈਕਾਰ", nav_admin_decisions: "ਫੈਸਲੇ ਤੇ ਆਡਿਟ", nav_admin_langs: "13 ਭਾਸ਼ਾਵਾਂ",
      btn_try_now: "ਯੋਗਤਾ ਜਾਂਚੋ", btn_signin: "ਸਾਈਨ ਇਨ", btn_signout: "ਸਾਈਨ ਆਊਟ",
      btn_demo_manager: "ਬੈਂਕ ਮੈਨੇਜਰ ਡੈਮੋ", btn_download: "PDF ਡਾਊਨਲੋਡ", btn_test_sample: "ਅੱਪਲੋਡ ਤੇ ਜਾਂਚ",
      btn_export_csv: "CSV ਐਕਸਪੋਰਟ", btn_print_memo: "PDF", btn_inspect: "ਜਾਂਚੋ",
      kpi_score: "ਕ੍ਰੈਡਿਟ ਸਕੋਰ", kpi_loan: "ਸੁਰੱਖਿਅਤ ਕਰਜ਼ਾ", kpi_docs: "ਦਸਤਾਵੇਜ਼ ਤਿਆਰੀ", kpi_status: "ਸਥਿਤੀ",
      tab_owner: "ਬਿਨੈਕਾਰ ਵਿਆਖਿਆ", tab_officer: "ਅਧਿਕਾਰੀ ਨੋਟ",
      search_ph: "ਨਾਮ, ਸ਼ਹਿਰ, ਸਥਿਤੀ ਖੋਜੋ...", login_title: "EasyLoan AI ਸਾਈਨ ਇਨ", login_google: "Google ਨਾਲ ਜਾਰੀ ਰੱਖੋ",
      tab_signin: "ਸਾਈਨ ਇਨ", tab_signup: "ਖਾਤਾ ਬਣਾਓ", just_exploring: "ਸਿਰਫ਼ ਵੇਖ ਰਹੇ ਹੋ?",
      mode_demo: "ਤਿਆਰ", mode_live: "ਲਾਈਵ"
    },
    or: {
      grp_overview: "ସାରାଂଶ", grp_management: "ପରିଚାଳନା",
      nav_home: "ହୋମ୍", nav_login: "ସାଇନ୍ ଇନ୍", nav_overview: "ସାରାଂଶ", nav_my_app: "ମୋ ଆବେଦନ",
      nav_documents: "ଦସ୍ତାବିଜ୍", nav_samples: "ନମୁନା ପ୍ୟାକ୍", nav_settings: "ସେଟିଂସ୍",
      nav_analytics: "ବିଶ୍ଳେଷଣ", nav_queue: "ଅନୁମୋଦନ କ୍ରମ", nav_decisions: "ନିଷ୍ପତ୍ତି",
      nav_admin_analytics: "ସାରାଂଶ", nav_admin_apps: "ସମସ୍ତ ଆବେଦନ", nav_admin_managers: "ବ୍ୟାଙ୍କ ଓ ମ୍ୟାନେଜର",
      nav_admin_owners: "ବ୍ୟବସାୟ ଆବେଦନକାରୀ", nav_admin_decisions: "ନିଷ୍ପତ୍ତି ଓ ଅଡିଟ୍", nav_admin_langs: "13 ଭାଷା",
      btn_try_now: "ଯୋଗ୍ୟତା ଯାଞ୍ଚ କରନ୍ତୁ", btn_signin: "ସାଇନ୍ ଇନ୍", btn_signout: "ସାଇନ୍ ଆଉଟ୍",
      btn_demo_manager: "ବ୍ୟାଙ୍କ ମ୍ୟାନେଜର ଡେମୋ", btn_download: "PDF ଡାଉନଲୋଡ୍", btn_test_sample: "ଅପଲୋଡ୍ ଓ ପରୀକ୍ଷା",
      btn_export_csv: "CSV ରପ୍ତାନି", btn_print_memo: "PDF", btn_inspect: "ଯାଞ୍ଚ କରନ୍ତୁ",
      kpi_score: "କ୍ରେଡିଟ୍ ସ୍କୋର୍", kpi_loan: "ସୁରକ୍ଷିତ ଋଣ", kpi_docs: "ଦସ୍ତାବିଜ୍ ପ୍ରସ୍ତୁତି", kpi_status: "ସ୍ଥିତି",
      tab_owner: "ଆବେଦନକାରୀ ବ୍ୟାଖ୍ୟା", tab_officer: "ଅଧିକାରୀ ନୋଟ୍",
      search_ph: "ନାମ, ସହର, ସ୍ଥିତି ଖୋଜନ୍ତୁ...", login_title: "EasyLoan AI ସାଇନ୍ ଇନ୍", login_google: "Google ସହ ଆଗକୁ ବଢ଼ନ୍ତୁ",
      tab_signin: "ସାଇନ୍ ଇନ୍", tab_signup: "ଆକାଉଣ୍ଟ ଖୋଲନ୍ତୁ", just_exploring: "କେବଳ ଦେଖୁଛନ୍ତି?",
      mode_demo: "ପ୍ରସ୍ତୁତ", mode_live: "ଲାଇଭ୍"
    },
    as: {
      grp_overview: "সাৰাংশ", grp_management: "পৰিচালনা",
      nav_home: "হোম", nav_login: "ছাইন ইন", nav_overview: "সাৰাংশ", nav_my_app: "মোৰ আবেদন",
      nav_documents: "নথিপত্ৰ", nav_samples: "নমুনা পেক", nav_settings: "ছেটিংছ",
      nav_analytics: "বিশ্লেষণ", nav_queue: "অনুমোদন শাৰী", nav_decisions: "সিদ্ধান্ত",
      nav_admin_analytics: "সাৰাংশ", nav_admin_apps: "সকলো আবেদন", nav_admin_managers: "বেংক আৰু মেনেজাৰ",
      nav_admin_owners: "ব্যৱসায়িক আবেদনকাৰী", nav_admin_decisions: "সিদ্ধান্ত আৰু অডিট", nav_admin_langs: "13 টা ভাষা",
      btn_try_now: "যোগ্যতা পৰীক্ষা কৰক", btn_signin: "ছাইন ইন", btn_signout: "ছাইন আউট",
      btn_demo_manager: "বেংক মেনেজাৰ ডেমো", btn_download: "PDF ডাউনলোড", btn_test_sample: "আপলোড আৰু পৰীক্ষা",
      btn_export_csv: "CSV এক্সপোৰ্ট", btn_print_memo: "PDF", btn_inspect: "চাওক",
      kpi_score: "ক্ৰেডিট স্ক'ৰ", kpi_loan: "নিৰাপদ ঋণ", kpi_docs: "নথি প্ৰস্তুতি", kpi_status: "অৱস্থা",
      tab_owner: "আবেদনকাৰীৰ বাখ্যা", tab_officer: "বিষয়াৰ টোকা",
      search_ph: "নাম, চহৰ, অৱস্থা বিচাৰক...", login_title: "EasyLoan AI ছাইন ইন", login_google: "Google ৰে আগবাঢ়ক",
      tab_signin: "ছাইন ইন", tab_signup: "একাউণ্ট বনাওক", just_exploring: "কেৱল চাই আছে নেকি?",
      mode_demo: "প্ৰস্তুত", mode_live: "লাইভ"
    },
    ur: {
      grp_overview: "جائزہ", grp_management: "انتظام",
      nav_home: "ہوم", nav_login: "سائن ان", nav_overview: "جائزہ", nav_my_app: "میری درخواست",
      nav_documents: "دستاویزات", nav_samples: "نمونہ پیک", nav_settings: "ترتیبات",
      nav_analytics: "تجزیات", nav_queue: "منظوری کی قطار", nav_decisions: "فیصلے",
      nav_admin_analytics: "جائزہ", nav_admin_apps: "تمام درخواستیں", nav_admin_managers: "بینک اور مینیجر",
      nav_admin_owners: "کاروباری درخواست دہندگان", nav_admin_decisions: "فیصلے اور آڈٹ", nav_admin_langs: "13 زبانیں",
      btn_try_now: "اہلیت جانچیں", btn_signin: "سائن ان", btn_signout: "سائن آؤٹ",
      btn_download: "PDF ڈاؤن لوڈ", btn_test_sample: "اپ لوڈ اور ٹیسٹ", btn_export_csv: "CSV برآمد",
      btn_regen: "دوبارہ بنائیں", btn_print_memo: "PDF", btn_inspect: "معائنہ کریں",
      btn_choose: "فائل منتخب کریں", btn_analyze: "اسکور نکالیں", btn_submit: "بینک کو بھیجیں",
      btn_approve: "منظور", btn_hold: "روکیں", btn_reject: "مسترد",
      tab_owner: "درخواست دہندہ کی وضاحت", tab_officer: "افسر کا نوٹ",
      search_ph: "نام، شہر، حیثیت تلاش کریں...", login_title: "EasyLoan AI میں سائن ان کریں", login_google: "Google کے ساتھ جاری رکھیں",
      tab_signin: "سائن ان", tab_signup: "اکاؤنٹ بنائیں", demo_accounts_toggle: "ڈیمو اکاؤنٹس",
      mode_demo: "تیار", mode_live: "لائیو"
    }
  };
  Object.keys(core).forEach((code) => {
    window.EASYLOAN_I18N[code] = Object.assign({}, window.EASYLOAN_I18N[code] || {}, core[code]);
  });

  // Phase 11.26: Add Portfolio, Help & FAQ, and clean status labels across all 13 languages
  const p1126 = {
    en: { nav_help: "Help & FAQ", nav_portfolio: "Portfolio", status_pending: "Pending Review", status_approved: "Approved", status_conditional: "Conditional", status_hold: "Hold", status_rejected: "Rejected", status_admin_viewed: "Admin Viewed" },
    hi: { nav_help: "सहायता व प्रश्न", nav_portfolio: "पोर्टफोलियो", status_pending: "समीक्षाधीन", status_approved: "स्वीकृत", status_conditional: "सशर्त", status_hold: "रोका गया", status_rejected: "अस्वीकृत", status_admin_viewed: "एडमिन द्वारा देखा गया" },
    te: { nav_help: "సహాయం & ప్రశ్నలు", nav_portfolio: "పోర్ట్‌ఫోలియో", status_pending: "సమీక్షలో ఉంది", status_approved: "ఆమోదించబడింది", status_conditional: "షరతులతో", status_hold: "నిలిపివేయబడింది", status_rejected: "తిరస్కరించబడింది", status_admin_viewed: "అడ్మిన్ చూసారు" },
    ta: { nav_help: "உதவி & கேள்விகள்", nav_portfolio: "போர்ட்ஃபோலியோ", status_pending: "பரிசீலனையில்", status_approved: "ஒப்புதல்", status_conditional: "நிபந்தனையுடன்", status_hold: "நிறுத்திவைப்பு", status_rejected: "நிராகரிப்பு", status_admin_viewed: "நிர்வாகி பார்த்தார்" },
    kn: { nav_help: "ಸಹಾಯ & ಪ್ರಶ್ನೆಗಳು", nav_portfolio: "ಪೋರ್ಟ್‌ಫೋಲಿಯೊ", status_pending: "ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ", status_approved: "ಅನುಮೋದನೆ", status_conditional: "ಷರತ್ತುಬದ್ಧ", status_hold: "ತಡೆಹಿಡಿಯಲಾಗಿದೆ", status_rejected: "ತಿರಸ್ಕರಿಸಲಾಗಿದೆ", status_admin_viewed: "ಅಡ್ಮಿನ್ ವೀಕ್ಷಿಸಿದ್ದಾರೆ" },
    ml: { nav_help: "സഹായം & ചോദ്യങ്ങൾ", nav_portfolio: "പോർട്ട്‌ഫോളിയോ", status_pending: "പരിഗണനയിൽ", status_approved: "അംഗീകരിച്ചു", status_conditional: "നിബന്ധനയോടെ", status_hold: "തടഞ്ഞുവെച്ചു", status_rejected: "നിരസിച്ചു", status_admin_viewed: "അഡ്മിൻ കണ്ടു" },
    mr: { nav_help: "मदत व प्रश्न", nav_portfolio: "पोर्टफोलिओ", status_pending: "पुनरावलोकनाधीन", status_approved: "मंजूर", status_conditional: "सशर्त", status_hold: "थांबवले", status_rejected: "नाकारले", status_admin_viewed: "प्रशासकाने पाहिले" },
    bn: { nav_help: "সহায়তা ও প্রশ্ন", nav_portfolio: "পোর্টফোলিও", status_pending: "পর্যালোচনাধীন", status_approved: "অনুমোদিত", status_conditional: "শর্তসাপেক্ষ", status_hold: "স্থগিত", status_rejected: "প্রত্যাখ্যাত", status_admin_viewed: "অ্যাডমিন দেখেছেন" },
    gu: { nav_help: "મદદ અને પ્રશ્નો", nav_portfolio: "પોર્ટફોલિયો", status_pending: "સમીક્ષા હેઠળ", status_approved: "મંજૂર", status_conditional: "શરતી", status_hold: "રોકેલું", status_rejected: "નામંજૂર", status_admin_viewed: "એડમિને જોયું" },
    pa: { nav_help: "ਮਦਦ ਤੇ ਸਵਾਲ", nav_portfolio: "ਪੋਰਟਫੋਲੀਓ", status_pending: "ਸਮੀਖਿਆ ਅਧੀਨ", status_approved: "ਮਨਜ਼ੂਰ", status_conditional: "ਸ਼ਰਤਾਂ ਨਾਲ", status_hold: "ਰੋਕਿਆ ਗਿਆ", status_rejected: "ਰੱਦ", status_admin_viewed: "ਐਡਮਿਨ ਨੇ ਵੇਖਿਆ" },
    or: { nav_help: "ସହାୟତା ଓ ପ୍ରଶ୍ନ", nav_portfolio: "ପୋର୍ଟଫୋଲିଓ", status_pending: "ସମୀକ୍ଷାଧୀନ", status_approved: "ଅନୁମୋଦିତ", status_conditional: "ସର୍ତ୍ତମୂଳକ", status_hold: "ରୋକାଯାଇଛି", status_rejected: "ପ୍ରତ୍ୟାଖ୍ୟାନ", status_admin_viewed: "ଆଡମିନ୍ ଦେଖିଛନ୍ତି" },
    as: { nav_help: "সহায় আৰু প্ৰশ্ন", nav_portfolio: "প'ৰ্টফলিঅ'", status_pending: "পৰ্যালোচনাধীন", status_approved: "অনুমোদিত", status_conditional: "চৰ্তসাপেক্ষ", status_hold: "স্থগিত", status_rejected: "নাকচ", status_admin_viewed: "এডমিনে চালে" },
    ur: { nav_help: "مدد اور سوالات", nav_portfolio: "پورٹ فولیو", status_pending: "زیر جائزہ", status_approved: "منظور شدہ", status_conditional: "مشروط", status_hold: "روکا گیا", status_rejected: "مسترد", status_admin_viewed: "ایڈمن نے دیکھا" },
  };
  Object.keys(p1126).forEach((code) => {
    window.EASYLOAN_I18N[code] = Object.assign({}, window.EASYLOAN_I18N[code] || {}, p1126[code]);
  });
})();
