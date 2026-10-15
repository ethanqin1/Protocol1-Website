# Phase 3 — Mobile App Integration

## Current state

Corporate Readiness / Afferent Influence operates custom iOS and Android apps today. This document defines how the new web platform and those apps share accounts and data, and describes the working proof-of-concept shipped in this repo.

## Integration architecture

**Principle: the web platform is the system of record.** The website's backend owns identity, assessments, videos, and recommendations; the mobile apps become API clients of it. This avoids two user stores and makes every future capability (AI scoring, new assessment types) land on both surfaces at once.

```
 iOS app ─┐                       ┌─ Employee portal (web)
          ├── HTTPS /api/v1 ──────┤
 Android ─┘   Bearer tokens       └─ Admin dashboard (web)
                    │
             Shared backend: accounts, assessments,
             videos, recommendations, scores
```

## Shared account structure

- One `users` record per person, keyed by email, with a single credential set.
- Web sessions use signed cookies; mobile clients exchange the same credentials for a **long-lived bearer token** (`api_tokens` table, one row per device, SHA-256 hashed at rest, individually revocable).
- Roles (`employee` / `admin`) apply identically to both surfaces.

## API requirements (defined this phase)

| Requirement | Status |
| --- | --- |
| Token issuance from shared credentials | ✅ Implemented (`POST /api/v1/auth/token`) |
| Profile fetch | ✅ Implemented (`GET /api/v1/me`) |
| Assessment list incl. status, scores, recommendations | ✅ Implemented (`GET /api/v1/assessments`) |
| Scheduling from mobile | ✅ Implemented (`POST /api/v1/assessments`) |
| Video upload from mobile | Designed, not built — needs multipart or direct-to-storage upload; follows the same auth |
| Push notification on new recommendation | Future — requires APNs/FCM integration |
| Token refresh/rotation & remote sign-out | Future — add expiry + refresh endpoint before production |

## Proof-of-concept: account synchronization (stretch goal ✅)

The PoC demonstrates that an account created on the website is immediately usable from a "mobile" client, and that data written by the mobile client appears on the web:

```bash
# 1. Register on the website (or use the seeded employee), then from "mobile":
curl -s -X POST http://localhost:3000/api/v1/auth/token \
  -H 'Content-Type: application/json' \
  -d '{"email":"employee@example.com","password":"employee-demo-2026","device":"iphone-15"}'
# → { "token": "cr_…", "user": { … } }

# 2. Fetch the same profile the web portal shows:
curl -s http://localhost:3000/api/v1/me -H "Authorization: Bearer cr_…"

# 3. Schedule an assessment from mobile…
curl -s -X POST http://localhost:3000/api/v1/assessments \
  -H "Authorization: Bearer cr_…" -H 'Content-Type: application/json' \
  -d '{"type":"Movement Screen","scheduledFor":"2026-08-01T09:00","notes":"Booked from the app"}'

# …and it instantly appears in the web portal and the admin review queue.
```

## Long-term platform roadmap

1. **Now (prototype)** — shared accounts + read/schedule API (this repo).
2. **Production hardening** — Postgres + object storage; token expiry/refresh; rate limiting; OpenAPI spec for the mobile team; staging environment.
3. **Mobile parity** — video capture/upload from the apps; push notifications for recommendations; offline caching of programs.
4. **Single sign-on** — if the client base demands it, put an identity provider (e.g. OIDC) in front of both web and mobile; the bearer-token pattern maps cleanly onto OAuth access tokens.
5. **AI-assisted scoring** — server-side pose estimation on uploaded videos feeding the same `score` field both surfaces already display (see `ai-assessment-research.md`).
