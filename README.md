# SkillSetu (कौशलसेतू)

> **AI Career Guidance, NSQF Skill-Gap & PMKVY 4.0 Analytics Platform for Indian Students**

[![React](https://img.shields.io/badge/React-19-2563EB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)](https://vercel.com/)
[![Tests](https://img.shields.io/badge/Tests-19%2F19_Passing-2E8B57)](./src/tests/runAllTests.ts)
[![NSQF](https://img.shields.io/badge/NSQF-Levels_3--8-F28C28)](https://www.msde.gov.in/)

---

## Overview

**SkillSetu** helps **ITI, Polytechnic, Diploma, and UG students** across India bridge the gap between their current skills and real industry roles.

Instead of generic career advice, SkillSetu combines **deterministic NSQF-aligned skill-gap scoring**, **personalized 8-week learning pathways**, **live PMKVY 4.0 / Skill India Digital analytics**, and **server-side Gemini AI guidance** in one platform.

---

## Key Features

- **Career Ladder Progression** — 4 vocational rungs from Starter (NSQF Level 4) to Specialist (Level 7) with salary bands and micro-advancement tracking.
- **Explain-and-Challenge Scoring** — Transparent role fit score with **Stepping-Stone Role** guidance for learners below 50% readiness.
- **Interactive What-If Simulator** — Preview how improving specific skills changes your readiness and role fit in real time.
- **Multi-Modal Skill Calibration** — Diagnostic quizzes, resume/project upload (`.pdf`, `.docx`, `.txt`), and DigiLocker / NCVT credential verification.
- **8-Week Learning Pathways** — Hour-budgeted roadmaps mapped to **SWAYAM**, **NPTEL**, **PMKVY 4.0**, and **NAPS** apprenticeships.
- **PMKVY 4.0 Dashboard Hub** — Live Skill India Digital Power BI embeds, state & sector benchmarks, CSV export, and 40-response beta student survey insights.
- **AI Analyst & Career Mentor** — Server-side Gemini endpoints for grounded PMKVY/survey insights and trilingual career mentoring.
- **College TPO & Cohort Analytics** — Student readiness roster, cohort skill-gap heatmap vs. industry demand, batch tracking, nudges, and CSV reports.
- **Live Traffic & Admin Calibration** — Configurable scoring weights plus privacy-friendly daily usage analytics backed by Firestore.
- **Accessible & Multilingual** — High-contrast **Light / Dark mode** with full **English**, **हिन्दी (Hindi)**, and **मराठी (Marathi)** support and strict per-user data isolation.

---

## Role-Based Portals

| Role | Capabilities |
| :--- | :--- |
| **Student** | Skill diagnostics, Career Ladder, What-If Simulator, 8-week roadmap, AI Mentor, DigiLocker verification |
| **Institution (TPO)** | Cohort readiness KPIs, Skill-Gap Heatmap, batch management, student roster, nudge dispatch, CSV export |
| **Mentor / Recruiter** | Verified learner profiles, endorsements, and NAPS apprenticeship alignment |
| **System Admin** | Live scoring-weight calibration and free-tier Firestore traffic & database overview |

---

## Scoring Formula

$$\text{Fit Score} = (0.60 \times \text{Measured Skills}) + (0.25 \times \text{Interest Fit}) + (0.15 \times \text{Market Demand})$$

- **60% Measured Skills** — Evaluated against target role NSQF competency thresholds (Levels 0–5).
- **25% Interest Fit** — Normalized overlap between student interests and role domain signals.
- **15% Market Demand** — Hiring demand calibrated to Indian vocational and tech sectors.

---

## Architecture & Tech Stack

```text
React 19 + TypeScript + Vite 8 + Tailwind CSS v4 (Frontend SPA)
        │
        ├── Firebase Auth & Firestore  ── User accounts, profiles, daily analytics & RBAC rules
        │
        └── Backend API (/api/*)
              ├── Vercel Serverless Functions  ── /api/*.ts (production deployment)
              └── Express + Python 3 Pipeline  ── server.ts + python/*.py (full-stack server)
                    ├── Live Skill India Digital (PMKVY) Power BI discovery
                    ├── MSDE state/sector dataset & 40-response survey analytics
                    └── Server-side Gemini AI (@google/genai) — key never exposed to client
```

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React, Motion |
| **Backend (Vercel)** | Node.js Serverless Functions (`/api/*`) + `vercel.json` rewrites |
| **Backend (Server)** | Express (`server.ts`) + Python 3 (`pmkvy_scraper.py`, `analytics_engine.py`) |
| **Database & Auth** | Firebase Authentication & Cloud Firestore (`firestore.rules`) |
| **AI** | `@google/genai` (strictly server-side via `GEMINI_API_KEY`) |
| **Testing** | Automated Node.js test suite via `tsx` (19/19 passing) |

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/pmkvy/live` | Live SIDH Power BI embeds, MSDE benchmarks, and beta survey analytics (`?refresh=true` supported) |
| `GET` | `/api/pmkvy/export.csv` | Download enriched state-wise PMKVY analytics as CSV |
| `POST` | `/api/ai/pmkvy-insights` | Grounded AI Analyst answering questions over PMKVY & survey data |
| `POST` | `/api/ai/mentor` | Trilingual (`en` / `hi` / `mr`) Setu AI Career Mentor |

> All AI API keys remain strictly on the server. Outbound PMKVY fetches are allowlisted to `www.skillindiadigital.gov.in` and `app.powerbi.com`.

---

## Project Structure

```text
├── api/                    # Vercel Serverless Functions (PMKVY, CSV, AI Mentor & Analyst)
│   ├── _lib/               # Shared HTTP, PMKVY dataset/fetcher, and Gemini helpers
│   ├── ai/                 # /api/ai/mentor & /api/ai/pmkvy-insights
│   └── pmkvy/              # /api/pmkvy/live & /api/pmkvy/export
├── python/                 # Python 3 scraper, analytics engine & reference AI pipeline
├── src/
│   ├── components/         # UI modules (student, institution, mentor, admin, pmkvy, auth, layout)
│   ├── context/            # AppContext & theme/language/auth state
│   ├── data/               # NSQF roles, ladders, question bank & seed profiles
│   ├── services/           # Firebase, PMKVY, Gemini, recommendation & storage services
│   └── tests/              # Automated test suite (19 tests)
├── firestore.rules         # Hardened Firestore security rules
├── server.ts               # Express full-stack server for local/container hosting
└── vercel.json             # Vite build & API/SPA rewrite configuration
```

---

## Quick Start

### Prerequisites
- **Node.js 20+** and **npm**
- *(Optional)* **Python 3.10+** for running local Python scripts via `server.ts`

### Local Setup

```bash
# 1. Clone the repository
git clone <your-repository-url>
cd skill-setu

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. Configure environment variables
cp .env.example .env
# Add your GEMINI_API_KEY inside .env (never commit .env)

# 4. Run automated tests (19/19)
npm test

# 5. Start full-stack dev server (http://localhost:3000)
npm run dev
```

### Useful Scripts

| Command | Action |
| :--- | :--- |
| `npm run dev` | Start development server on port `3000` |
| `npm run build` | Build production frontend bundle to `dist/` |
| `npm run lint` | Run TypeScript type check (`tsc --noEmit`) |
| `npm test` | Run all 19 automated unit & integration tests |

---

## Deploy on Vercel

1. Import your GitHub repository in **Vercel** (`vercel.json` is pre-configured with Vite build + API/SPA rewrites).
2. Add the environment variable under **Settings → Environment Variables**:
   - **Key:** `GEMINI_API_KEY`
   - **Value:** Your Gemini API key *(required for AI Analyst & AI Mentor)*
3. Deploy (or **Redeploy** after saving the key).

> The PMKVY Dashboard, state/sector analytics, beta survey insights, CSV export, and Firebase features work immediately without extra server configuration.

---

## Testing Coverage (19 / 19 Passing)

- **Suite 1 — Taxonomy & NSQF Alignment:** Role metadata, skill references, ladder progression, question bank.
- **Suite 2 — Recommendation Engine:** Gap calculation, interest fit, ranking, What-If deltas, stepping-stone triggers.
- **Suite 3 — Learning Pathway Builder:** Hour-budgeted 8-week curriculum generation.
- **Suite 4 — Storage & Persistence:** Profiles, assessments, certificates, mentor feedback, batches, JSON import/export.
- **Suite 5 — DigiLocker Verification:** Verified credential ingestion and skill level elevation.
- **Suite 6 — User Isolation:** Fresh accounts start clean with zero demo data leakage.

---

## Standards & Privacy

- **NSQF Aligned** — Mapped to MSDE vocational levels 3 through 8.
- **NCO Aligned** — Standardized Indian occupational classification codes.
- **Security & Privacy** — Server-side secrets, strict Firestore security rules, per-user data isolation, and DPDP Act 2023–aligned workflows.
