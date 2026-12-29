# EasyLoan AI — Product Requirements Document (Full PRD)

## A loan decision a kirana owner can understand

**Owner and author:** Kondru SharathChandra
**Version:** 2.0 (Full PRD) · **Date:** 29 December 2026
**Event:** Gemini 4 Sprints — Hyderabad Edition (Finance theme), Google Hyderabad, 28 December 2026
**Live product:** https://easyloan-ai-136069590387.asia-south1.run.app
**Repository:** https://github.com/sharathkondru/easyloan-ai
**Demo video (2 minutes, public):** https://drive.google.com/file/d/1ZmSH0a5x_7RgIHqky63QunkU1uAM6sTh/view?usp=drivesdk

> **Copyright and ownership.** © 2026 Kondru SharathChandra. All rights
> reserved. EasyLoan AI — its product concept as expressed in this
> document, design, code, documentation and demo assets — is created and
> owned by Kondru SharathChandra. Evaluation use for Gemini 4 Sprints
> judging is permitted. Copying, replication, redistribution or
> commercial use requires prior written permission from the owner. See
> `LICENSE_NOTICE.md` in the repository. Government scheme names,
> report titles and statistics cited here belong to their respective
> publishers and are referenced for evidence and interoperability only;
> no government endorsement of EasyLoan AI is claimed or implied.

> **Honesty box — read first.** EasyLoan AI is decision support. It
> recommends; the bank manager decides. All demo businesses, sample
> document packs and the 100,000+ application portfolio in the live
> demo are **synthetic and labelled synthetic**. No real person's
> financial data is used in the demo. Scoring weights (25/25/20/15/15),
> EMI caps and the 14% p.a. rate in worked examples are **illustrative
> product rules, not a calibrated lending model**, until validated
> with lender portfolio data. Market figures in Section 3 are cited
> facts from official sources; product calculations in Sections 3, 9
> and 10 are shown step by step so any reader can re-derive them.
> This PRD is product documentation, not legal, tax or lending advice.

---

## Table of contents

1. Executive summary
2. How to read this document: facts, calculations, illustrative rules
3. Problem evidence — with calculations
4. Government and public infrastructure this product builds on
5. Market, users and personas
6. Goals, non-goals and key performance indicators
7. Product principles
8. Product scope and detailed features by role
9. User journeys (end to end)
10. Functional requirements (numbered)
11. Scoring engine — full specification and worked examples
12. Document extraction and source-page citations
13. Language, accessibility and low-literacy design
14. Data model
15. System architecture
16. API specification (product level)
17. Security, privacy and consent
18. Compliance considerations
19. Analytics and reporting
20. Quality assurance and testing summary
21. Risks and mitigations
22. Roadmap
23. Success metrics and acceptance criteria
24. Appendix A — References (official sources with URLs)
25. Appendix B — Glossary
26. Appendix C — Demo pack catalogue

---

## 1. Executive summary

India's small businesses do not lack cash flow. They lack a file a bank
can verify quickly. Daily UPI collections, regular bank deposits and
GST-reported sales exist, but they sit in three different documents, in
three different formats, and no branch officer has time to reconcile
them line by line for a ₹5 lakh loan. The result is a good shop that
looks like "no file, no loan", and an owner who falls back on the
moneylender, on family pressure, and on money rotating outside formal
records — which makes the next application even harder to verify.

EasyLoan AI is a three-role web product that closes that verification
gap:

- **Business Applicant** uploads bank statement PDFs, GST returns and
  a UPI export — or selects a labelled synthetic sample pack — and
  receives, in minutes, a 0–100 score with the five reasons behind it,
  a safe loan amount and tenure whose EMI is capped by verified
  monthly surplus, analytics, a document checklist, a next best
  action, and a credit memo plus applicant explanation in Indian
  languages (Telugu and Hindi verified; 13-language support built in).
- **Bank Manager** receives portfolio analytics and a filtered,
  paginated approval queue, inspects readable evidence with
  source-page citations, and approves, holds or rejects with a reason.
  Every decision is written to an audit log.
- **Admin** receives read-only platform oversight. Admin cannot change
  a score and cannot approve a loan.

The central design choice is a strict separation of duties between
model and maths:

> **Gemini extracts facts. Exact rules make the score. The applicant
> hears the answer in their own language. The bank manager decides.**

A generative model reads messy documents and drafts explanations. It
never computes the score. Deterministic Python rules compute the
score, so the same documents always produce the same score and every
point can be explained and audited. A GST-versus-bank cross-check
holds inconsistent cases for human verification; a mismatch is a
verify flag, never proof of fraud.

The product was built and deployed live during Gemini 4 Sprints
Hyderabad (28 December 2026) on Google Cloud Run (asia-south1), with
Gemini document extraction, Firebase Authentication and Cloud
Firestore. It was then put through six documented QA rounds on
29 December 2026 (Section 20), which is why this PRD states known
limitations plainly instead of marketing around them.

**One problem, many damages. One loan, many solutions.** Solving
verification directly helps the connected problems — moneylender
dependence, family pressure, invisible money — by bringing cash flow
into formal records. This PRD never claims the product ends informal
lending, fixes interest rates, or replaces bank judgement.

## 2. How to read this document: facts, calculations, illustrative rules

Three kinds of statement appear in this PRD, and they are labelled
differently on purpose:

| Kind | Meaning | Example |
|---|---|---|
| **Cited fact** | Published by an official source; URL in Appendix A | ₹30 lakh crore addressable credit gap (SIDBI + Crisil Intelligence, May 2025) |
| **Calculation** | Arithmetic derived in this document from cited facts or product rules; steps shown | EMI for ₹14.9 lakh / 36 months at 14% = ₹50,925 |
| **Illustrative rule** | A product design choice for the demo/MVP, not a calibrated or regulatory value | Factor weights 25/25/20/15/15; 14% p.a. example rate |

Where a figure could be misread, the PRD says what it is not. The
credit gap is estimated unmet demand, not rejected applications.
Synthetic portfolio numbers are demo scale, not a real bank's book.
A mismatch flag is not fraud. A score is a recommendation input, not
a sanction.

## 3. Problem evidence — with calculations

### 3.1 The headline gap (cited fact)

SIDBI (Small Industries Development Bank of India) with Crisil
Intelligence published *Understanding Indian MSME Sector: Progress and
Challenges* in May 2025, based on a survey of **2,097 MSMEs across 19
sectors** in manufacturing, services and trading [1][2]. Its modelled
estimates:

| Measure | Estimate |
|---|---|
| Overall MSME finance demand | ~₹123 lakh crore |
| Debt demand | ~₹92 lakh crore |
| Addressable debt demand | ~₹64 lakh crore |
| Formal debt supply | ~₹34 lakh crore |
| **Addressable credit gap** | **~₹30 lakh crore** |

### 3.2 Gap calculations (derived, checkable)

- Gap = addressable debt demand − formal supply
  = ₹64 lakh crore − ₹34 lakh crore = **₹30 lakh crore**. ✔
- Gap as share of overall finance demand
  = 30 ÷ 123 = 0.2439 ≈ **24%** (the report's headline share). ✔
- Gap as share of addressable debt demand
  = 30 ÷ 64 = 0.4688 ≈ **47%** — i.e. close to half of what MSMEs
  could reasonably borrow through formal channels is not supplied
  formally. Both denominators are stated here so neither is misread.
- Formal supply coverage = 34 ÷ 64 = 0.5313 ≈ **53%** of addressable
  debt demand.

Segment gaps reported from the same study are wider where EasyLoan
AI's first users sit: trading MSMEs ~33%, women-owned MSMEs ~35%
(versus ~20% for male-owned), rural ~32%, services ~27%, medium
enterprises ~29% [2]. Barriers repeatedly identified are inadequate
documents, limited credit history and collateral expectations — the
first two are verification problems, which is precisely the layer
this product addresses. Informal borrowing remains material for the
smallest firms (about 12% of micro enterprises in the study's
reporting, versus about 3% small and 2% medium) [2]. Informal or
unaccounted lending is **not** automatically "black money"; this PRD
describes it accurately as money rotating outside formal records.

### 3.3 Why documents, why now (cited facts)

- **UPI scale.** NPCI data reported for November 2025: **20.47
  billion UPI transactions worth ₹26.32 lakh crore** in one month,
  averaging about 682 million transactions a day [9][10]. A kirana
  shop's QR collections are therefore a real, timestamped cash-flow
  record — if a lender can read it together with bank and GST data.
- **GST as trade evidence.** GST returns (GSTR-1 outward supplies;
  GSTR-3B summary liability) filed on the official GST portal
  [7][8] give a declared-sales record that can be cross-checked
  against bank deposits. SIDBI's own GST Sahay and FIT Rank
  initiatives already validate GST + bank + ITR triangulation for
  MSME underwriting (Section 4) [3][4].
- **Formal identity exists.** Udyam Registration gives an enterprise
  an official MSME identity, free and paperless, with PAN/GST details
  fetched from government databases [5][6]. The applicant in this
  product is not anonymous; the missing piece is a readable,
  reconciled cash-flow file.

### 3.4 The damage chain the product interrupts

Bank cannot verify → owner borrows informally at high cost → interest
eats profit → family pressure rises → no formal repayment record is
created → money stays invisible → next formal application is rejected
for "no history". EasyLoan AI interrupts the first link (verification
in minutes, with reasons) and the last link (a formal, auditable
record and a next best action). It helps the middle links; it does
not claim to abolish them.

### 3.5 Worked mismatch calculation (product rule, synthetic case)

QuickDeals Wholesale (synthetic demo): GST-reported sales ₹55 lakh;
bank deposits ₹31 lakh.

Mismatch = |GST − bank| ÷ larger = |55 − 31| ÷ 55 = 24 ÷ 55
= 0.4364 ≈ **43.6%**.

43.6% > 25% threshold → **HOLD**: heavier deduction, no loan
recommendation, human verification required, even though the numeric
score is 62. Product line for judges and users alike: "His GST says
₹55 lakh; his bank saw ₹31 lakh. The score would have passed him.
The cross-check didn't." A mismatch can have innocent causes (timing,
cash sales banked late, a second account); that is why the output is
"verify", never "fraud".


## 4. Government and public infrastructure this product builds on

EasyLoan AI does not compete with India's public rails; it is the
owner-and-officer layer on top of them. Each resource below is
official, cited in Appendix A, and mapped to a product decision.
Scheme terms change; the linked official source governs, not this PRD.

| Public resource | What it provides | How EasyLoan AI uses / aligns |
|---|---|---|
| SIDBI + Crisil Intelligence MSME report, May 2025 [1][2] | Problem size, segment gaps, barriers | Problem statement and citation wherever the ₹30 lakh crore figure appears |
| SIDBI GST Sahay [3][4] | Invoice/cash-flow-based micro credit using GSTN trade data, bank data via Account Aggregator, bureau, e-sign/e-NACH on OCEN + AA frameworks | Validates GST+bank triangulation; EasyLoan AI adds applicant-side explanation and officer memo with source pages |
| SIDBI-mentored FIT Rank (CIBIL + Online PSB Loans) [3] | 1–10 MSME risk rank from GST, bank statements, ITR; probability-of-default orientation | Validates multi-source ranking; EasyLoan AI differs by deterministic, fully explainable 0–100 rules the applicant can act on |
| CGTMSE — Credit Guarantee Fund Trust for Micro and Small Enterprises [11] | Government-backed guarantee so member lenders can sanction collateral-free loans; ceiling ₹10 crore per borrower from 1 April 2025; cover typically 75–90% by category; Udyam required; application through a Member Lending Institution | Product must never claim "banks always demand collateral". A held/conditional case can be routed by the manager toward guarantee-backed appraisal. EasyLoan AI does not sanction or guarantee |
| Udyam Registration (Ministry of MSME) [5][6] | Free, paperless MSME identity; classification from 1 Apr 2025: micro investment ≤₹2.5 cr & turnover ≤₹10 cr; small ≤₹25 cr / ≤₹100 cr; medium ≤₹125 cr / ≤₹500 cr | Applicant profile captures Udyam number (masked); document checklist treats Udyam as a core readiness item |
| GST portal (GSTN) [7][8] | GSTR-1 (outward supplies), GSTR-3B (summary + tax payment), returns dashboard | Extraction targets and cross-check inputs; product reads applicant-supplied returns, it does not log into GSTN as the taxpayer |
| NPCI UPI [9][10] | Retail payment rail; Nov 2025: 20.47 bn txns, ₹26.32 lakh crore | UPI export is a first-class cash-flow document alongside bank and GST |
| RBI Priority Sector Lending + MSME lending directions [12][13] | MSMEs are a priority-sector category; banks have PSL targets/classification; MSME master direction consolidates lending instructions | Manager analytics frame portfolio in priority-sector terms; product supports, never replaces, regulated credit policy |
| Account Aggregator (RBI NBFC-AA framework) | Consent-based sharing of financial data from holders to users via licensed aggregators | Roadmap replacement for uploads: consent artefact, purpose limitation, revocation (Section 22) |
| OCEN — Open Credit Enablement Network [14][15] | Open API standards (iSPIRT/India Stack) connecting borrowers, loan agents and lenders for cash-flow-based, small-ticket credit | Roadmap interoperability: standardised lender/agent interactions instead of bespoke integrations |
| PMMY — Pradhan Mantri MUDRA Yojana [16] | Collateral-free micro/small enterprise credit up to ₹20 lakh in Shishu/Kishore/Tarun/Tarun Plus categories through banks/NBFCs/MFIs | Safe-amount recommendations in demo range (₹80,000–₹14.9 lakh) sit inside familiar micro-credit bands; manager can map a case to the right scheme conversation |
| PMJDY — Pradhan Mantri Jan Dhan Yojana [16] | Basic savings account, RuPay card, financial-inclusion on-ramp | The bank statement the product reads exists because account access was democratised; product assumes account, not cash-only, operation |
| MSME Samadhaan / delayed-payment framework [17] | Online reference for delayed payments to micro/small suppliers under MSMED Act; buyer payment discipline (45-day outer limit in the Act framework) | Customer-concentration and receivables risk context: late-paying buyers are a cash-flow risk factor, and applicants can be signposted to the official remedy. Confirm current filing channel on the official portal |
| Digital India / India Stack: Aadhaar e-KYC with consent, DigiLocker | Identity verification and document issuance/sharing rails | Roadmap: consented KYC and verified document fetch instead of uploads; no Aadhaar number storage in the MVP |

**Differentiation in one paragraph.** GST Sahay, FIT Rank, CGTMSE,
MUDRA and PSL are lender-side rails, guarantees and obligations.
None of them gives the shop owner a same-day, local-language answer
to "what is my score, what amount is safe, and what exactly should I
fix?" with every factor tied to a source page. That applicant-plus-
officer explanation layer is EasyLoan AI's product.

## 5. Market, users and personas

### 5.1 Market framing (no invented TAM)

This PRD deliberately does not invent a total-addressable-market
number. The cited, defensible sizing is the SIDBI + Crisil gap
(Section 3): ~₹30 lakh crore of addressable demand unmet, widest in
trading, women-owned, rural and services segments. The serviceable
entry point is narrower and operational: micro and small trading/
services enterprises that already have a bank account, UPI
collections and (where applicable) GST filings, applying for
working-capital or small term loans where manual document reading
costs more than the loan margin justifies. Revenue model is out of
scope for the hackathon MVP; plausible B2B2C paths (lender SaaS per
assessment, loan-agent network fees under OCEN-style arrangements)
require lender validation and are listed as roadmap questions, not
claims.

### 5.2 Personas

**P1 — Lakshmi Narayana Rao, kirana owner (applicant, synthetic demo
identity).** Daily UPI + cash sales, regular deposits, thin formal
credit history. Job: "Tell me if I can borrow, how much is safe, and
what to fix — in Telugu, without jargon." Success: score 88, ₹14.9
lakh/36 months recommended, reasons understood.

**P2 — Ravi Kumar, small trader (applicant, synthetic).** Thin
surplus, cheque bounces, incomplete documents. Job: "Do not just
reject me; show me the small safe amount and the next step."
Success: score 41, ₹80,000/18 months, repayment-discipline next
action, document readiness visible.

**P3 — Srinivas Prasad, wholesale trader (applicant, synthetic,
held case).** GST and bank numbers disagree materially. Job: "Tell
me what to verify instead of accusing me." Success: 62 HELD, 43.6%
mismatch shown, verification checklist, no offer until resolved.

**P4 — Anitha Reddy, bank manager (synthetic demo identity).**
Branch credit desk, hundreds of files, audit accountability. Job:
"Give me a prioritised queue, evidence I can inspect in one screen,
and a decision record that survives audit." Success: filter, inspect
source pages, decide with reason, audit entry written.

**P5 — Vikramaditya Sharma, platform admin (synthetic).** Oversight
without interference. Job: "Show me platform health and exceptions;
do not let me touch scores." Success: read-only analytics, audited
admin views.

**P6 — First-time / low-literacy applicant (design persona).** May
read a regional language better than English, may be assisted by
family. Requirements: simple words, large tap targets, no technology
vocabulary on public pages, masked identifiers, one clear next step.

## 6. Goals, non-goals and key performance indicators

### 6.1 Goals (MVP, live)

G1. Verify bank + GST + UPI cash flow in minutes from uploaded
documents or sample packs.
G2. Explain every score point with a factor reason and source page.
G3. Recommend a safe amount/tenure capped by verified surplus.
G4. Hold material GST-vs-bank mismatch for human verification.
G5. Explain the outcome to the applicant in Indian languages.
G6. Give the manager a filtered, paginated, auditable queue at
portfolio scale (100,000+ synthetic applications in demo).
G7. Keep admin read-only and audited; keep demo access one-click so
reviewers never hit a sign-up wall.

### 6.2 Non-goals

N1. Sanctioning, disbursing or guaranteeing loans.
N2. Calibrated probability-of-default modelling (illustrative rules
until lender data calibration).
N3. Fraud determination. Mismatch = verify.
N4. Replacing credit policy, bureau checks, KYC or field appraisal.
N5. Using real customer financial data in the public demo.
N6. Claiming to end informal lending, family pressure or high
interest rates directly.
N7. Full interface translation in all 13 languages at submission
(honest status in Section 13).

### 6.3 KPIs (product health, targets to validate with a lender)

| KPI | Definition | Why it matters |
|---|---|---|
| Time to explained score | Upload complete → score + reasons rendered | Core promise: minutes, not weeks |
| Explanation comprehension | % applicants who can restate top reason + next action (survey) | A score nobody understands changes nothing |
| Source-citation coverage | % extracted factors with document + page | Auditability |
| Held-case resolution rate | Held → verified/released or declined with reason | Cross-check must help, not stall |
| Manager throughput | Decisions per manager-hour with complete audit fields | Officer value |
| Audit completeness | % decisions with actor, reason, timestamp, before/after status | Regulatory trust |
| Language share | % memos/explanations read in non-English | Inclusion |
| Score improvement on reapply | Median Δ score after next-best-action completion | Behaviour change loop |

## 7. Product principles

1. **Model extracts, maths decides.** Generative output never sets
   the score, amount or hold state.
2. **Every number has a source.** Factor → document → page.
3. **Sell the business, not the technology.** Public pages use
   problem/outcome language; stack names live in technical docs.
4. **Simple words first.** A first-time applicant must understand the
   next step without a dictionary.
5. **Verify, never accuse.** Inconsistency triggers human checking.
6. **Safe amount over maximum amount.** EMI capped by surplus.
7. **Synthetic is labelled synthetic.** Everywhere, every time.
8. **One identity, atomically.** Greeting, sidebar, avatar, cards and
   charts always describe the same person/business in the same frame.
9. **One click, one action.** No double navigation, duplicate toasts
   or duplicate audit rows.
10. **Smooth is a feature.** No jerk, flash, blank-fill or counter
    that contradicts its label; smoothness is tested, not asserted.
11. **Human decides.** Manager approval is a product requirement,
    not a disclaimer.
12. **Honest status.** Known defects and partial language coverage
    are documented (Sections 13, 20), not hidden.


## 8. Product scope and detailed features by role

### 8.1 Public homepage

- Hero: one problem, many damages; live preview switcher (Sri
  Lakshmi 88, Ananya 68, QuickDeals 62 HELD) with explanation
  language tabs including Urdu RTL preview.
- Impact statistics with SIDBI + Crisil citation where the number
  sits; partner-bank marquee; 1-2-3 how-it-works; outcomes;
  testimonials labelled illustrative; trust/masked-identifier cards;
  six sample packs with scores and download/upload-test actions;
  FAQ; footer with legal/how-it-works documents.
- No technology jargon (no Python/Gemini/LLM/API/Firestore terms) on
  public pages. "Check eligibility" routes to sign-in; it must never
  silently create a demo session.

### 8.2 Authentication and account creation

- Email + password, Google sign-in (Firebase Auth), forgot-password
  flow, show/hide password, plain-language validation errors.
- Role-aware creation: Business Applicant (name, mobile, email,
  business, type, GSTIN, Udyam, city, state, language, consent);
  Bank Manager as **request access** (bank, branch, employee ID;
  verified by admin before live approvals — never self-asserted
  authority); Admin invite-only, no public admin sign-up.
- Segregated demo access: dashed demo box, one-click demo per role,
  seeded synthetic accounts listed for judges, clearly labelled.
- Session persistence on reload; signed-out deep links redirect to
  login; wrong-role URLs redirect to the user's own dashboard;
  sign-out clears toasts, search text and identity state.

### 8.3 Business Applicant dashboard

Tabs: Overview, My Application, Documents, Sample Packs, Help,
Settings.

- **Overview:** greeting + identity header; score ring; KPI cards
  (score/risk, safe amount/tenure, EMI, monthly surplus, document
  readiness); five-factor breakdown/donut; inflow vs outflow bars;
  peer comparison; factor radar; EMI-affordability gauge and what-if
  slider with tenure pills (held cases show "paused — verification
  held", no what-if offer); document checklist with verified/
  uploaded/pending states; journey timeline; next best action;
  credit memo + applicant explanation with language buttons.
- **My Application:** only the signed-in applicant's own submissions
  and status timeline; never another business's records.
- **Documents:** seven-document checklist (bank statement, GST
  returns, UPI export, PAN, GSTIN, Udyam, ITR as applicable),
  masked identifiers (last 4 only, one consistent format), upload
  validation with localised errors.
- **Sample Packs:** six labelled synthetic packs (five hero
  businesses + Kaveri Agro 92) with Download PDF and Upload & Test
  reproducing exact scores.
- **Help:** plain-language FAQs and contact path in the selected
  language (body translation is a tracked gap, Section 13).
- **Settings:** profile identity consistent with sidebar/header;
  language preference; no backend telemetry or role-escalation
  controls exposed to applicants in production.

### 8.4 Bank Manager dashboard

Tabs: Analytics, Approval Queue, Portfolio, Decisions, Help,
Settings.

- **Analytics:** hero numbers equal KPI cards when settled; pending/
  held/approved/decision-time KPIs; status donut summing to total;
  received-vs-approved bars with 6-month/YTD toggle that changes
  data; approval by business type; portfolio radar; recent feed
  without duplicate rows.
- **Approval Queue:** server-side pagination (25/page) and filters —
  status, language, score band, GST-mismatch-only, date — plus
  search; header counts update with filters; row shows business,
  score with correct severity colour, amount, mismatch, language,
  date (IST); Inspect opens a drawer.
- **Inspect drawer:** readable evidence rows (never raw JSON),
  source-page chips, factor table summing to the row score,
  Documents tab, Credit Memo tab (never blank skeleton), audit
  trail with humanised labels and IST timestamps.
- **Decisions:** approve/hold/reject with mandatory reason;
  idempotent submit (one click, one decision, one audit row);
  date filters Today/7d/30d in Asia/Kolkata.
- **Portfolio:** sector/status aggregates reconciling to the same
  total as analytics and admin.

### 8.5 Admin dashboard

Tabs: Overview, All Applications, Banks & Managers, Business
Applicants, Decisions & Audit, Sample Packs, Languages, Settings.

- Read-only KPIs/donut/monthly volume; side-by-side loan-requesting
  people and banks & managers tables; filters, pagination, search;
  CSV export; languages overview with counts summing to total;
  decisions/audit with humanised labels; admin views themselves
  audited; no score edit, no approval control, no personal
  (non-demo) rows in applicant tables.

### 8.6 Cross-cutting features

Command-K/search returning results in every role without leaking
query text across sign-out; notifications panel that opens and
closes reliably with badge counts matching held/unread truth;
sticky sidebar/topbar; routed views (no anchor-scroll jumps);
counters that settle to label truth and do not restart misleadingly;
dropdowns with symmetric padding and chevron inset; realistic
profile imagery matched to identity or initials fallback (never a
mismatched stock face presented as the person).

## 9. User journeys (end to end)

**J1 Applicant happy path.** Homepage → sign in/demo → upload bank +
GST + UPI (or sample pack) → analysis progress (reading → checking
cash flows/EMIs/GST gap → scoring) → score + five reasons + safe
amount → Telugu/Hindi explanation → next best action → submit →
status timeline updates when manager decides.

**J2 Held path.** Upload → extraction → mismatch 43.6% → score shown
with HELD state, no offer, verification checklist → applicant
supplies missing account/period proof → manager releases or declines
with reason → audit records both transitions.

**J3 Thin-file path.** Ravi-type applicant → low score with small
safe amount → bounces/surplus reasons → document checklist gaps →
next action (regularise repayments, complete documents) → reapply
and measure score improvement.

**J4 Manager path.** Sign in → analytics → queue filter (e.g. Hold +
Today) → inspect evidence/source pages → approve/hold/reject with
reason → audit entry → applicant status reflects decision.

**J5 Admin path.** Sign in → platform analytics → inspect tables/
languages/audit → export CSV → no mutation controls available.

**J6 Reviewer/judge path.** Homepage → one-click demo (no sign-up
wall) → switch five demo businesses rapidly with atomic identity →
sample pack upload reproduces exact score → manager/admin views.

## 10. Functional requirements (numbered)

**Auth and identity**
FR-01 System shall support email/password and Google sign-in.
FR-02 Demo access shall be segregated, labelled synthetic, one-click.
FR-03 Admin shall be invite-only; manager access shall require
verification before live approvals.
FR-04 Signed-out deep links shall redirect to login; wrong-role
URLs shall redirect to the user's dashboard.
FR-05 Sign-out shall clear identity, toasts and search state.
FR-06 Identity surfaces (greeting, sidebar, avatar, cards, charts,
memo, settings) shall update atomically from one canonical identity.

**Documents and extraction**
FR-07 System shall accept bank/GST/UPI documents and sample packs,
with type/size validation and localised errors.
FR-08 Extraction shall return structured fields, each with source
document and page citation.
FR-09 Extraction failure shall degrade to a plain-language retry
state, never a raw error or blank skeleton.

**Scoring and recommendation**
FR-10 Score shall be computed only by deterministic rules
(Section 11); identical inputs shall yield identical outputs.
FR-11 Mismatch >10% shall deduct and flag; >25% shall hold with no
recommendation.
FR-12 Safe amount shall respect EMI caps by score band and round
down to nearest ₹10,000; hold shall override any offer.
FR-13 Duplicate invoices shall be detected and reflected in
documentation integrity.

**Explanation**
FR-14 Memo and applicant explanation shall be generated only from
verified extracted/engine numbers.
FR-15 Language switching shall translate memo/explanation without
stale-language overwrite (request-token/cancellation required).

**Manager and admin**
FR-16 Queue filters/search/pagination shall be server-side and
count-consistent.
FR-17 Inspect drawer shall load for seeded and synthetic rows alike,
with row/drawer score and date agreement.
FR-18 Decisions shall require a reason, be idempotent, and write
exactly one audit entry.
FR-19 Admin shall be read-only; admin views shall be audited.
FR-20 Totals shall reconcile across homepage, manager, admin,
portfolio and language counts, or the difference shall be labelled.

**Quality**
FR-21 Counters shall settle to true values; transient values shall
not contradict labels in screenshots/recordings.
FR-22 No duplicate application/feed/audit rows shall be presented.
FR-23 Identifiers shall be masked to last 4 in one format everywhere.
FR-24 Public pages shall contain no technology jargon.
FR-25 Public health endpoint shall disclose status only.


## 11. Scoring engine — full specification and worked examples

### 11.1 Inputs (extracted, cited)

Monthly inflows/outflows, verified monthly surplus, existing EMIs,
cheque/ACH bounces, GST-reported sales, bank deposits, UPI receipts,
largest-buyer concentration, document completeness, duplicate
invoice signals. Every input carries source document + page.

### 11.2 Factors and weights (illustrative, sum = 100)

| Factor | Weight | What it rewards | What it penalises |
|---|---|---|---|
| Cashflow stability | 25 | Regular inflows, low month-to-month volatility | Erratic/declining inflows |
| Repayment capacity | 25 | Surplus comfortably above existing + proposed EMI | Thin surplus, high EMI burden |
| Customer concentration | 20 | Diversified buyers/receipts | Dependence on one buyer |
| Banking discipline | 15 | No bounces, regular deposits, balance hygiene | Bounces, irregular banking |
| Documentation integrity | 15 | Complete, consistent bank/GST/UPI set | Missing docs, mismatch, duplicates |

Score = Σ factor points, clamped 0–100. Bands for product copy:
≥75 low risk, 55–74 medium/conditional, 40–54 high/conditional-small,
<40 decline-or-build-history guidance. A hold state overrides band
copy and any offer.

### 11.3 Mismatch rule

Mismatch % = |GST sales − bank deposits| ÷ max(GST, bank) × 100.
≤10%: no mismatch deduction. >10–25%: deduction within
documentation integrity + verify flag. >25%: heavier deduction +
**HOLD**, no recommendation, manager verification required.
Worked example: Section 3.5 (43.6% → HOLD).

### 11.4 Safe-loan rule and EMI mathematics

EMI cap = cap% × verified monthly surplus, where cap% / tenure by
score band: ≥75 → 60% / 36 months; ≥55 → 45% / 24 months;
≥40 → 30% / 18 months; <40 or HELD → no standard recommendation.
Annuity EMI at illustrative 14% p.a.:

EMI = P × r(1+r)^n ÷ ((1+r)^n − 1), where r = 0.14 ÷ 12, n = tenure
months. Principal P is the largest amount whose EMI fits the cap,
rounded **down** to the nearest ₹10,000.

### 11.5 Worked demo examples (synthetic; EMI calculated at 14%)

| Business (synthetic) | Score | Amount / tenure | EMI (calc.) | Total repaid | Interest |
|---|---|---|---|---|---|
| Sri Lakshmi Kirana | 88 | ₹14,90,000 / 36m | ₹50,925 | ₹18,33,288 | ₹3,43,288 |
| Ananya Textiles | 68 | ₹5,40,000 / 24m | ₹25,927 | ₹6,22,247 | ₹82,247 |
| City Mobile Accessories | 64 | ₹3,90,000 / 24m | ₹18,725 | ₹4,49,401 | ₹59,401 |
| Ravi Traders | 41 | ₹80,000 / 18m | ₹4,953 | ₹89,158 | ₹9,158 |
| QuickDeals Wholesale | 62 HELD | No offer | — | — | — |
| Kaveri Agro (extra pack) | 92 | ₹13,00,000 / 36m | ₹44,431 | ₹15,99,513 | ₹2,99,513 |

Check (Sri Lakshmi): r = 0.011667; (1+r)^36 ≈ 1.519; EMI =
1,490,000 × 0.011667 × 1.519 ÷ 0.519 ≈ ₹50,925. ✔ Ravi memo EMI
₹4,953 against a ₹5,000 cap illustrates cap compliance: EMI ≤ cap,
with headroom ₹47/month. Canonical demo identities: Sri Lakshmi
Kirana → Lakshmi Narayana Rao (88); Ananya Textiles → Ananya Reddy
(68); City Mobile Accessories → Imran Shaik (64); Ravi Traders →
Ravi Kumar (41); QuickDeals Wholesale → Srinivas Prasad (62 HELD).
These scores are invariants: no release may change them silently.

### 11.6 Calibration warning

Weights, thresholds, caps and rate are product rules chosen for
explainability in an MVP. Before any real lending use they require:
back-testing on lender outcomes, fairness review across gender/
region/sector (segment gaps in Section 3 make this mandatory, not
optional), stability testing, and credit-policy approval. FIT Rank
and bureau scores may complement, never silently replace, the
explainable applicant-facing reasons.

## 12. Document extraction and source-page citations

Pipeline: upload/sample → validation → Gemini multimodal extraction
to structured JSON (cash flows, bounces, EMIs, GST sales, bank
deposits, UPI receipts, buyer concentration) → schema validation →
deterministic engine → memo/explanation drafting from engine output
only → persistence with audit metadata.

Requirements: every factor cites document + page; unreadable pages
produce a named missing-item state; extraction confidence below
threshold routes to human verification rather than guessing; sample
packs reproduce exact scores end to end (88/68/64/41/62-held, Kaveri
92); duplicate-invoice detection compares invoice identifiers/
amounts/dates across the pack; no raw JSON is ever shown to
applicants or managers — evidence renders as readable rows with
source chips.

## 13. Language, accessibility and low-literacy design

Built in: 13 languages — English, Hindi, Telugu, Tamil, Kannada,
Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese,
Urdu — with Noto Sans Indic fonts and Urdu right-to-left layout.
Verified at submission: homepage explanation preview in
English/Telugu/Hindi/Tamil/Urdu (RTL correct); applicant explanation
and credit memo in Telugu/Hindi via in-product language buttons.
**Honest gap:** header/global language selection and full interface
body translation were still partial in QA Run 6 (select reverted to
English; some headings/Help body remained English). The PRD claim is
therefore "13-language support built in; memo/explanation verified
in Telugu/Hindi", never "fully translated in 13 languages", until
FR-15 and full-body translation pass QA.

Accessibility requirements: simple-language public copy; minimum
tap targets; colour never the sole carrier of meaning (score chips
carry text labels; severity colours consistent — e.g. 41 amber
everywhere, held state textual); keyboard-operable search/dialogs
with visible focus; notifications closable by button, Esc and
outside click; reduced-motion respect; Indian number grouping
(1,00,015) consistently; ₹ symbol consistently; dates in IST with
human format (29 Dec 2026), never raw ISO timestamps for users.

## 14. Data model

Core collections (Firestore in MVP): `users` (identity, role,
language, masked identifiers), `applications` (applicant, business,
status, score, factors, recommendation, hold state, timestamps),
`documents` (type, source metadata, extraction fields, citations,
readiness), `decisions` (application, actor, action, reason,
before/after status, timestamp — append-only audit). Synthetic
portfolio: 100,000+ applications with precomputed aggregates
(status, language, sector, monthly volume) and cursor pagination;
seeded demo identities are canonical records, deduplicated against
synthetic rows so a business never appears twice with conflicting
status. Aggregates must reconcile: status sum = language sum =
portfolio sum = headline total, or differences are labelled with
reason (e.g. live submissions added after snapshot).

## 15. System architecture

- **Frontend:** minimalist white/maroon-ink web UI, pastel patterned
  KPI cards, animated icons, hash-routed role dashboards, sticky
  sidebar/topbar, mounted shell (tab switches without blank flash),
  skeleton states that reserve exact layout space.
- **Backend:** FastAPI service; deterministic Python scoring engine;
  Gemini for extraction (structured output) and memo/explanation
  drafting; idempotency keys on decision writes; request-token
  cancellation on language/memo fetches.
- **Data/auth:** Cloud Firestore; Firebase Auth (Google, email,
  demo); role isolation enforced server-side (UI hiding is not
  security).
- **Deployment:** Google Cloud Run, asia-south1; secrets only via
  environment/secret store; minimal `/health` (`{"status":"ok"}`).
- **Performance:** precomputed aggregates for portfolio analytics;
  server-side filter/pagination/search; cached identity switching
  with atomic render; counters animate once and settle to truth.

## 16. API specification (product level)

Representative endpoints (contract intent; exact paths in repo):
`GET /health` status only · `POST /api/extract` document/sample →
structured fields + citations · `POST /api/score` fields → score,
factors, recommendation/hold · `GET /api/applications` filtered,
paginated queue · `GET /api/applications/{id}` inspect detail ·
`POST /api/applications/{id}/decision` approve/hold/reject + reason
(idempotent) · `GET /api/analytics/{role}` aggregates ·
`GET /api/languages` counts · `POST /api/memo` language-specific
memo/explanation from engine output. Errors: plain-language message
+ machine code for logs; never stack traces, enums or raw IDs in UI.

## 17. Security, privacy and consent

Secrets in environment variables/secret manager only — never in
code, repo, screenshots or chat. Masked identifiers (last 4) in
every view, export and log line shown to users. Role isolation
server-side; admin read-only with audited views; manager authority
only after verification; upload validation (type, size, malware
posture for production); rate limiting on auth/extract; security
headers; audit log append-only. Consent: purpose-specific consent
for document processing, language of consent matching applicant
language, withdrawal path, data-minimisation (extract fields, do
not retain unnecessary page images), retention schedule to be set
with a lender partner. Demo data synthetic; any future real-data
pilot requires DPDP Act-aligned notice/consent, grievance contact,
and lender data-processing terms. No Aadhaar numbers stored in MVP.

## 18. Compliance considerations

Not legal advice. Production lending touches, at minimum: RBI
digital-lending and outsourcing expectations for regulated lenders
and their service providers; KYC/AML through the lender; fair-
lending and non-discrimination review; DPDP Act 2023 consent and
security safeguards; GST/IT data use only with lawful basis/consent;
credit-bureau rules if bureau data is added; advertising honesty
(no guaranteed-approval claims); grievance redressal; record
retention for audit. EasyLoan AI's posture — decision support,
human decision, explainable rules, verify-not-accuse, synthetic
demo — is designed to make that compliance conversation possible,
not to pre-empt it.

## 19. Analytics and reporting

Applicant: score ring, factor donut/bars, inflow/outflow, peer
comparison, radar, EMI gauge/what-if, checklist, journey.
Manager: queue/status donut, monthly received-vs-approved (6M/YTD),
approval by type, portfolio radar, decision timeline.
Admin: platform KPIs, status donut, monthly underwriting volume,
languages distribution, banks/managers and applicants tables,
decisions/audit, CSV export. Every chart total reconciles to its
headline; every date filter uses Asia/Kolkata; every badge equals
its underlying count.


## 20. Quality assurance and testing summary

The live product was QA-tested in six documented rounds on
29 December 2026 (desktop browser, demo logins, every tab/component;
approve/reject/delete and Google completion excluded by test rules;
mobile viewport not covered). Trajectory: Run 1 ~47 pass/27 fail;
Run 4 exhaustive (auth included) 41 pass/24 partial/16 fail; Run 5
deep ~64 pass/27 partial/35 fail; Run 6 verification 38 pass/12
partial/14 fail. Verified strengths: score invariants 88/68/64/41/
62-held across homepage, sample packs, queue and drawer; extraction
exactness; memo Telugu/Hindi; masking; role redirects; Today/IST
logic; search; Inspect drawer evidence. Known remaining defects at
Run 6, owned openly: header language select reverts/body partially
untranslated; duplicate rows/audit spam; counter/stale-toast
flashes; avatar/identity image mismatches; jargon/enums in some
dashboard surfaces; truncation/chip clipping; reload resets selected
demo shop; cross-role status conflict for one seeded case. Release
rule from QA: a defect the user sees is ground truth even when tests
pass; fix-only phases; re-inspect the same switches/screens before
claiming fixed; screenshots alone never prove smoothness.

## 21. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Illustrative weights read as calibrated model | Misplaced trust | Labelling everywhere; calibration roadmap; human decision |
| Synthetic portfolio read as real bank data | Misleading judges/users | Synthetic labels in UI data layer, docs, video, writeup |
| Mismatch read as fraud | Applicant harm, defamation risk | Verify-flag wording; hold, never accuse; human review |
| Language coverage overstated | Exclusion, trust loss | Honest status (Section 13); memo-first translation |
| Identity mixing across roles/shops | Privacy/trust failure | Canonical identity, atomic render, rapid-switch QA |
| Duplicate/stale state | Wrong decisions | Idempotency, dedupe keys, sign-out clearing, audit checks |
| Avatar mismatch presented as person | Deception risk | Matched imagery or initials; alt text = actual identity |
| Public endpoint disclosure | Security posture | Minimal health; secrets in env; no config exposure |
| Scheme terms change (CGTMSE/MUDRA/PSL) | Stale guidance | Cite official source + date; manager verifies current terms |
| Model extraction error | Wrong factor/score input | Citations, schema validation, confidence routing, sample-pack regression |

## 22. Roadmap

**Now (post-sprint hardening):** fix header language system and
full-body translation; deduplicate applications/audit; counter/toast
truth; avatar identity; jargon removal; reload state persistence;
mobile QA; push PRD/assets to repository main and merge phase
branches so repo matches live product.
**Next (lender pilot):** Account Aggregator consent flow replacing
uploads; DigiLocker/consented KYC; lender calibration and fairness
testing; CGTMSE/MUDRA routing hints for managers; WhatsApp
applicant journey in applicant language; delayed-payment signposting
(Samadhaan/ODR current channel) for receivables risk.
**Later (network):** OCEN-compatible lender/agent integrations;
FIT Rank/bureau complementarity; sector-specific factor packs
(trading, services, women-owned enterprises per segment gaps);
portfolio early-warning analytics for managers.

## 23. Success metrics and acceptance criteria

Submission acceptance (met 29 Dec 2026): Kaggle writeup submitted
Main Track with live, repository and public video links and six
images; checklist 5/5; editable until 23:59 IST deadline.
Product acceptance for next release: FR-01–FR-25 pass in a fresh
exhaustive QA including mobile; zero critical identity/language/
privacy defects; totals reconcile across all surfaces; demo scores
unchanged; memo/explanation correct in Telugu/Hindi with no stale
overwrite; manager decision writes exactly one audit row.
Impact acceptance (pilot): time-to-explained-score in minutes;
comprehension and held-resolution KPIs (Section 6.3) measured with
a lender partner before any scale claim.

## 24. Appendix A — References (official sources with URLs)

[1] SIDBI + Crisil Intelligence, *Understanding Indian MSME Sector:
Progress and Challenges*, May 2025 (PDF):
https://www.sidbi.in/uploads/Understanding_Indian_MSME_sector_Progress_and_Challenges_13_05_25_Final.pdf
[2] SIDBI Annual Report 2024-25, MSME outlook (gap, survey, informal
borrowing): https://www.sidbi.in/annualreport/AnnualReport202425/msme-outlook.php
[3] SIDBI, Finance, Income & Trade Rank (FIT Rank):
https://www.sidbi.in/en/finance-income-trade-rank-fit-rank
[4] SIDBI Annual Report 2023-24, business performance (GST Sahay,
FIT Rank, Udyam Assist): https://www.sidbi.in/annualreport/AnnualReport202324/business-performance.php
[5] Udyam Registration portal, Ministry of MSME:
https://udyamregistration.gov.in/
[6] National Career Service, Udyam Registration overview:
https://ncs.gov.in/udyamRegistration
[7] GST Portal, Government of India: https://www.gst.gov.in
[8] GST returns overview (GSTR-1/GSTR-3B) — verify current rules on
the official portal: https://www.gst.gov.in
[9] NPCI UPI statistics via News on AIR (Govt. of India), Nov 2025:
https://www.newsonair.gov.in/upi-transactions-increase-by-32-in-november-data-released-by-npci
[10] NPCI UPI Nov 2025 reporting (20.47 bn txns, ₹26.32 lakh crore):
https://www.thehindubusinessline.com/money-and-banking/upi-transaction-volumes-rise-32-on-year-to-2047-billion-in-november-npci/article70345652.ece
[11] SIDBI explainer, CGTMSE scheme (₹10 crore ceiling from
1 Apr 2025; official scheme site cgtmse.in):
https://www.sidbi.in/blog/cgtmse-scheme-explained
[12] RBI Priority Sector Lending directions:
https://www.rbi.org.in/scripts/bs_viewcontent.aspx?Id=5205
[13] RBI Master Direction — Lending to MSME Sector:
https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=11060
[14] OCEN overview (iSPIRT/India Stack open credit standards):
https://pn.ispirt.in/tag/india-stack/page/2/
[15] OCEN 4.0 cash-flow-based MSME lending reporting:
https://m.economictimes.com/tech/technology/ocen-4-0-unveiled-to-facilitate-short-tenor-loans-to-msmes/amp_articleshow/102835337.cms
[16] PIB, MUDRA/Jan Dhan and credit-assessment release (PMMY up to
₹20 lakh; PMJDY accounts; Jan Samarth):
https://www.pib.gov.in/PressReleasePage.aspx?PRID=2152230&reg=3&lang=2
Official portals: https://www.mudra.org.in · https://pmjdy.gov.in
[17] PIB, MSME Samadhaan delayed-payment portal:
https://www.pib.gov.in/PressReleasePage.aspx?PRID=1606525&reg=3&lang=2
Official portal: https://samadhaan.msme.gov.in (confirm current
filing channel before use)
[18] SIDBI blog, common financial risks faced by Indian MSMEs:
https://www.sidbi.in/blog/common-financial-risks-faced-by-indian-msmes
[19] Live product: https://easyloan-ai-136069590387.asia-south1.run.app
[20] Repository: https://github.com/sharathkondru/easyloan-ai
[21] Demo video: https://drive.google.com/file/d/1ZmSH0a5x_7RgIHqky63QunkU1uAM6sTh/view?usp=drivesdk

## 25. Appendix B — Glossary

**Addressable debt demand:** debt MSMEs could reasonably take
through formal channels in the SIDBI + Crisil model.
**Audit log:** append-only record of who decided what, when, why.
**CGTMSE:** Credit Guarantee Fund Trust for Micro and Small
Enterprises. **Deterministic:** same inputs, same output, every time.
**EMI:** equated monthly instalment. **FIT Rank:** SIDBI-mentored
1–10 MSME risk rank from GST/bank/ITR. **GST Sahay:** SIDBI
invoice/cash-flow credit initiative on OCEN + Account Aggregator.
**Held/HOLD:** paused for human verification; no recommendation.
**Mismatch:** |GST − bank| ÷ larger, as a percentage.
**MSME:** micro, small and medium enterprise (Udyam classification).
**OCEN:** Open Credit Enablement Network. **PMMY/MUDRA:** Pradhan
Mantri MUDRA Yojana. **PMJDY/Jan Dhan:** basic account mission.
**PSL:** priority sector lending. **Source page:** document + page a
factor was extracted from. **Surplus:** verified monthly inflow
minus outflows and existing obligations. **Synthetic:** generated
demo data, not real customers. **Udyam:** official MSME registration.

## 26. Appendix C — Demo pack catalogue

| Pack | Identity | Score | Outcome | Teaching point |
|---|---|---|---|---|
| Sri Lakshmi Kirana | Lakshmi Narayana Rao | 88 | ₹14.9L / 36m | Strong cash flow, safe large loan |
| Ananya Textiles | Ananya Reddy | 68 | ₹5.4L / 24m | Conditional, concentration watch |
| City Mobile Accessories | Imran Shaik | 64 | ₹3.9L / 24m | Mid score, moderate amount |
| Ravi Traders | Ravi Kumar | 41 | ₹80,000 / 18m | Thin surplus, bounces, small safe loan |
| QuickDeals Wholesale | Srinivas Prasad | 62 HELD | No offer | 43.6% mismatch cross-check |
| Kaveri Agro | — | 92 | ₹13.0L / 36m | Extraction exactness, source pages |

All packs synthetic and labelled synthetic. Sample-pack upload must
reproduce the exact score, amount, identity and memo language
behaviour in every release; regression failure blocks release.

---

*End of PRD. © 2026 Kondru SharathChandra. All rights reserved.
Evaluation use for Gemini 4 Sprints judging is permitted; replication
or commercial use requires prior written permission.*
