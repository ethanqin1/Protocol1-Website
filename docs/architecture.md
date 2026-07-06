# System Architecture

## Overview

The platform is a single Next.js 16 application (App Router, TypeScript, Tailwind CSS 4) that serves three surfaces:

1. **Marketing website** — statically rendered pages (`/`, `/solutions`, `/industries`, `/platform`, `/resources`, `/about`, `/contact`) aimed at economic buyers (EHS, risk, HR, workers' comp, operations, executives).
2. **Employee assessment portal** (Phase 2) — authenticated area under `/portal` where employees register, schedule assessments, upload movement videos, and track recommendations and progress.
3. **Admin review dashboard** (Phase 2) — authenticated, role-gated area under `/admin` where practitioners review videos, manage assessment status and employee records, send recommendations, and work marketing leads.

A versioned REST API under `/api/v1` (Phase 3 proof-of-concept) demonstrates shared accounts between the website and the existing iOS/Android apps.

```
┌────────────────────────────────────────────────────────┐
│                      Next.js app                       │
│                                                        │
│  Marketing pages   /portal (employee)   /admin (staff) │
│        │                  │                  │         │
│        └──── Server Actions & Server Components ───────│
│                           │                            │
│  /api/v1 (mobile PoC)  /api/videos/[id] (streaming)    │
│                           │                            │
│                    src/lib/db.ts                       │
│              (node:sqlite → data/portal.db)            │
│              uploads → data/uploads/*                  │
└────────────────────────────────────────────────────────┘
```

## Key modules

| Module | Responsibility |
| --- | --- |
| `src/lib/db.ts` | All persistence. SQLite via Node's built-in `node:sqlite`; schema auto-migrates on first use. Typed accessor functions — no SQL elsewhere. |
| `src/lib/portal-constants.ts` | Client-safe shared constants (assessment types, status labels). No Node imports. |
| `src/lib/auth.ts` | scrypt password hashing, HMAC-signed stateless session cookies, `requireUser()` / `requireAdmin()` guards. |
| `src/lib/actions.ts` | Employee/marketing Server Actions: register, login, profile, schedule, video upload, demo request. Every action re-verifies the session. |
| `src/lib/admin-actions.ts` | Admin Server Actions: status changes, recommendations/reviews, lead handling. All gated by `requireAdmin()`. |
| `src/lib/api-auth.ts` | Bearer-token issuance/verification for `/api/v1` (SHA-256 hashed at rest). |
| `src/proxy.ts` | Optimistic route protection (cookie presence) for `/portal/*` and `/admin/*`. Real verification always happens server-side. |
| `src/app/api/videos/[id]/route.ts` | Authenticated video streaming with HTTP Range support (owner or admin only). |
| `scripts/seed.mjs` | Seeds demo admin/employee accounts and sample data (`npm run seed`). |

## Data model

```
users            1 ──< assessments 1 ──< videos
 (role:           (status: scheduled →     (files in data/uploads,
  employee|admin)  video_submitted →        metadata in DB)
                   under_review →
                   completed; score 0–100)
                 1 ──< recommendations (authored by admin)
users 1 ──< api_tokens        (mobile PoC, SHA-256 hashed)
demo_requests                 (marketing leads, no FK)
```

## Security model

- **Passwords**: scrypt with a random 16-byte salt per user; constant-time comparison.
- **Sessions**: `uid.expiry.hmac` cookie signed with SHA-256 HMAC; `httpOnly`, `SameSite=Lax`, `Secure` in production; 14-day expiry. Secret from `SESSION_SECRET` env var (a dev secret is generated into `data/session-secret` otherwise).
- **Authorization**: `proxy.ts` is optimistic only; every page, Server Action, and route handler independently verifies the session and (where relevant) resource ownership or the admin role.
- **Uploads**: stored under random filenames outside `public/`; served only through the authenticated streaming route; type/size validated (video/*, ≤200MB).
- **API tokens**: opaque 32-byte random strings; only hashes stored.

## Deliberate prototype trade-offs

| Choice | Why | Production path |
| --- | --- | --- |
| SQLite on local disk | Zero-dependency demo; instant setup | Postgres (managed), same accessor interface in `db.ts` |
| Videos on local disk | No cloud account needed for the prototype | S3/GCS + signed URLs; direct-to-bucket uploads |
| Stateless HMAC sessions | Simple, no session table | Same design scales; add revocation list or move to a managed auth provider |
| Server Action uploads (250MB body limit) | Simplest end-to-end flow | Pre-signed direct uploads to object storage with progress UI |
| No email verification / password reset | Out of prototype scope | Transactional email provider + signed reset tokens |
