# Deployment Instructions

## Local development

```bash
npm install
npm run seed     # optional: demo accounts + sample data
npm run dev      # http://localhost:3000
```

Demo credentials created by the seed script (prototype only):

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@afferentinfluence.com` | `admin-demo-2026` |
| Employee | `employee@example.com` | `employee-demo-2026` |

All portal state lives in `data/` (SQLite database, uploaded videos, dev session secret). Delete the folder to reset.

## Requirements

- **Node.js 22.5+** (the portal uses the built-in `node:sqlite` module; developed on Node 24).
- Persistent writable disk for `data/` (database + uploaded videos).

## Production build

```bash
npm run build
npm run start    # serves on PORT (default 3000)
```

Set these environment variables in production:

| Variable | Purpose |
| --- | --- |
| `SESSION_SECRET` | **Required.** 32+ random bytes (e.g. `openssl rand -hex 32`) used to sign session cookies. Without it a dev secret is generated on disk. |
| `PORT` | Optional. Port for `next start`. |

## Hosting notes

**A VM/container host (Render, Railway, Fly.io, DigitalOcean, EC2) is the right fit for this prototype** because it needs a persistent disk for SQLite and video files:

1. Provision a service with a persistent volume mounted at the app's `data/` path.
2. `npm ci && npm run build`, start with `npm run start`.
3. Put the service behind HTTPS (the session cookie is `Secure` in production).
4. Run `npm run seed` once (or register the first account and promote it to admin by updating its `role` in the database).

**Vercel/serverless is fine for the marketing site but not for the portal as-is** — serverless filesystems are ephemeral, so first migrate the database to a managed Postgres and video storage to S3/GCS (see the trade-offs table in `architecture.md`).

## Docker (fastest path to a beta deploy)

A `Dockerfile` is included; any container host with a persistent volume works:

```bash
docker build -t cr-platform .
docker run -d -p 3000:3000 \
  -v cr-data:/app/data \
  -e SESSION_SECRET=$(openssl rand -hex 32) \
  cr-platform
```

Seed the demo accounts once (optional): `docker exec <container> npm run seed`.

> UNVERIFIED — to confirm locally, run: `docker build -t cr-platform .` (Docker was not available on the development machine).

## Backups

Everything worth backing up is in `data/`:
- `portal.db` (+ `-wal`/`-shm` files) — accounts, assessments, recommendations, leads
- `uploads/` — assessment videos

A nightly copy of that folder is a sufficient backup strategy at prototype scale.
