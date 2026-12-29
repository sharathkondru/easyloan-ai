# EasyLoan AI

### A loan decision a kirana owner can understand.

**Gemini reads the bank, GST and UPI documents. Exact rules make the
score. The applicant hears the answer in their own language. The bank
manager decides.**

[![Live Demo](https://img.shields.io/badge/Live-Demo-C7302B)](https://easyloan-ai-136069590387.asia-south1.run.app)
[![Gemini 4 Sprints](https://img.shields.io/badge/Gemini%204%20Sprints-Hyderabad-2B1B20)](https://www.kaggle.com/competitions/gemini-4-sprints-hyderabad-edition/writeups)

- **Live product:** https://easyloan-ai-136069590387.asia-south1.run.app
- **Demo video:** https://drive.google.com/file/d/1ZmSH0a5x_7RgIHqky63QunkU1uAM6sTh/view?usp=drivesdk
- **Product requirements:** [PRD.md](PRD.md)
- **Ownership & licence notice:** [LICENSE_NOTICE.md](LICENSE_NOTICE.md)

![Applicant overview — score 88, safe loan ₹14.9 lakh](assets/02-applicant-overview-score-88.png)

## The problem

India's small businesses face an estimated **₹30 lakh crore of unmet
credit demand** (SIDBI + Crisil Intelligence, May 2025, survey of 2,097
MSMEs). The money exists in the shop — daily UPI collections, regular
deposits — but scattered across bank statements, GST returns and UPI
records no officer has time to read line by line. A good shop looks
like "no file, no loan."

## The solution — 1 problem, 3 steps, many solutions

1. **Upload papers** — bank statement, GST return, UPI export (or a
   sample pack to verify end to end).
2. **Page-cited figures** — Gemini extracts structured fields; every
   number cites its source document and page. Identifiers stay masked.
3. **Safe offer** — deterministic rules score 0–100 and cap the EMI by
   verified monthly surplus. The manager makes the final decision.

![Sign in — Google, email, one-click demo roles](assets/01-login-google-demo-access.png)
![Document analysis — reading, checking, scoring](assets/03-document-analysis.png)

## Three roles, one product

- **Business Applicant** — score with reasons, safe amount/tenure,
  analytics, EMI what-if, document checklist, next best action, credit
  memo and explanation in Indian languages.
- **Bank Manager** — portfolio analytics and a filtered, paginated
  approval queue (status, language, score band, GST mismatch) across a
  100,000+ synthetic portfolio; inspect evidence with source chips;
  approve / hold / reject with a reason, audited.
- **Admin** — read-only oversight of applicants, managers and
  applications. Admin cannot change a score or approve a loan.

![Applications queue — QuickDeals 62 held for GST verification](assets/04-applications-queue-held.png)
![Admin platform analytics](assets/05-admin-analytics.png)
![13 Indian languages](assets/06-thirteen-indian-languages.png)

## The design choice that matters

**The model extracts facts. Deterministic code makes the decision.**
A loan score must never change because a model felt different that day.

| Factor | Weight |
|---|---|
| Cashflow stability | 25 |
| Repayment capacity | 25 |
| Customer concentration | 20 |
| Banking discipline | 15 |
| Documentation integrity | 15 |

GST-vs-bank mismatch above 25% **holds** the case for verification —
a verify flag, never proof of fraud. Duplicate invoices are detected.
EMI is capped at 60/45/30% of verified surplus by score band
(illustrative 14% p.a. until lender calibration).

### Demo results (synthetic businesses, labelled synthetic)

| Business | Score | Outcome |
|---|---|---|
| Sri Lakshmi Kirana | 88 | ₹14.9 lakh / 36 months |
| Ananya Textiles | 68 | ₹5.4 lakh / 24 months |
| City Mobile Accessories | 64 | ₹3.9 lakh / 24 months |
| Ravi Traders | 41 | ₹80,000 / 18 months |
| QuickDeals Wholesale | 62, held | GST vs bank mismatch → verification, no recommendation |

## Architecture

FastAPI + deterministic Python scoring engine · Gemini document
extraction and memo drafting · Firebase Auth (Google + email + demo) ·
Cloud Firestore (users, applications, documents, decisions/audit) ·
deployed on **Google Cloud Run (asia-south1)**. Secrets via environment
variables only; masked IDs; role isolation; admin read-only.

## Try it

Open the [live product](https://easyloan-ai-136069590387.asia-south1.run.app)
and use a one-click demo account (Business / Bank Manager / Admin) —
synthetic accounts, no sign-up wall. Sample document packs reproduce
the exact demo scores above.

Local run (summary): create a Python venv, install requirements, set
Gemini/Firebase environment variables, run the FastAPI app with
uvicorn on port 8080. Without keys the app serves labelled synthetic
fallback data.

## Honest status

Demo data is synthetic and labelled. Scoring weights are illustrative
until calibrated with lender data. Applicant explanation and credit
memo translate in-product (Telugu/Hindi verified); 13-language support
is built in with Urdu RTL, full interface translation in progress. The
lender makes the final decision — always.

## Ownership

EasyLoan AI is created and owned by **Kondru SharathChandra**. All
rights reserved — see [LICENSE_NOTICE.md](LICENSE_NOTICE.md).
Evaluation use for Gemini 4 Sprints judging is permitted; copying,
replication, redistribution or commercial use requires prior written
permission.
