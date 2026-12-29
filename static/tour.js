/* EasyLoan AI — Phase 11.38 Detailed Multi-Tab Interactive Product Tour
 * Role-aware spotlight walkthrough spanning every screen & tab for:
 * Business Applicant (14 steps), Bank Manager (11 steps), and Admin (12 steps).
 * Plain language only — zero technical jargon, smooth window.scrollTo, prefers-reduced-motion safe.
 */
(function () {
  const STORAGE_PREFIX = 'easyloan_tour_v3_done::';

  const ROLE_ORDER = ['owner', 'manager', 'admin'];

  const CHAPTER_META = {
    owner: { num: 1, short: 'Business', label: 'Business Applicant' },
    manager: { num: 2, short: 'Bank Manager', label: 'Bank Manager' },
    admin: { num: 3, short: 'Admin', label: 'Admin' },
  };

  const ROLE_BADGE = {
    owner: 'Part 1/3 · Business Applicant',
    manager: 'Part 2/3 · Bank Manager',
    admin: 'Part 3/3 · Admin',
  };

  const ROLE_STEPS = {
    owner: [
      {
        subTab: 'overview',
        section: 'Overview · Welcome',
        title: 'Welcome to the Complete 3-User Product Tour',
        icon: 'sparkles',
        target: null,
        desc: 'This full walkthrough takes you seamlessly through ALL 3 portals — 1. Business Applicant → 2. Bank Manager → 3. Admin — and automatically restores your own signed-in account when finished.',
        bullets: [
          'Part 1 — Business Applicant (14 steps): upload, score, ? hints, charts, EMI simulator, docs & samples.',
          'Part 2 — Bank Manager (11 steps): analytics, queue filters, inspection drawer, A4 PDF & audit log.',
          'Part 3 — Admin (12 steps): 1,00,000+ applications, directories, governance audit & 13 heritage languages.',
          'Jump to any user role anytime using the 3-role chapter bar above.',
        ],
        tip: 'Your original account is safely remembered and automatically restored whenever you finish, skip, or close the tour.',
      },
      {
        subTab: 'overview',
        section: 'Overview · Navigation',
        title: 'Workspace Identity & Sidebar Navigation',
        icon: 'layout-dashboard',
        targets: ['.sidebar-profile', '.sidebar .side-nav', '.mobile-nav'],
        desc: 'Your left sidebar stays pinned while you scroll so every screen is one click away. At the top of the sidebar you can confirm your active business name, owner photo, and role badge.',
        bullets: [
          'Overview: upload statements, inspect scores, charts, What-If EMI simulator, and summary.',
          'My Application: track your active and submitted bank file status timeline.',
          'Documents: inspect your 7-item KYC checklist with last-4 ID masking.',
          'Sample Packs, Help & Settings: download practice PDFs, read FAQs, or update preferences.',
        ],
        tip: 'On mobile screens, the same primary screens appear cleanly along the bottom navigation bar.',
      },
      {
        subTab: 'overview',
        section: 'Overview · Top Bar',
        title: '13 Indian Languages, Search (⌘K) & Account Menu',
        icon: 'languages',
        targets: ['.topbar-right'],
        desc: 'Personalise your reading language, jump anywhere fast with search, check notifications, replay this guided tour, or switch accounts from the top bar.',
        bullets: [
          'Language picker supports 13 Indian languages including Telugu, Hindi, Tamil, and Urdu (right-to-left).',
          'Notifications bell alerts you about verification holds and application updates.',
          'Tour pill replays this complete walkthrough whenever you want a refresher.',
          'Top-right avatar opens account settings, quick role switching, and Sign Out.',
        ],
        tip: 'All numbers stay in crisp Latin digits (0–9) even when reading in regional scripts so amounts are always easy to read.',
      },
      {
        subTab: 'overview',
        section: 'Overview · Action Center',
        title: 'Greeting Banner & Next Best Action Card',
        icon: 'store',
        targets: ['.owner-hero-row', '.welcome-banner'],
        desc: 'Your hero row shows your active shop name, current credit score band, safe working-capital offer, and a tailored Next Best Action card highlighting the fastest way to strengthen your score.',
        bullets: [
          'Click Upload new statement to jump directly to the statement drop zone.',
          'Click Track Application to view submitted bank review milestones.',
          'Next Best Action estimates potential score gain and shows your masked GSTIN status.',
        ],
        tip: 'Whenever you switch sample businesses, your greeting, avatar, score, charts, and masked IDs update together as one consistent identity.',
      },
      {
        subTab: 'overview',
        section: 'Overview · Document Upload',
        title: 'Upload Bank, GST & UPI Statements',
        icon: 'upload',
        targets: ['#uploadZone', '#ownerUploadSlot'],
        desc: 'Drag and drop (or browse for) your PDF, CSV, JSON, or text statements here. You can attach multiple documents at once before analysing.',
        bullets: [
          'Include your 6-month bank statement, GST return summary, and UPI settlement export.',
          'Click Extract & Score to watch the live 3-step verification progress screen.',
          'Extracted figures appear cleanly as labelled rows with exact source document pages.',
        ],
        tip: 'If GST sales and bank deposits differ by more than 25%, the file is gently paused for a verification check — a flag to confirm records, never blame.',
      },
      {
        subTab: 'overview',
        section: 'Overview · Sample Preview',
        title: '5 Built-In Sample Shops (One-Click Preview)',
        icon: 'folder-open',
        targets: ['#ownerDemoSlot'],
        desc: 'Not ready to upload real shop statements yet? Click any of the 5 sample businesses to explore how EasyLoan AI evaluates different cashflow patterns and risk levels.',
        bullets: [
          'Sri Lakshmi Kirana (88/100): Low Risk · Rs 14.9 lakh over 36 months.',
          'Ananya Textiles (68/100) & City Mobile Accessories (64/100): Medium Risk · 24 months.',
          'Ravi Traders (41/100): High Risk · Rs 80,000 over 18 months.',
          'QuickDeals Wholesale (62/100 · HOLD): 44% GST vs bank deposit gap paused for check.',
        ],
        tip: 'Try switching from Sri Lakshmi Kirana to QuickDeals Wholesale to watch the safe offer pause immediately and explain why clearly.',
      },
      {
        subTab: 'overview',
        section: 'Overview · Scorecards & Hints',
        title: '4 KPI Scorecards & ? Calculation Hints',
        icon: 'gauge',
        targets: ['.pastel-kpi-4'],
        hintDemo: true,
        desc: 'These 4 colour-coded cards summarise your complete financial snapshot: Credit Score (0–100), Safe Loan Amount, Verified Monthly Surplus, and Document Readiness %.',
        bullets: [
          'Credit Score sums 5 verified areas: Cashflow, Repayment, Customers, Discipline & Doc Check.',
          'Safe Loan Amount stays comfortably inside your verified monthly surplus at 14% p.a.',
          'Document Readiness tracks how many of the 7 recommended KYC records are complete.',
        ],
        tip: 'Look for the circular ? badge in the top corner of every KPI and chart card — click it anytime to see exact values evaluated and how it is calculated.',
      },
      {
        subTab: 'overview',
        section: 'Overview · Analytics Charts',
        title: '5-Factor Composition, 6m Cashflow & Peer Radar',
        icon: 'bar-chart-3',
        targets: ['#ownerChartsSlot .grid-12'],
        skipIfMissing: true,
        desc: 'Go beyond a single number with visual breakdowns comparing your business health against typical shops in your same sector.',
        bullets: [
          'Score Composition Donut shows how each of the 5 areas adds up to your exact total score.',
          'Monthly Inflow vs Outflow bars plot your verified 6-month cashflow trend.',
          'Factor Comparison & 5-Axis Radar highlight strengths and areas worth improving first.',
        ],
        tip: 'Every factor row cites the exact document page where its figures were verified so both you and your bank officer share one transparent view.',
      },
      {
        subTab: 'overview',
        section: 'Overview · Comfort Simulator',
        title: 'What-If EMI Comfort Simulator',
        icon: 'wallet',
        targets: ['.emi-gauge-box', '#ownerChartsSlot .p7-slider'],
        skipIfMissing: true,
        desc: 'Test different loan amounts and repayment periods before applying so your monthly instalment always feels comfortable for your business.',
        bullets: [
          'Drag the loan amount slider to preview instant monthly EMI updates.',
          'Switch smoothly between 18, 24, and 36-month tenure tabs.',
          'Watch the comfort gauge move across Safe, Balanced, and Stretch zones.',
        ],
        tip: 'Keeping your monthly EMI comfortably below your verified surplus helps protect your shop during slower seasonal months.',
      },
      {
        subTab: 'overview',
        section: 'Overview · Summary & Submit',
        title: 'Multilingual Summary, A4 PDF & Submit to Bank',
        icon: 'clipboard-check',
        targets: ['#ownerSubmitBtn', '.memo-box'],
        desc: 'Read a clear, plain-language explanation of your offer in your own language — or switch to the Loan Officer memo tab to see the formal bank-ready note.',
        bullets: [
          'Switch instantly among English, Telugu, Hindi, Tamil, Urdu (RTL), and more.',
          'Click Print / PDF to preview and download a clean A4 summary report.',
          'Add an optional note and click Submit to Bank to send your file to the branch queue.',
        ],
        tip: 'Your score never approves or rejects you automatically — a real Bank Manager always reviews your submitted documents and signs the final decision.',
      },
      {
        subTab: 'application',
        section: 'My Application · Tracking',
        title: 'My Application & Live Status Timeline',
        icon: 'clock',
        targets: ['#shellMain .card', '#shellMain .empty-box'],
        desc: 'This screen shows only your active business summary and every step your submitted loan file has moved through at the bank branch.',
        bullets: [
          'Review your active business score, risk band, offer amount, and document readiness.',
          'Follow every milestone from submission to verification hold, approval, or rejection.',
          'Click Refresh anytime to pull the latest officer notes and timestamps.',
        ],
        tip: 'If no file is submitted yet for the selected business, jump back to Overview to review your summary and submit it in one click.',
      },
      {
        subTab: 'documents',
        section: 'Documents · KYC Checklist',
        title: '7-Document KYC Checklist & Last-4 Masking',
        icon: 'file-text',
        targets: ['#shellMain .card'],
        desc: 'See the exact status of all 7 recommended small-business documents, what is still missing, and how each item contributes to your Documentation score.',
        bullets: [
          'Covers PAN, GST Registration, Udyam, 6-Month Bank Statement, ITR, Address Proof & Shop Licence.',
          'Every sensitive ID number is automatically masked so only the last 4 characters appear.',
          'Use the Impact / Missing column to see which single upload unlocks the most points.',
        ],
        tip: 'Never include account passwords, ATM PINs, or one-time login codes inside any uploaded document.',
      },
      {
        subTab: 'samples',
        section: 'Sample Packs · Practice PDFs',
        title: 'Downloadable Sample Document Packs',
        icon: 'folder-open',
        targets: ['#shellMain .sample-3', '#shellMain .card'],
        desc: 'Download realistic practice PDF packs matching all 5 demo businesses plus Kaveri Agro — or test any pack straight inside the dashboard with one click.',
        bullets: [
          'Click Download to inspect realistic Indian bank, GST, and UPI statement formats.',
          'Click Test Sample to run the pack directly and reproduce its exact verified score.',
          'Every sample page is clearly marked as an illustrative demonstration document.',
        ],
        tip: 'Use QuickDeals Wholesale sample pack to see how a 44% GST–bank gap triggers a calm, friendly verification hold.',
      },
      {
        subTab: 'help',
        section: 'Help & Settings · Wrap-Up',
        title: 'Help, FAQ, Settings & Replay Anytime',
        icon: 'help-circle',
        targets: ['#helpStartTourBtn', '#shellMain .faq-list', '#tourReplayBtn'],
        desc: 'Whenever you have a question about HOLD flags, privacy masking, or loan sizing, open Help & FAQ — and visit Settings anytime to manage language or account preferences.',
        bullets: [
          'Expand any FAQ item for straight, jargon-free answers tailored to applicants.',
          'Check desk hours and last-4 privacy protections in the assistance panel.',
          'Click Start Product Tour here (or Tour in the top bar) to replay this full guide.',
        ],
        tip: 'Next up: click Continue to Bank Manager → to tour Part 2 (the full Bank Manager credit desk)!',
      },
    ],

    manager: [
      {
        subTab: 'analytics',
        section: 'Analytics · Welcome',
        title: 'Welcome to the Branch Credit Desk',
        icon: 'landmark',
        target: null,
        desc: 'This complete walkthrough covers every screen in your Bank Manager workspace — from portfolio analytics and held alerts to multi-filter queue review, inspection drawers, and audit-ready decisions.',
        bullets: [
          'Spot pending files and GST–bank verification holds (>25% gap) in seconds.',
          'Filter 1,00,000+ indexed applications smoothly by date preset, status, language, or score band.',
          'Inspect document page citations, masked IDs, and A4 PDF credit memos before deciding.',
          'Every Approve, Hold, or Reject action writes a permanent timestamped audit entry.',
        ],
        tip: 'Use Next / Back, clickable dots, or Arrow keys to move through every tab automatically.',
      },
      {
        subTab: 'analytics',
        section: 'Analytics · Navigation',
        title: 'Branch Navigation & Live Held Badge',
        icon: 'layout-dashboard',
        targets: ['.sidebar .side-nav', '.mobile-nav'],
        desc: 'Your sticky sidebar gives instant access to every branch credit workflow while keeping your active officer name, bank, and branch visible.',
        bullets: [
          'Analytics: branch KPIs, status mix, 6m/YTD volume, priority file, and recent feed.',
          'Approval Queue: live held-count badge shows files awaiting GST–bank verification.',
          'Portfolio: sector approval rates and balanced portfolio risk profile.',
          'Decisions, Help & Settings: full audit history, officer FAQs, and preferences.',
        ],
        tip: 'The top-right Tour pill lets you replay this full multi-tab guide anytime.',
      },
      {
        subTab: 'analytics',
        section: 'Analytics · Action Center',
        title: "Branch Summary & Today's Priority File",
        icon: 'alert-triangle',
        targets: ['.insight-card', '.welcome-banner'],
        desc: "Your top banner highlights active pending counts and held verification alerts, paired with Today's Priority File so your most urgent review is always one click away.",
        bullets: [
          'Click Review Held Alerts to jump straight into the Approval Queue.',
          'Click Refresh Queue to pull the latest live applicant submissions.',
          "Click Inspect on Today's Priority File to open its full credit drawer immediately.",
        ],
        tip: 'A GST–bank mismatch above 25% is a verification flag to request missing bills or alternate accounts — never proof of fraud.',
      },
      {
        subTab: 'analytics',
        section: 'Analytics · KPIs & Hints',
        title: '4 Branch KPIs & ? Calculation Hints',
        icon: 'gauge',
        targets: ['.pastel-kpi-4'],
        hintDemo: true,
        desc: 'Monitor your branch credit desk health across Pending Review, Approved This Month, Held for Verification, and Average Decision Time (SLA).',
        bullets: [
          'Sparklines show recent trend momentum alongside clear percentage badges.',
          'Average Decision Time measures hours from submission to final officer decision.',
          'Held count reflects live files plus indexed portfolio applications needing verification.',
        ],
        tip: 'Click the circular ? button on any KPI or analytics card to open its full values-evaluated and calculation breakdown pop-up.',
      },
      {
        subTab: 'analytics',
        section: 'Analytics · Charts & Trends',
        title: 'Queue Status Donut & 6m / YTD Volume Trends',
        icon: 'bar-chart-3',
        targets: ['#shellMain .donut-wrap', '#shellMain .grid-12:nth-of-type(2)'],
        skipIfMissing: true,
        desc: 'Track how incoming loan files split across Approved, Conditional, Pending, Held, and Rejected buckets alongside monthly turnaround trends.',
        bullets: [
          'Status Donut displays exact counts and shares matching the Oversight Admin view.',
          'Toggle 6m / YTD pills to compare recent momentum against the full year.',
          'Horizontal bars and 5-axis radar highlight sector risk balance across your portfolio.',
        ],
        tip: 'Hover any card to focus on it, or click its ? hint badge for the exact calculation formula.',
      },
      {
        subTab: 'analytics',
        section: 'Analytics · Feed & Timeline',
        title: 'Recent Submissions & Decision Timeline',
        icon: 'activity',
        targets: ['#shellMain .feed-item', '#shellMain .timeline'],
        skipIfMissing: true,
        desc: 'Review the latest submitted businesses and recent branch officer actions directly from your overview screen.',
        bullets: [
          'Click any row in Recent Applications Feed to open its full Inspection Drawer.',
          'Warning triangle icons call out files currently held for GST–bank verification.',
          'Decision Timeline lists recent Approve, Hold, and Reject actions with IST timestamps.',
        ],
        tip: 'Keep an eye on score chips: green for Low Risk (75+), amber for Medium/High (40–74), and red for HOLD or <40.',
      },
      {
        subTab: 'queue',
        section: 'Approval Queue · Filtering',
        title: 'Approval Queue, Date Presets & Multi-Filters',
        icon: 'calendar',
        targets: ['#shellMain .date-filter-bar', '#shellMain .table-toolbar'],
        desc: 'Slice smoothly across 1,00,000+ indexed and live applications with instant preset pills, calendar dates, search, and risk filters — no extra Apply button required.',
        bullets: [
          'Preset pills: All, Today (IST), 7d, 30d, 90d, and YTD glide smoothly as you click.',
          'Combine custom From → To calendar dates with instant live search by business or city.',
          'Filter by Status, any of 13 Languages, Score Band, or Mismatch >25% checkbox.',
        ],
        tip: 'Use the Mismatch >25% checkbox to isolate every GST–bank verification hold in one click.',
      },
      {
        subTab: 'queue',
        section: 'Approval Queue · Review Drawer',
        title: 'Inspecting Files, A4 PDF & Recording Decisions',
        icon: 'clipboard-check',
        targets: ['#mqResults', '#shellMain .table-wrap'],
        desc: 'Results load 25 records per page with fast cursor pagination so scrolling stays smooth at full scale.',
        bullets: [
          'Click Inspect on any row to open the sliding detail drawer with 3 tabs: Factors, Documents & Credit Memo.',
          'Check exact source-page citations and masked last-4 IDs (PAN, GSTIN, Udyam).',
          'Preview or download the glossy A4 Executive PDF report right from the drawer header.',
          'Record Approve, Hold, or Reject with a clear reason — logged permanently in Decisions.',
        ],
        tip: 'Never worry about double-clicking: duplicate submissions are safely prevented with one-click protection.',
      },
      {
        subTab: 'portfolio',
        section: 'Portfolio · Risk Mix',
        title: 'Sector Portfolio Risk & Approval Rates',
        icon: 'building-2',
        targets: ['#shellMain .pastel-kpi-4', '#shellMain .grid-12'],
        desc: 'Step back from individual files to inspect your overall branch portfolio health, eligible lending value, and approval performance by business sector.',
        bullets: [
          'Review Portfolio Value, Average Score, SLA Turnaround, and Held Files together.',
          'Approval Rate by Business Type compares Kirana, Textiles, Retail, Agro & more.',
          '5-Axis Portfolio Risk Profile spots weak documentation or repayment trends early.',
        ],
        tip: 'Jump back to Approval Queue anytime using the top-right button when you notice rising holds in a sector.',
      },
      {
        subTab: 'decisions',
        section: 'Decisions · Audit Trail',
        title: 'Immutable Decisions Audit Log',
        icon: 'shield-check',
        targets: ['#decResults', '#shellMain .card'],
        desc: 'Every Approve, Hold, Reject, and oversight inspection is recorded here in a clean, fixed-column audit table with formatted IST timestamps.',
        bullets: [
          'Filter audit entries seamlessly using the same preset pills and calendar date bar.',
          'Review action chip, score at decision, officer name, and capped reason preview.',
          'Hover any reason text to read the full tooltip note without breaking table alignment.',
        ],
        tip: 'Audit entries are deduplicated automatically so repeated inspections never clutter your compliance log.',
      },
      {
        subTab: 'help',
        section: 'Help & Search · Wrap-Up',
        title: 'Officer Help, ⌘K Search, Settings & Replay',
        icon: 'help-circle',
        targets: ['#helpStartTourBtn', '#tourReplayBtn', '#topbarSearch'],
        desc: 'Use Help & FAQ for quick policy reminders on HOLD rules, 14% p.a. sizing, and ID masking. Visit Settings to switch languages or manage your session.',
        bullets: [
          'Press ⌘K anywhere to search across applications, cities, and partner banks.',
          'Click Notifications in the top bar for live GST–bank verification alert summaries.',
          'Click Start Product Tour here (or Tour in the top bar) to replay this full guide.',
        ],
        tip: 'Next up: click Continue to Admin → to tour Part 3 (Platform Oversight across 1,00,000+ applications)!',
      },
    ],

    admin: [
      {
        subTab: 'analytics',
        section: 'Platform Analytics · Welcome',
        title: 'Welcome to Platform Oversight',
        icon: 'shield-check',
        target: null,
        desc: 'This complete guided walkthrough tours every single Admin screen — across 10,000+ registered users, 25 partner banks, 1,00,000+ indexed applications, audit trails, and 13 Indian heritage language previews.',
        bullets: [
          'Monitor platform KPIs, regional volumes, and status distributions with read-only integrity.',
          'Inspect any application, manager, or owner record — every view is logged for governance.',
          'Export portfolio snapshots as CSV and preview A4 executive credit reports.',
          'Admins cannot alter credit scores, keeping underwriting fair and transparent.',
        ],
        tip: 'Use Next / Back, clickable dots, or Arrow keys to glide smoothly through all 8 Admin tabs.',
      },
      {
        subTab: 'analytics',
        section: 'Platform Analytics · Navigation',
        title: 'Overview & Management Navigation',
        icon: 'layout-dashboard',
        targets: ['.sidebar .side-nav', '.mobile-nav'],
        desc: 'Your sidebar separates daily Oversight Analytics from Governance & Management tools, with a live held-applications badge on All Applications.',
        bullets: [
          'Overview: Platform Analytics, All Applications, Banks & Managers, and Business Applicants.',
          'Management: Decisions & Audit, Sample Packs, 13 Languages, and Settings.',
          'Sidebar stays fixed while you scroll so jumping between screens is always effortless.',
        ],
        tip: 'You can always replay this complete walkthrough using the Tour button in the top bar.',
      },
      {
        subTab: 'analytics',
        section: 'Platform Analytics · KPIs & Hints',
        title: 'Platform KPIs & ? Calculation Hints',
        icon: 'gauge',
        targets: ['.pastel-kpi-4'],
        hintDemo: true,
        desc: 'Track Total Applications, Active Users (10K), Recommended Portfolio Value (Indian Crore grouping), and Held GST–Bank Verifications at a glance.',
        bullets: [
          'Active Users spans Business Applicants, Bank Managers, and Oversight Admin accounts.',
          'Portfolio Value sums eligible non-held recommended loan offers in Crores.',
          'Held count highlights files paused above the 25% GST–bank deposit gap threshold.',
        ],
        tip: 'Click the circular ? button on any KPI or analytics card to inspect the exact values evaluated and calculation logic.',
      },
      {
        subTab: 'analytics',
        section: 'Platform Analytics · Charts & CSV',
        title: 'Portfolio Charts, Regional Volume & Export CSV',
        icon: 'download',
        targets: ['#adminExportCsvBtn', '#shellMain .donut-wrap'],
        desc: 'Explore balanced status breakdowns, 6m / YTD underwriting trends, state approval rates, and sector performance — then export clean reporting data anytime.',
        bullets: [
          'Status Donut stays reconciled with the Bank Manager dashboard count-for-count.',
          'Monthly bars let you switch smoothly between 6m and YTD views.',
          'Click Export CSV to download a live spreadsheet snapshot of applications.',
        ],
        tip: 'Use Browse All Apps next to Export CSV to jump straight into searchable records.',
      },
      {
        subTab: 'applications',
        section: 'All Applications · Filters & Dates',
        title: '1,00,000+ Applications & Instant Date Filtering',
        icon: 'calendar',
        targets: ['#shellMain .date-filter-bar', '#shellMain .table-toolbar'],
        desc: 'Filter smoothly across the full indexed portfolio and live submissions with zero flickering or manual Apply button.',
        bullets: [
          'Click All, Today (IST), 7d, 30d, 90d, or YTD pills for smooth sliding date filtering.',
          'Pick custom From → To calendar dates or clear them instantly with the × button.',
          'Combine live search with Status and Language dropdowns to pinpoint exact records.',
        ],
        tip: 'All tables use fixed column widths so rows never jump vertically while filters update.',
      },
      {
        subTab: 'applications',
        section: 'All Applications · Oversight Drawer',
        title: 'Read-Only Inspection Drawer & A4 Executive PDF',
        icon: 'clipboard-check',
        targets: ['#adminAppsResults', '#shellMain .table-wrap'],
        desc: 'Inspect any application in full detail — factors, document citations, masked IDs, multilingual memos, and audit timeline — without altering branch scores.',
        bullets: [
          'Click Inspect on any row to slide open the 3-tab oversight drawer.',
          'Every admin inspection writes a transparent, deduplicated audit entry automatically.',
          'Open the A4 PDF modal to review or download a polished executive credit summary.',
        ],
        tip: 'Pagination fetches 25 records per page so navigating large portfolios stays fast.',
      },
      {
        subTab: 'managers',
        section: 'Banks & Managers · Directory',
        title: 'Banks & Managers Directory (25 Partner Banks)',
        icon: 'landmark',
        targets: ['#adminMgrsResults', '#adminMgrsSearchInp'],
        desc: 'Search across partner bank officers, branches, employee IDs, decision volumes, and approval rates on the fly.',
        bullets: [
          'Type any manager name, bank, or branch to filter results instantly as you type.',
          'Compare decisions count and approval rate chips across participating branches.',
          'Personal email addresses are automatically masked for privacy protection.',
        ],
        tip: 'Use Prev 25 / Next 25 below the table to browse the full 1,400+ officer directory.',
      },
      {
        subTab: 'owners',
        section: 'Business Applicants · Directory',
        title: 'Business Applicants Directory & ID Masking',
        icon: 'users',
        targets: ['#adminOwnersResults', '#adminOwnersSearchInp'],
        desc: 'Browse registered small business applicants across India with automatic privacy masking on sensitive business identifiers.',
        bullets: [
          'Type any owner name, shop name, or city to filter the directory live.',
          'GSTIN and Udyam numbers are always masked to show only the last 4 characters.',
          'Language chips show each business owner’s preferred communication script.',
        ],
        tip: 'Email masking protects personal providers while keeping clearly synthetic demo domains readable.',
      },
      {
        subTab: 'decisions',
        section: 'Decisions & Audit · Governance',
        title: 'Decisions & Governance Audit Trail',
        icon: 'shield-check',
        targets: ['#decResults', '#shellMain .card'],
        desc: 'Track platform-wide compliance events — branch approvals, verification holds, rejections, and admin read-only oversight views — in one immutable table.',
        bullets: [
          'Filter smoothly by Today (IST), 7d, 30d, 90d, YTD, or custom date range.',
          'Inspect application ID, action badge, score at decision, officer reason, and actor.',
          'Timestamps display neatly in local IST format with no line wrapping.',
        ],
        tip: 'Click Refresh anytime to pull the latest newly logged decisions and oversight views.',
      },
      {
        subTab: 'samples',
        section: 'Sample Packs · Verification',
        title: 'Sample Document Verification Packs',
        icon: 'folder-open',
        targets: ['#shellMain .sample-3'],
        desc: 'Access all 6 downloadable synthetic sample PDF packs used to verify scoring consistency, GST–bank hold logic, and end-to-end document extraction.',
        bullets: [
          'Download any business pack to inspect realistic Indian banking, GST, and UPI pages.',
          'Verify expected scores (88, 68, 64, 41, 62 HELD, and 92 Kaveri Agro) anytime.',
          'Every page carries a clear illustrative demonstration footer.',
        ],
        tip: 'Great for live walkthroughs, reviewer training, and confirming document-to-score accuracy.',
      },
      {
        subTab: 'languages',
        section: 'Languages · 13 Indian Scripts',
        title: '13 Indian Heritage Language Monument Cards',
        icon: 'globe',
        targets: ['#shellMain .lang-monument-grid'],
        desc: 'Explore all 13 supported Indian languages — each displayed with a pastel heritage monument illustration, application count, and instant UI preview button.',
        bullets: [
          'Includes English, Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese, and Urdu (RTL).',
          'Click Preview UI on any card to switch the live interface into that script immediately.',
          'Application counts reflect real distribution across the indexed portfolio.',
        ],
        tip: 'Try Urdu to preview automatic right-to-left layout flipping across the dashboard.',
      },
      {
        subTab: 'settings',
        section: 'Settings · Wrap-Up',
        title: 'Platform Settings, ⌘K Search & Replay Anytime',
        icon: 'settings',
        targets: ['#shellMain .grid-2', '#tourReplayBtn'],
        desc: 'Manage your oversight account profile, default interface language, and quick role switching — or press ⌘K anytime for global search across the entire platform.',
        bullets: [
          'Top-right avatar lets you switch between Business Applicant, Bank Manager, and Admin.',
          'Global ⌘K search finds applications, owners, and banks from any tab.',
          'Click the Tour pill in the top bar anytime to replay this complete 12-step guide.',
        ],
        tip: 'Click Finish Full Tour below to complete all 3 portals and return cleanly to your own signed-in account.',
      },
    ],
  };

  let bridge = null;

  let state = {
    open: false,
    roleKey: 'owner',
    user: null,
    steps: [],
    index: 0,
    stepSeq: 0,
    sessionSnapshot: null,
    pendingTimer: null,
    rafId: null,
    layerEl: null,
    spotlightEl: null,
    dimFullEl: null,
    cardEl: null,
    lastTarget: null,
    keyHandler: null,
    posHandler: null,
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function reducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function storageKey(user) {
    const id = (user && (user.uid || user.email)) || 'guest';
    return `${STORAGE_PREFIX}all::${String(id).toLowerCase()}`;
  }

  const GLOBAL_DONE_KEY = 'easyloan_tour_v2_done';

  function hasCompleted(_roleKey, user) {
    try {
      return window.localStorage.getItem(GLOBAL_DONE_KEY) === '1'
        || window.localStorage.getItem(storageKey(user)) === '1';
    } catch (_) {
      return false;
    }
  }

  function markCompleted(_roleKey, user) {
    try {
      window.localStorage.setItem(GLOBAL_DONE_KEY, '1');
      window.localStorage.setItem(storageKey(user), '1');
    } catch (_) {
      /* ignore private mode errors */
    }
  }

  function reset(_roleKey, user) {
    try {
      if (user) window.localStorage.removeItem(storageKey(user));
      else {
        const keys = [];
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i);
          if (k && k.startsWith(STORAGE_PREFIX)) keys.push(k);
        }
        keys.forEach((k) => window.localStorage.removeItem(k));
      }
    } catch (_) {
      /* ignore */
    }
  }

  function registerBridge(b) {
    bridge = b || null;
  }

  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const cs = window.getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity || 1) > 0;
  }

  function findTarget(step) {
    if (!step) return null;
    const list = step.targets || (step.target ? [step.target] : []);
    for (let i = 0; i < list.length; i++) {
      const el = document.querySelector(list[i]);
      if (isVisible(el)) return el;
    }
    return null;
  }

  function buildUnifiedPlaylist() {
    return ROLE_ORDER.flatMap((role) =>
      (ROLE_STEPS[role] || []).map((s, idx, arr) => ({
        ...s,
        role,
        roleIndex: idx,
        roleTotal: arr.length,
      }))
    );
  }

  function firstIndexForRole(role) {
    return state.steps.findIndex((s) => s.role === role);
  }

  function ensureLayer() {
    if (state.layerEl && document.body.contains(state.layerEl)) return state.layerEl;
    const layer = document.createElement('div');
    layer.id = 'tourLayer';
    layer.className = 'tour-layer';
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'true');
    layer.setAttribute('aria-labelledby', 'tourTitle');
    layer.innerHTML = `
      <div class="tour-dim-full" id="tourDimFull"></div>
      <div class="tour-spotlight" id="tourSpotlight"></div>
      <div class="tour-card" id="tourCard"></div>`;
    document.body.appendChild(layer);
    state.layerEl = layer;
    state.dimFullEl = layer.querySelector('#tourDimFull');
    state.spotlightEl = layer.querySelector('#tourSpotlight');
    state.cardEl = layer.querySelector('#tourCard');

    layer.addEventListener('click', (ev) => {
      if (ev.target === layer || ev.target === state.dimFullEl) close(true, true);
    });
    return layer;
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function clearHintPulses() {
    document.querySelectorAll('.tour-hint-pulse').forEach((el) => el.classList.remove('tour-hint-pulse'));
  }

  function applyHintPulses(active) {
    clearHintPulses();
    if (!active) return;
    document.querySelectorAll('.pastel-kpi-4 .card-hint-btn').forEach((el) => {
      if (isVisible(el)) el.classList.add('tour-hint-pulse');
    });
  }

  function isInsideFixedAncestor(el) {
    let cur = el;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      try {
        const pos = window.getComputedStyle(cur).position;
        if (pos === 'fixed' || pos === 'sticky') return true;
      } catch (_) {
        break;
      }
      cur = cur.parentElement;
    }
    return false;
  }

  function rectsOverlap(a, b) {
    return !(
      a.left + a.width <= b.left ||
      b.left + b.width <= a.left ||
      a.top + a.height <= b.top ||
      b.top + b.height <= a.top
    );
  }

  function computeNonOverlappingLayout(rect, cardW, cardH, vw, vh) {
    const pad = 12;
    const gap = 14;
    const edge = 6;
    const minSpot = 24;

    const cw = Math.max(200, Math.min(cardW, vw - pad * 2));
    const ch = Math.max(120, Math.min(cardH, vh - pad * 2));

    const ringPad = rect.width < 34 ? 8 : 6;
    let sl = clamp(rect.left - ringPad, edge, Math.max(edge, vw - edge - minSpot));
    let st = clamp(rect.top - ringPad, edge, Math.max(edge, vh - edge - minSpot));
    let sw = Math.max(minSpot, Math.min(vw - sl - edge, rect.right + ringPad - sl));
    let sh = Math.max(minSpot, Math.min(vh - st - edge, rect.bottom + ringPad - st));

    const tryCandidate = (cx, cy) => {
      const card = {
        left: clamp(cx, pad, Math.max(pad, vw - cw - pad)),
        top: clamp(cy, pad, Math.max(pad, vh - ch - pad)),
        width: cw,
        height: ch,
      };
      const spot = { left: sl, top: st, width: sw, height: sh };
      return rectsOverlap(card, spot) ? null : { spot, card };
    };

    const preferRight = sh > vh * 0.45 && sw < vw * 0.5;
    const order = preferRight
      ? ['right', 'below', 'above', 'left']
      : ['below', 'above', 'right', 'left'];

    for (let i = 0; i < order.length; i++) {
      const dir = order[i];
      let res = null;
      if (dir === 'right' && sl + sw + gap + cw + pad <= vw) {
        res = tryCandidate(sl + sw + gap, st);
      } else if (dir === 'below' && st + sh + gap + ch + pad <= vh) {
        res = tryCandidate(sl + (sw - cw) / 2, st + sh + gap);
      } else if (dir === 'above' && st - gap - ch >= pad) {
        res = tryCandidate(sl + (sw - cw) / 2, st - gap - ch);
      } else if (dir === 'left' && sl - gap - cw >= pad) {
        res = tryCandidate(sl - gap - cw, st);
      }
      if (res) return res;
    }

    // Fallback for giant full-width tall targets (25-row tables, chart grids, language grids)
    const availBelow = vh - st - gap - ch - pad;
    const availAbove = (st + sh) - pad - ch - gap;

    if (availBelow >= 64 || availBelow >= availAbove) {
      const maxSpotH = Math.max(minSpot, vh - pad - ch - gap - edge);
      sh = Math.max(minSpot, Math.min(sh, maxSpotH));
      if (st + sh + gap + ch + pad > vh) {
        st = Math.max(edge, vh - ch - pad - gap - sh);
      }
      const cy = clamp(st + sh + gap, pad, Math.max(pad, vh - ch - pad));
      const cx = clamp(sl + (sw - cw) / 2, pad, Math.max(pad, vw - cw - pad));
      return {
        spot: { left: sl, top: st, width: sw, height: sh },
        card: { left: cx, top: cy, width: cw, height: ch },
      };
    }

    const cy = pad;
    const newSt = Math.min(vh - edge - minSpot, Math.max(st, cy + ch + gap));
    const maxSpotH = Math.max(minSpot, vh - edge - newSt);
    return {
      spot: { left: sl, top: newSt, width: sw, height: Math.max(minSpot, Math.min(sh, maxSpotH)) },
      card: {
        left: clamp(sl + (sw - cw) / 2, pad, Math.max(pad, vw - cw - pad)),
        top: cy,
        width: cw,
        height: ch,
      },
    };
  }

  function scrollTargetForClearPlacement(el, cardH) {
    if (!el || isInsideFixedAncestor(el)) return;
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const topbarSafe = 78;
    const gap = 14;
    const pad = 12;
    const estCardH = Math.min(cardH || 320, Math.max(180, vh - 180));
    const fitsBelow = r.top >= topbarSafe && r.bottom + gap + estCardH + pad <= vh;
    const fitsAbove = r.bottom <= vh - pad && r.top - gap - estCardH >= pad;
    if (fitsBelow || fitsAbove) return;
    const targetY = Math.max(0, window.scrollY + r.top - topbarSafe);
    window.scrollTo({ top: targetY, behavior: 'auto' });
  }

  function positionSpotlightAndCard(el) {
    if (!state.open || !state.cardEl || !state.spotlightEl || !state.dimFullEl) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const card = state.cardEl;
    const cardRect = card.getBoundingClientRect();
    const cw = Math.min(cardRect.width || 416, vw - 24);
    const ch = Math.min(cardRect.height || 310, Math.max(180, vh - 24));
    const pad = 12;

    if (!el || !isVisible(el)) {
      state.dimFullEl.style.display = 'block';
      state.spotlightEl.style.opacity = '0';
      const left = clamp((vw - cw) / 2, pad, Math.max(pad, vw - cw - pad));
      const top = clamp((vh - ch) / 2, pad, Math.max(pad, vh - ch - pad));
      card.style.left = `${left}px`;
      card.style.top = `${top}px`;
      return;
    }

    state.dimFullEl.style.display = 'none';
    const r = el.getBoundingClientRect();
    const layout = computeNonOverlappingLayout(r, cw, ch, vw, vh);

    state.spotlightEl.style.left = `${layout.spot.left}px`;
    state.spotlightEl.style.top = `${layout.spot.top}px`;
    state.spotlightEl.style.width = `${layout.spot.width}px`;
    state.spotlightEl.style.height = `${layout.spot.height}px`;
    state.spotlightEl.style.opacity = '1';

    card.style.left = `${layout.card.left}px`;
    card.style.top = `${layout.card.top}px`;
  }

  function schedulePosition() {
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.rafId = requestAnimationFrame(() => {
      state.rafId = null;
      positionSpotlightAndCard(state.lastTarget);
    });
  }

  function paintCard(step, switchingLabel) {
    const total = state.steps.length;
    const isFirst = state.index === 0;
    const isLast = state.index === total - 1;
    const nextStep = !isLast ? state.steps[state.index + 1] : null;
    const pct = Math.round(((state.index + 1) / total) * 100);
    const activeRole = step.role || state.roleKey || 'owner';
    const curOrderIdx = ROLE_ORDER.indexOf(activeRole);
    const chMeta = CHAPTER_META[activeRole] || CHAPTER_META.owner;
    const iconHTML = window.ELIcon ? window.ELIcon(step.icon || 'compass', 18) : '';
    const closeHTML = window.ELIcon ? window.ELIcon('x', 16) : '&times;';
    const badge = ROLE_BADGE[activeRole] || 'Guided Tour';

    const chaptersHTML = ROLE_ORDER.map((r, rIdx) => {
      const m = CHAPTER_META[r];
      const cls = r === activeRole ? 'active' : (rIdx < curOrderIdx ? 'done' : '');
      const prefix = rIdx < curOrderIdx ? '✓ ' : `${m.num}. `;
      return `<button type="button" class="tour-ch-btn ${cls}" data-tour-chapter="${r}" aria-label="Jump to ${esc(m.label)} tour">${prefix}${esc(m.short)}</button>`;
    }).join('');

    const bulletsHTML = (step.bullets && step.bullets.length)
      ? `<ul class="tour-bullets">${step.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
      : '';

    const tipText = step.tip || '';
    const tipIconHTML = step.hintDemo
      ? '<span class="tour-q-demo" aria-hidden="true">?</span>'
      : `<span class="tour-tip-icon" aria-hidden="true">${window.ELIcon ? window.ELIcon('sparkles', 12) : '★'}</span>`;
    const hintTipHTML = tipText ? `
      <div class="tour-hint-tip">
        ${tipIconHTML}
        <span>${esc(tipText)}</span>
      </div>` : '';

    const chapterStart = firstIndexForRole(activeRole);
    const chapterCount = step.roleTotal || 1;
    const dotsHTML = Array.from({ length: chapterCount }, (_, i) => {
      const gIdx = chapterStart + i;
      return `<button type="button" class="tour-dot ${gIdx === state.index ? 'active' : ''}" data-tour-dot="${gIdx}" aria-label="Go to ${esc(chMeta.label)} step ${i + 1} of ${chapterCount}"></button>`;
    }).join('');

    const nextLabel = isLast
      ? 'Finish Full Tour'
      : (nextStep && nextStep.role !== activeRole
          ? `Continue to ${CHAPTER_META[nextStep.role].label} →`
          : 'Next');

    const switchHTML = switchingLabel
      ? `<div class="tour-switching-pill">${esc(switchingLabel)}</div>`
      : '';

    state.cardEl.innerHTML = `
      <div class="tour-progress-track" aria-hidden="true">
        <div class="tour-progress-fill" style="width:${pct}%"></div>
      </div>
      <div class="tour-card-inner">
        <div class="tour-chapters" role="tablist" aria-label="User portal tour chapters">${chaptersHTML}</div>
        <div class="tour-card-top">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="tour-step-pill">${badge} · ${(step.roleIndex || 0) + 1}/${chapterCount}</span>
            <span class="tour-role-chip">${state.index + 1} / ${total} total</span>
          </div>
          <button type="button" class="tour-close-btn" id="tourCloseBtn" aria-label="Close product tour">${closeHTML}</button>
        </div>
        ${switchHTML}
        ${step.section ? `<div class="tour-section-lbl">${esc(step.section)}</div>` : ''}
        <div class="tour-body">
          <div class="tour-head">
            <span class="tour-icon-badge">${iconHTML}</span>
            <h3 id="tourTitle">${esc(step.title)}</h3>
          </div>
          <p class="tour-desc">${esc(step.desc)}</p>
          ${bulletsHTML}
          ${hintTipHTML}
        </div>
        <div class="tour-dots" role="tablist" aria-label="Chapter progress">${dotsHTML}</div>
        <div class="tour-foot">
          <button type="button" class="btn btn-ghost btn-sm" id="tourSkipBtn">Skip tour</button>
          <div style="display:flex;gap:8px;">
            ${isFirst ? '' : '<button type="button" class="btn btn-outline btn-sm" id="tourPrevBtn">Back</button>'}
            <button type="button" class="btn btn-accent btn-sm" id="tourNextBtn">${esc(nextLabel)}</button>
          </div>
        </div>
      </div>`;

    state.cardEl.querySelector('#tourCloseBtn').onclick = () => close(true, true);
    state.cardEl.querySelector('#tourSkipBtn').onclick = () => close(true, true);
    const prevBtn = state.cardEl.querySelector('#tourPrevBtn');
    if (prevBtn) prevBtn.onclick = () => goTo(state.index - 1);
    const nextBtn = state.cardEl.querySelector('#tourNextBtn');
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (isLast) close(true, true);
        else goTo(state.index + 1);
      };
    }
    state.cardEl.querySelectorAll('[data-tour-dot]').forEach((dot) => {
      dot.onclick = () => goTo(Number(dot.dataset.tourDot || 0));
    });
    state.cardEl.querySelectorAll('[data-tour-chapter]').forEach((btn) => {
      btn.onclick = () => {
        const targetIdx = firstIndexForRole(btn.dataset.tourChapter);
        if (targetIdx >= 0) goTo(targetIdx);
      };
    });
  }

  async function renderStep(seq, direction) {
    const step = state.steps[state.index];
    if (!step || !state.cardEl) return;

    clearHintPulses();
    const targetRole = step.role || state.roleKey || 'owner';
    state.roleKey = targetRole;
    const currentRoute = bridge && bridge.getRoute ? bridge.getRoute() : targetRole;
    const currentTab = bridge && bridge.getSubTab ? bridge.getSubTab() : step.subTab;
    const needsRoleSwitch = currentRoute !== targetRole;
    const needsTabSwitch = !needsRoleSwitch && step.subTab && currentTab !== step.subTab;
    const needsOwnerDemoSample = targetRole === 'owner' && step.subTab === 'overview' && !document.querySelector('.pastel-kpi-4') && step.title.includes('KPI');

    if (bridge && bridge.ensureRoleAndTab && (needsRoleSwitch || needsTabSwitch || needsOwnerDemoSample)) {
      const label = needsRoleSwitch
        ? `Opening ${(CHAPTER_META[targetRole] || CHAPTER_META.owner).label} workspace…`
        : '';
      // Hide stale spotlight immediately and center the opaque card cleanly while data loads
      state.lastTarget = null;
      paintCard(step, label);
      positionSpotlightAndCard(null);
      state.cardEl.classList.add('is-switching');
      try {
        await bridge.ensureRoleAndTab(targetRole, step.subTab);
      } catch (_) {
        /* keep tour resilient even if data load is slow */
      }
      await new Promise((res) => setTimeout(res, reducedMotion() ? 20 : (needsRoleSwitch ? 180 : 120)));
      if (!state.open || seq !== state.stepSeq) return;
      await new Promise((res) => requestAnimationFrame(res));
      if (!state.open || seq !== state.stepSeq) return;
      state.cardEl.classList.remove('is-switching');
    }

    // Proactively preload owner sample data while the user reads Step 0 Welcome
    if (state.index === 0 && targetRole === 'owner' && bridge && bridge.ensureRoleAndTab && !document.querySelector('.pastel-kpi-4')) {
      bridge.ensureRoleAndTab('owner', 'overview').catch(() => {});
    }

    const target = findTarget(step);
    if (step.skipIfMissing && !target && state.steps.length > 1) {
      const nextIdx = state.index + (direction < 0 ? -1 : 1);
      if (nextIdx >= 0 && nextIdx < state.steps.length) {
        state.index = nextIdx;
        await renderStep(seq, direction);
        return;
      }
    }

    paintCard(step, '');
    applyHintPulses(!!step.hintDemo);
    state.lastTarget = target;
    if (target) {
      const estH = state.cardEl.getBoundingClientRect().height || 310;
      scrollTargetForClearPlacement(target, estH);
      requestAnimationFrame(() => positionSpotlightAndCard(target));
      setTimeout(() => {
        if (state.open && seq === state.stepSeq && state.lastTarget === target) {
          positionSpotlightAndCard(target);
        }
      }, reducedMotion() ? 20 : 260);
    } else {
      requestAnimationFrame(() => positionSpotlightAndCard(null));
    }
  }

  function goTo(idx) {
    if (!state.open) return;
    if (idx < 0 || idx >= state.steps.length) return;
    const direction = idx < state.index ? -1 : 1;
    state.index = idx;
    state.stepSeq += 1;
    renderStep(state.stepSeq, direction);
  }

  function bindGlobalListeners() {
    if (!state.keyHandler) {
      state.keyHandler = (ev) => {
        if (!state.open) return;
        if (ev.key === 'Escape') {
          ev.preventDefault();
          close(true, true);
        } else if (ev.key === 'ArrowRight') {
          ev.preventDefault();
          if (state.index < state.steps.length - 1) goTo(state.index + 1);
          else close(true, true);
        } else if (ev.key === 'ArrowLeft') {
          ev.preventDefault();
          if (state.index > 0) goTo(state.index - 1);
        }
      };
      document.addEventListener('keydown', state.keyHandler);
    }
    if (!state.posHandler) {
      state.posHandler = () => {
        if (!state.open) return;
        schedulePosition();
      };
      window.addEventListener('resize', state.posHandler);
      window.addEventListener('scroll', state.posHandler, true);
    }
  }

  function unbindGlobalListeners() {
    if (state.keyHandler) {
      document.removeEventListener('keydown', state.keyHandler);
      state.keyHandler = null;
    }
    if (state.posHandler) {
      window.removeEventListener('resize', state.posHandler);
      window.removeEventListener('scroll', state.posHandler, true);
      state.posHandler = null;
    }
  }

  function start(roleKey, user, opts) {
    const options = opts || {};
    if (state.pendingTimer) {
      clearTimeout(state.pendingTimer);
      state.pendingTimer = null;
    }
    if (!options.force && hasCompleted(roleKey, user)) return false;
    if (!document.querySelector('.app-shell')) return false;

    const steps = buildUnifiedPlaylist();
    if (!steps.length) return false;

    const normalizedRole = ROLE_STEPS[roleKey] ? roleKey : 'owner';
    const startIdx = firstIndexForRole(normalizedRole);
    state.sessionSnapshot = bridge && bridge.snapshotSession ? bridge.snapshotSession() : null;
    state.roleKey = normalizedRole;
    state.user = user || null;
    state.steps = steps;
    state.index = startIdx >= 0 ? startIdx : 0;
    state.stepSeq += 1;
    state.open = true;

    const layer = ensureLayer();
    bindGlobalListeners();
    renderStep(state.stepSeq, 1);
    requestAnimationFrame(() => layer.classList.add('open'));
    return true;
  }

  function close(markDone, restoreOriginal) {
    state.stepSeq += 1;
    if (state.pendingTimer) {
      clearTimeout(state.pendingTimer);
      state.pendingTimer = null;
    }
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
    clearHintPulses();
    const snap = state.sessionSnapshot;
    const shouldRestore = restoreOriginal !== false;
    if (markDone) markCompleted(state.roleKey, state.user);
    state.open = false;
    state.lastTarget = null;
    state.sessionSnapshot = null;
    unbindGlobalListeners();
    if (state.layerEl) {
      state.layerEl.classList.remove('open');
      if (state.cardEl) state.cardEl.classList.remove('is-switching');
      const ref = state.layerEl;
      state.layerEl = null;
      state.spotlightEl = null;
      state.dimFullEl = null;
      state.cardEl = null;
      setTimeout(() => {
        if (ref && ref.parentNode) ref.parentNode.removeChild(ref);
      }, reducedMotion() ? 0 : 220);
    }
    if (shouldRestore && snap && bridge && bridge.restoreSession) {
      bridge.restoreSession(snap);
    }
  }

  function maybeStartFirstLogin(roleKey, user) {
    const normalizedRole = ROLE_STEPS[roleKey] ? roleKey : null;
    if (!normalizedRole || !user) return;
    if (state.open || hasCompleted(normalizedRole, user)) return;
    if (state.pendingTimer) clearTimeout(state.pendingTimer);
    let attempts = 0;
    const tryOpen = () => {
      state.pendingTimer = null;
      if (state.open || hasCompleted(normalizedRole, user)) return;
      const shellMain = document.getElementById('shellMain');
      if (!document.querySelector('.app-shell')) return;
      if (shellMain && shellMain.querySelector('.skeleton') && attempts < 4) {
        attempts += 1;
        state.pendingTimer = setTimeout(tryOpen, 450);
        return;
      }
      start(normalizedRole, user, { force: false });
    };
    state.pendingTimer = setTimeout(tryOpen, 900);
  }

  window.ELTour = {
    registerBridge,
    start,
    maybeStartFirstLogin,
    close,
    isOpen: () => !!state.open,
    hasCompleted,
    reset,
    _computeLayout: computeNonOverlappingLayout,
  };
})();
