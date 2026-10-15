# Afferent Influence — Workforce Readiness Platform

Custom website and employee assessment platform for the Corporate Readiness / Afferent Influence workforce readiness, injury prevention, and movement assessment business. Built with Next.js 16 (App Router), TypeScript, and Tailwind CSS 4.

**Tagline:** *We've Got Your Back*

## What's here

| Surface | Routes | Purpose |
| --- | --- | --- |
| Marketing site (Phase 1) | `/`, `/solutions`, `/industries`, `/platform`, `/resources`, `/about`, `/contact` | Lead generation for employer decision-makers; the demo-request form feeds the admin Leads view |
| Employee portal (Phase 2) | `/portal`, `/portal/register`, `/portal/dashboard`, `/portal/assessments`, `/portal/progress`, `/portal/profile` | Account creation, secure login, assessment scheduling, movement-video upload, recommendations and progress tracking |
| Admin dashboard (Phase 2) | `/admin`, `/admin/assessments`, `/admin/employees`, `/admin/leads` | Video review, assessment status tracking, employee records, recommendations, lead pipeline |
| Mobile API PoC (Phase 3) | `/api/v1/auth/token`, `/api/v1/me`, `/api/v1/assessments` | Shared-account proof-of-concept for the existing iOS/Android apps |

## Quick start

```bash
npm install
npm run seed   # demo accounts + sample data
npm run dev    # http://localhost:3000
```

Demo credentials (prototype only):

- **Admin** — `admin@afferentinfluence.com` / `admin-demo-2026`
- **Employee** — `employee@example.com` / `employee-demo-2026`

Portal data (SQLite DB, uploaded videos) lives in `data/` and is gitignored; delete the folder to reset. Requires Node.js 22.5+ (uses built-in `node:sqlite`).

## Documentation

- [`deliverables/`](deliverables/) — research & inspiration deck and the final project presentation (PPTX)
- [`docs/architecture.md`](docs/architecture.md) — system architecture, data model, security model
- [`docs/deployment.md`](docs/deployment.md) — deployment instructions and hosting guidance
- [`docs/maintenance.md`](docs/maintenance.md) — routine maintenance and common operations
- [`docs/mobile-integration.md`](docs/mobile-integration.md) — Phase 3 integration architecture, API reference, roadmap
- [`docs/ai-assessment-research.md`](docs/ai-assessment-research.md) — AI movement-assessment feasibility recommendation
- [`docs/project-status.md`](docs/project-status.md) — status against the internship project checklist

> **Note for contributors:** this Next.js version has breaking changes vs. common documentation — read `node_modules/next/dist/docs/` first (see `AGENTS.md`). Middleware is `proxy.ts` here.
