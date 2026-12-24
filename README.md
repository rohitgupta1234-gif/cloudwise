# CloudWise — Cloud Computing Advisor

[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646cff.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4.svg)](https://tailwindcss.com/)
[![Tests](https://img.shields.io/badge/Vitest-12%20passing-10b981.svg)](https://vitest.dev/)

- **Live Demo (Vercel):** https://cloudwise-deployment.vercel.app
- **GitHub Repository:** https://github.com/rohitgupta1234-gif/cloudwise

An interactive, beginner-friendly web application for students and aspiring cloud engineers to compare **IaaS, PaaS, and SaaS**, select the right **deployment model** (Public, Private, Hybrid, Community), estimate monthly cloud costs with a fictional **ABES Cloud** rate card, and simulate **24-hour auto-scaling** directly in the browser.

> **Educational Simulation Notice:** CloudWise is an educational project built for learning and academic demonstration. **ABES Cloud** and all of its pricing are fictional. Cost estimates and auto-scaling metrics are deterministic simulations—they do **not** provision real cloud resources, require AWS/Azure/GCP credentials, or reflect actual cloud-provider billing.

---

## Problem Statement

Students and beginners learning cloud computing often struggle to connect theoretical concepts—like IaaS vs. PaaS vs. SaaS, Public vs. Private vs. Hybrid Cloud, OpEx vs. CapEx, and elastic scaling—to practical architectural and cost decisions. CloudWise turns those concepts into an interactive, visual decision-support tool.

## Project Objectives

- Help beginners distinguish **cloud service models** (IaaS, PaaS, SaaS) from **deployment models** (Public, Private, Hybrid, Community).
- Provide transparent, deterministic cost modeling using a simplified fictional **ABES Cloud** rate card (INR ₹).
- Demonstrate how auto-scaling thresholds, min/max limits, and cooldown periods affect capacity and cost over 24 hours.
- Reinforce core exam and viva topics through analogies, shared responsibility visuals, flashcards, and a scored quiz.
- Keep the entire application runnable in the browser with no backend, no paid APIs, and no cloud credentials required.

## Features

1. **Dashboard** — Summarizes saved scenarios, estimated monthly cost, recommended service and deployment models, latest 24-hour simulation status, onboarding guidance for new users, quick-action cards, and a live IaaS/PaaS/SaaS cost overview chart.
2. **Cloud Model Advisor** — A transparent, 7-question rule-based scoring engine that recommends a **Service Model** (IaaS, PaaS, SaaS) and a **Deployment Model** (Public, Private, Hybrid, Community) independently. Shows confidence scores, score breakdowns, advantages/limitations, responsibility splits, comparison table, and a one-click **Calculate Estimated Cost** transfer button.
3. **ABES Cloud Cost Calculator** — Computes monthly and annual costs with conditional inputs per service model and deployment model, including **Hybrid Cloud** public/private split sliders, **Private Cloud** fixed infrastructure fees, **Community Cloud** shared charges, input validation, formula-by-formula breakdowns, side-by-side bar chart and table, **CSV export**, and **Save Report**.
4. **24-Hour Auto-Scaling Simulator** — Deterministic hourly simulation supporting 5 workload profiles (*Normal Day*, *Morning Traffic Spike*, *Evening Peak*, *Sudden Traffic Surge*, and an editable *Custom Workload*). Includes Start / Pause / Reset / Run Full 24 Hours playback, CPU %, active instance count, and hourly cost charts, honest savings vs. fixed-capacity comparison, inspection table, and CSV export.
5. **Cloud Concepts Learning Center** — Exam- and viva-ready explanations of the 5 NIST characteristics, service model analogies, shared responsibility diagram, deployment models, cloud economics (CapEx/OpEx, pay-as-you-go, elasticity, economies of scale), interactive flashcards, and a 5-question MCQ quiz with explanations and LocalStorage best-score tracking.
6. **Saved Reports** — LocalStorage-persisted report manager supporting view modal, Load in Calculator, inline rename, delete confirmation, and CSV export.
7. **About Project** — Project metadata, ABES Engineering College attribution, tech stack badges, and educational disclaimer.

## Cloud Computing Concepts Demonstrated

- **NIST 5 Essential Characteristics**: On-demand self-service, broad network access, resource pooling, rapid elasticity, measured service.
- **Service Models vs. Deployment Models**: Clearly separated architectural decisions (e.g., IaaS can run on Public, Private, or Hybrid infrastructure).
- **Shared Responsibility Model**: Interactive customer vs. provider layer matrix across IaaS, PaaS, and SaaS.
- **Cloud Economics**: CapEx vs. OpEx, fixed vs. variable costs, underutilized capacity, pay-as-you-go pricing.
- **Elasticity & Cooldown**: Threshold-based scale-out / scale-in rules, min/max capacity bounds, and cooldown periods to prevent flapping.

## Technology Stack

- **Frontend**: React 19, TypeScript 5.7
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS 4 (class-based Light & Dark mode)
- **Charts**: Recharts 2
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Testing**: Vitest 3
- **Persistence**: Browser `localStorage` (no backend or external API keys required)

## Architecture

```text
src/
├── components/
│   ├── common/          # Reusable Badge, SectionHeader, Toast
│   └── layout/          # Responsive AppLayout (desktop sidebar + mobile drawer)
├── context/
│   └── CloudWiseContext.tsx   # Shared state & LocalStorage sync
├── data/
│   ├── pricing.ts       # Centralized fictional ABES Cloud rate card (INR ₹)
│   ├── workloads.ts     # Deterministic 24-hour workload profiles
│   └── cloudConcepts.ts # NIST, analogies, economics, flashcards, quiz
├── pages/
│   ├── Dashboard.tsx
│   ├── CloudAdvisor.tsx
│   ├── CostCalculator.tsx
│   ├── AutoScalingSimulator.tsx
│   ├── CloudConcepts.tsx
│   ├── SavedReports.tsx
│   └── About.tsx
├── utils/
│   ├── recommendationEngine.ts # Rule-based service & deployment scoring
│   ├── costCalculator.ts       # Deterministic cost formulas & validation
│   ├── autoScaling.ts          # 24-hour CPU, scaling & cooldown engine
│   ├── csvExport.ts            # Cost, simulation & report CSV exporters
│   ├── storage.ts              # Safe LocalStorage helpers
│   └── __tests__/cloudwise.test.ts
├── types/index.ts
├── App.tsx
└── main.tsx
```

## Fictional ABES Cloud Pricing Assumptions (INR ₹)

| Category | Resource | Rate |
|---|---|---:|
| Compute | Basic VM (`1 vCPU · 2 GB RAM`) | ₹3 / instance-hour |
| Compute | Standard VM (`2 vCPU · 4 GB RAM`) | ₹6 / instance-hour |
| Compute | High-Performance VM (`4 vCPU · 16 GB RAM`) | ₹12 / instance-hour |
| Compute | Managed Application Runtime (PaaS) | ₹8 / runtime-hour |
| Licensing | SaaS User License | ₹250 / user/month |
| Storage | Standard Storage | ₹2 / GB/month |
| Storage | Premium Storage | ₹5 / GB/month |
| Storage | Backup Storage | ₹1 / GB/month |
| Networking | Data Transfer Out | ₹1 / GB |
| Networking | Load Balancer (optional) | ₹100 / month |
| Networking | Static Public IP (optional) | ₹50 / month |

### Cost Formulas

- `Monthly Compute Hours = Instances × Hours Per Day × Operating Days Per Month`
- `Monthly Compute Cost = Monthly Compute Hours × Hourly Resource Rate`
- `Monthly Storage Cost = Storage GB × Monthly Storage Rate`
- `Monthly Data Transfer Cost = Outbound GB × ₹1/GB`
- `Monthly Total (IaaS / PaaS) = Compute + Storage + Data Transfer + Optional Charges + Applicable Fixed Costs`
- `Monthly Total (SaaS) = User Licenses × ₹250` (+ optional add-ons only when explicitly enabled)
- `Estimated Annual Cost = Monthly Total × 12`

## Auto-Scaling Simulation Logic

Each active instance provides a nominal capacity of **100 demand units** at 100% CPU:

```text
Estimated CPU (%) = min(100, (demand / (activeInstances × 100)) × 100)
```

- If estimated CPU exceeds the **scale-out threshold**, add `scalingIncrement` instances (clamped to `maxInstances`).
- If estimated CPU falls below the **scale-in threshold**, remove `scalingIncrement` instances (clamped to `minInstances`).
- A **cooldown period** (`ceil(cooldownMinutes / 60)` hourly steps) prevents consecutive scaling oscillations.
- If auto-scaling costs **more** than the fixed baseline under a specific configuration, CloudWise reports the extra cost honestly rather than forcing savings.

## Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/rohitgupta1234-gif/cloudwise.git
cd cloudwise

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open `http://localhost:5173/` in your browser.

### Tests & Production Build

```bash
# Run unit tests (Vitest)
npm test

# Type-check and build for production
npm run build

# Preview production build locally
npm run preview
```

## Deployment on Vercel

CloudWise is preconfigured with [vercel.json](./vercel.json) (`framework: vite`, `buildCommand: npm run build`, `outputDirectory: dist`).

1. Import `rohitgupta1234-gif/cloudwise` in [Vercel](https://vercel.com/).
2. No environment variables or API keys are required.
3. Click **Deploy**. Future pushes to `main` trigger automatic production deployments.

## Known Limitations

- **Educational simulation only**: ABES Cloud rates are fictional and do not reflect live AWS, Azure, or Google Cloud billing.
- **Client-side persistence**: Saved reports and quiz best scores are stored in browser `localStorage` and do not sync across devices or browsers.
- **Simplified auto-scaling model**: CPU utilization is computed deterministically from relative hourly demand rather than live container/VM telemetry.
- **Bundle optimization**: Vendor libraries (`recharts`, `framer-motion`, `lucide-react`) are split into separate chunks via Vite `manualChunks` for faster caching.
- **Dependency audit advisory**: `npm audit --omit=dev` reports **0 production vulnerabilities**. `npm audit` reports 3 dev-only advisories (1 moderate in `@vitest/mocker`, 2 critical in `tinypool` via `vitest@3.x`) whose fix requires a breaking upgrade to `vitest@5.x`. `recharts@2.x` also displays a deprecation notice. Do **not** run `npm audit fix --force` blindly without checking compatibility.

## Future Improvements

- Add code splitting (`React.lazy`) to reduce the main JS bundle chunk size.
- Support exporting comparison reports as formatted PDF files.
- Add multi-region fictional latency and redundancy modeling in the Cost Calculator.
- Expand the quiz bank with randomized question sets and exam timer mode.

## Author & Institution

**Rohit Gupta** · ABES Engineering College  
GitHub: [@rohitgupta1234-gif](https://github.com/rohitgupta1234-gif)
