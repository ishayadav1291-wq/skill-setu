# SkillSetu (कौशलसेतू)
> **AI Career Guidance, Skill-Gap & PMKVY 4.0 Analytics Platform for Vocational Students in India**

[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-blue.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8.svg)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28.svg)](https://firebase.google.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000.svg)](https://vercel.com/)
[![Tests](https://img.shields.io/badge/Tests-19%20Passed-2E8B57.svg)](./src/tests/runAllTests.ts)
[![NSQF](https://img.shields.io/badge/NSQF-Levels%203--8-F28C28.svg)](https://www.msde.gov.in/)

---

## 🎯 What is SkillSetu?

**SkillSetu** helps **ITI, Polytechnic, Diploma, and UG students** in India find the right job, discover their missing skills, explore live **PMKVY 4.0** data, and get certified step-by-step.

Instead of guessing or asking generic AI, SkillSetu uses **clear math formulas**, real **NSQF job levels**, **DigiLocker verification**, and **server-side Gemini AI** grounded in live Indian skilling data.

---

## ❌ The Problem

* **High Unemployment**: Over 60% of technical diploma and ITI graduates struggle to find relevant jobs.
* **Vague Career Advice**: Generic websites say *"learn communication"* or *"study coding"* instead of specific workshop skills like *PLC Wiring*, *Safety PPE*, or *CNC G-Code*.
* **No Stepping-Stones**: A student aiming for a high-level job (e.g. ₹50k/mo) gets discouraged with a low score, without knowing they can take an intermediate job (e.g. ₹20k/mo) first.
* **Unverified Resumes**: Companies don't trust plain resume text; students have no easy way to prove practical skills.
* **Language Barrier**: Most tools are English-only. Vocational students need Hindi and Marathi.
* **Disconnected Skilling Data**: Students and colleges lack one clear view of PMKVY 4.0 trends, sector demand, and local placement gaps.

---

## ✅ The Solution

* **Accurate Match Score**: Calculates exact job readiness (%) using a clear, weighted formula.
* **Penalty Skills**: Shows exactly which 2–3 missing skills are pulling your score down.
* **"What-If" Simulator**: Move sliders on skills to see your job readiness jump in real-time.
* **Stepping-Stone Ladder**: Recommends bridge jobs when you are under 50% ready for your dream job.
* **DigiLocker & Skill India Digital**: Import official ITI trade certificates & marksheets with 1 click.
* **Free 8-Week Roadmap**: Week-by-week plan using free government courses (SWAYAM, NPTEL, Skill India, NAPS).
* **PMKVY 4.0 Dashboard Hub**: Live Skill India Digital Power BI embeds, state & sector benchmarks, CSV export, and 40-response beta student survey insights.
* **AI Analyst & Career Mentor**: Server-side Gemini AI answering PMKVY/survey questions and mentoring students in their language.
* **3 Languages + Dual Theme**: Available in **English**, **हिन्दी (Hindi)**, and **मराठी (Marathi)** with voice input plus **Light / Dark mode**.
* **4 Portals**: Separate dashboards for **Student**, **College TPO**, **Industry Recruiter**, and **Admin** (with live traffic overview).

---

## 🏛️ System Architecture

```text
+-------------------------------------------------------------------------------+
|                               1. USER INTERFACE                               |
|   * Student Home & Readiness Gauge       * Vocational Ladder & What-If Sliders|
|   * PMKVY 4.0 Live Dashboard & Survey    * College TPO Cohort & Heatmap       |
|   * 8-Week Learning Roadmap & AI Mentor  * Admin Calibration & Live Traffic   |
+---------------------------------------+---------------------------------------+
                                        |
                                        v
+-------------------------------------------------------------------------------+
|                            2. STATE & PERSISTENCE                             |
|   * Firebase Auth & Firestore: User accounts, profiles, daily traffic metrics |
|   * StorageService: Local sync fallback (isolated per user, zero demo leaks)  |
+---------------------------------------+---------------------------------------+
                                        |
                   +--------------------+--------------------+
                   |                                         |
                   v                                         v
+--------------------------------------+  +-------------------------------------+
|        3. CORE ALGORITHM ENGINE      |  |    4. BACKEND APIs & GOVT DATA      |
|  * Weighted Skill Gap Formula        |  |  * Vercel Serverless (/api/*)       |
|  * Semantic Interest Matching        |  |  * Express + Python 3 (server.ts)   |
|  * Stepping-Stone Role Finder        |  |  * SIDH PMKVY 4.0 Power BI & CSV    |
|  * 8-Week Pathway Generator          |  |  * DigiLocker, NAPS, SWAYAM, NPTEL  |
|  * Gemini AI (Server-Side Only)      |  |  * Hardened Firestore Rules         |
+--------------------------------------+  +-------------------------------------+
```

---

## 🔁 User Flow

```text
1. Sign In (Email / Firebase Auth)
   │ (Fresh account with 0 demo data)
   ▼
2. Quick Onboarding
   │ Enter Name, College, Trade (Electrical / Mech / CS), & Hours/Week
   ▼
3. Measure Skills
   ├── Take a 3-minute diagnostic quiz
   ├── Upload Resume / Project (.pdf, .docx, .txt)
   ├── Connect DigiLocker to auto-verify trade certificates
   └── Self-rate existing practical experience
   ▼
4. View Skill-Gap Report
   │ See Have (Green), Partial (Orange), and Missing (Red) skills
   ▼
5. Try What-If Simulator
   │ Move sliders to test: "If I learn PLC, how much does my job fit jump?"
   ▼
6. Follow 8-Week Roadmap & Ask AI Mentor
   │ Complete free certified modules budgeted to your weekly schedule
   ▼
7. Explore PMKVY 4.0 Dashboard & Apply
   │ Check state/sector trends and apply to NAPS apprenticeships (₹15k–₹18k/mo)
```

---

## 🧮 How the Score is Calculated

$$\text{Fit Score} = (0.60 \times \text{Skills}) + (0.25 \times \text{Interests}) + (0.15 \times \text{Market Demand})$$

* **60% Skills**: What you can actually do (Level 0 to 5).
* **25% Interests**: Your preferred technical areas.
* **15% Market Demand**: Real hiring trends in Indian industry.

---

## 🔌 Backend API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/pmkvy/live` | Live Skill India Digital Power BI embeds, MSDE stats & beta survey data |
| `GET` | `/api/pmkvy/export.csv` | Download state-wise PMKVY analytics CSV |
| `POST` | `/api/ai/pmkvy-insights` | Grounded AI Analyst for PMKVY & survey insights |
| `POST` | `/api/ai/mentor` | Trilingual (`en` / `hi` / `mr`) Setu AI Career Mentor |

> Works seamlessly on **Vercel** (Serverless Functions in `/api/*`) and locally via **Express + Python 3** (`server.ts`). API keys stay strictly on the server.

---

## 🛠️ Tech Stack

| Component | Technology |
|---|---|
| **Frontend** | React 19 + TypeScript 7 |
| **Styling** | Tailwind CSS v4 (Light & Dark Mode) |
| **Build Tool** | Vite 8 |
| **Icons & Motion** | Lucide React + Motion |
| **Voice** | Web Speech API (English, Hindi, Marathi) |
| **Backend** | Vercel Serverless Functions (`/api/*`) + Express + Python 3 |
| **AI** | `@google/genai` (Server-side Gemini API) |
| **Database & Auth** | Firebase Authentication & Cloud Firestore |
| **Testing** | Node.js Test Runner (`tsx`) |

---

## 🧪 Automated Tests (19 / 19 Passed)

Run the built-in test suite:
```bash
npm test
```

* **Suite 1**: NSQF levels and skill taxonomy consistency.
* **Suite 2**: Mathematical gap formulas, What-If simulation, and stepping-stone rules.
* **Suite 3**: 8-week curriculum builder and hour budgeting.
* **Suite 4**: Storage persistence across page reloads.
* **Suite 5**: DigiLocker certificate parsing and skill verification.
* **Suite 6**: Zero demo data leakage for new user logins.

---

## ⚡ Quick Start

```bash
# 1. Clone repository
git clone https://github.com/ishayadav1291-wq/skill-setu.git
cd skill-setu

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. Setup environment variables
cp .env.example .env
# Add your GEMINI_API_KEY inside .env (never commit .env)

# 4. Run all tests
npm test

# 5. Start full-stack development server
npm run dev
```

Open **`http://localhost:3000`** in your browser.

---

## 🚀 Deploy on Vercel

1. Import your GitHub repository in **Vercel** (`vercel.json` is pre-configured).
2. Add environment variable under **Settings → Environment Variables**:
   * **Key:** `GEMINI_API_KEY`
   * **Value:** Your Gemini API key *(needed for AI Analyst & AI Mentor)*
3. Click **Deploy** (or **Redeploy** after adding the key).

> Dashboard, state/sector analytics, beta survey, CSV export, and Firebase features work immediately.

---

## 👥 User Roles

1. **Student**: Test skills, view career ladders, try What-If sliders, follow roadmaps, and ask AI Mentor.
2. **College TPO**: Track batch readiness, view dark-blue Skill-Gap Heatmaps, send nudges, and export CSV reports.
3. **Industry Mentor / Recruiter**: Review verified candidates and endorse practical skills.
4. **Admin**: Tune formula weights ($w_{\text{skill}}$, $w_{\text{interest}}$, $w_{\text{demand}}$) and monitor live traffic & database counts.

---

## 📄 License & Standards
* **Standards**: Aligned with **NSQF**, **NCO Codes**, and **MSDE** guidelines.
* **Privacy & Security**: Server-side secrets, hardened Firestore rules, isolated user data, and **DPDP Act 2023** principles.
