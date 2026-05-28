# AegisIQ — AI Governance & Cyber Risk Cockpit

> An AI Governance & Cyber Risk Cockpit that helps organizations assess AI systems, vendor dependencies, cyber exposure, and compliance readiness through explainable risk scoring and executive reporting.

---

## Problem Statement

Organizations are deploying AI systems and third-party AI services faster than their governance, risk, and compliance functions can keep up. Most SMEs and consulting teams lack a structured way to:

- Identify and document their AI system portfolio
- Assess AI-specific risks (bias, explainability, vendor lock-in, data exposure)
- Map AI deployments against emerging frameworks like the EU AI Act and NIST AI RMF
- Communicate risk posture to executives and clients in plain language
- Track vendor dependencies that introduce third-party AI risk

AegisIQ fills this gap with a purpose-built risk cockpit for AI governance and cyber risk visibility.

---

## Target Users

- **Risk & Compliance teams** in SMEs navigating AI governance obligations
- **Consulting firms** delivering AI governance assessments to clients
- **CISOs and DPOs** seeking structured visibility into AI system risk
- **Startup founders** who need to demonstrate governance maturity to enterprise customers or investors
- **Internal audit teams** preparing for regulatory scrutiny of AI usage

---

## Key Features

| Module | Description |
|---|---|
| **Dashboard** | Executive-style overview: risk score, trends, KPI cards, category breakdown |
| **AI Systems Inventory** | Register and manage AI systems with metadata, owners, and classification |
| **Risk Assessment Engine** | 12-factor scored assessment with weighted categories and explainable scores |
| **Framework Mapping** | Readiness indicators against NIST AI RMF, EU AI Act, ISO 42001, GDPR |
| **Vendor Risk Management** | Vendor registry with risk scoring, DPA status, AI involvement, certifications |
| **Cyber Risk Checks** | 10 cyber hygiene checks (SPF, DKIM, DMARC, HTTPS, MFA, logging, etc.) |
| **Recommendations Engine** | Actionable risk reduction items with priority, effort, owner, due date |
| **Executive Reports** | Formatted risk summary with 30/60/90 day roadmap — print/export ready |
| **Audit Trail** | Timestamped log of all assessments, updates, reviews, and reports |
| **AI Risk Analyst** | Conversational assistant that queries portfolio data and answers risk questions |
| **Settings** | Company profile, risk appetite, regulatory exposure, framework preferences |

---

## Architecture Overview

```
aegisiq/
├── src/
│   ├── app/                        # Next.js App Router pages
│   │   ├── page.tsx                # Dashboard
│   │   ├── systems/                # AI Systems Inventory
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx       # System detail + assessment view
│   │   ├── assessment/             # Risk Assessment Engine
│   │   ├── vendors/                # Vendor Risk Management
│   │   ├── cyber/                  # Cyber Risk Checks
│   │   ├── recommendations/        # Recommendations Engine
│   │   ├── reports/                # Executive Reports
│   │   ├── framework/              # Framework Mapping
│   │   ├── audit/                  # Audit Trail
│   │   └── settings/               # Company Settings
│   ├── components/
│   │   ├── layout/                 # Sidebar, Header
│   │   ├── dashboard/              # AIAnalystPanel
│   │   └── shared/                 # RiskBadge, StatCard
│   └── lib/
│       ├── types/index.ts          # All TypeScript interfaces
│       ├── data/mock-data.ts       # Realistic sample data
│       ├── scoring/risk-scoring.ts # Scoring functions + color maps
│       └── ai/ai-analyst.ts        # AI analyst layer (mocked / API-ready)
├── .env.example
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15+ (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| UI Components | shadcn/ui |
| Icons | lucide-react |
| Charts | Recharts |
| Validation | Zod |
| AI Layer | Modular (mocked by default, OpenAI/Claude API-ready) |
| Database | Supabase-ready schema (currently mock data) |

---

## Data Model Overview

```typescript
Company         — organization profile, risk appetite, regulatory exposure
AISystem        — AI system registry with metadata and risk classification
RiskAssessment  — scored evaluation across 12 risk factors per system
RiskFactor      — individual factor: score, category, weight, explanation
Recommendation  — risk action item with priority, owner, effort, status
Vendor          — vendor registry with AI involvement, DPA, certifications
CyberCheck      — cyber hygiene check result with status and recommendation
FrameworkMapping — system → control readiness indicator per framework
AuditLog        — timestamped event log for all platform actions
Report          — generated executive report with key findings
```

---

## Risk Scoring Method

AegisIQ uses a transparent, explainable scoring methodology:

### Factor Scoring
Each risk factor is scored **1–5** by a human assessor:

| Score | Meaning |
|---|---|
| 1 | Minimal risk — strong controls in place |
| 2 | Low risk — adequate controls |
| 3 | Moderate risk — some gaps |
| 4 | High risk — significant exposure |
| 5 | Critical risk — no controls |

### Category Weights

| Category | Weight |
|---|---|
| Data Risk | 20% |
| Governance Risk | 20% |
| Cyber Risk | 20% |
| Vendor Risk | 15% |
| Compliance Readiness | 15% |
| Operational Impact | 10% |

### Score to Risk Level

| Score Range | Risk Level |
|---|---|
| 0 – 24 | Low |
| 25 – 49 | Medium |
| 50 – 74 | High |
| 75 – 100 | Critical |

Every score links to a factor explanation, so the result is always traceable.

---

## AI Governance Disclaimer

AegisIQ provides **risk signals**, **readiness indicators**, and **governance gap analysis** to support internal risk management decisions.

It does **not**:
- Certify compliance with any regulation or standard
- Replace legal, compliance, or cybersecurity professional advice
- Provide binding assessments of regulatory obligations

All outputs should be reviewed with qualified professionals before regulatory or legal action is taken.

---

## Setup Instructions

### Prerequisites

- Node.js 20+
- npm 9+

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/aegisiq.git
cd aegisiq

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Enable AI Analyst (Real LLM)

Add your API key to `.env.local` and replace the mock implementation in `src/lib/ai/ai-analyst.ts`:

```env
OPENAI_API_KEY=sk-...
# or
ANTHROPIC_API_KEY=sk-ant-...
```

The function signature and context object are already structured for a clean swap-in.

### Connect a Database

The type definitions in `src/lib/types/index.ts` map directly to a Prisma/Supabase schema:

1. Add `DATABASE_URL` to `.env.local`
2. Run `npx prisma init` and create a schema from the type definitions
3. Replace mock data imports with `prisma` queries or Supabase client calls

---

## Roadmap

- [ ] Supabase backend integration
- [ ] OpenAI / Claude AI Analyst with live portfolio context
- [ ] PDF export via `@react-pdf/renderer`
- [ ] Multi-tenant support (consulting firms managing multiple clients)
- [ ] Role-based access control (Risk Lead, Viewer, Auditor)
- [ ] Industry-specific assessment templates
- [ ] Scheduled re-assessments with change detection
- [ ] Webhook integration for cyber scan APIs (SecurityTrails, Shodan)
- [ ] EU AI Act conformity assessment workflow

---

## Example Use Cases

**Consulting Assessment** — A GRC consultant uses AegisIQ to deliver a structured AI governance assessment to a fintech client, registering their AI systems, scoring each one, and generating an executive report for a board meeting.

**Internal Risk Team** — A DPO at an e-commerce company maintains an inventory of AI tools across marketing, customer service, and operations — tracking vendor DPAs, flagging compliance gaps, and monitoring recommendations.

**Startup Governance Demo** — A B2B SaaS startup uses AegisIQ to demonstrate AI governance maturity to an enterprise prospect requesting evidence of their risk management approach.

---

## Why This Project Matters

The **EU AI Act** creates binding obligations for organizations that deploy high-risk AI systems. The **NIST AI Risk Management Framework** is becoming an industry standard. **ISO/IEC 42001** gives organizations a management system for responsible AI.

Most organizations — especially SMEs — have no structured approach to meeting these obligations. AegisIQ is designed to be the entry point: practical, explainable, and focused on outcomes over bureaucracy.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

MIT — see [LICENSE](LICENSE) for details.

---

*Built with Next.js · TypeScript · Tailwind CSS · shadcn/ui · Recharts*
