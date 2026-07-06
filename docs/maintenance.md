# Maintenance Guide

## Routine tasks

| Task | How | Cadence |
| --- | --- | --- |
| Dependency updates | `npm outdated`, then `npm update`; re-run `npm run build && npm run lint` | Monthly |
| Security patches | `npm audit` and Dependabot/GitHub alerts | As flagged |
| Back up `data/` | Copy `data/portal.db*` and `data/uploads/` | Nightly in production |
| Disk usage | Videos accumulate in `data/uploads`; prune videos for assessments completed > N months if space is tight (delete row in `videos` + file) | Quarterly |
| Rotate `SESSION_SECRET` | Set a new value and restart — all users are signed out | On staff departure / suspected leak |

## Common operations

**Promote a user to admin**

```bash
sqlite3 data/portal.db "UPDATE users SET role='admin' WHERE email='person@company.com';"
```

**Reset a forgotten password** (no self-service reset in the prototype)

```bash
node -e "
const { scryptSync, randomBytes } = require('crypto');
const salt = randomBytes(16).toString('hex');
console.log(salt + ':' + scryptSync(process.argv[1], salt, 64).toString('hex'));
" 'new-temp-password'
# then:
sqlite3 data/portal.db "UPDATE users SET password_hash='<output>' WHERE email='person@company.com';"
```

**Inspect data**

```bash
sqlite3 data/portal.db ".tables"
sqlite3 data/portal.db "SELECT id, email, role FROM users;"
sqlite3 data/portal.db "SELECT id, user_id, type, status FROM assessments ORDER BY id DESC LIMIT 10;"
```

**Revoke all mobile API tokens for a user**

```bash
sqlite3 data/portal.db "DELETE FROM api_tokens WHERE user_id=<id>;"
```

## Codebase conventions

- All SQL lives in `src/lib/db.ts`; pages/actions call typed functions only.
- Schema changes: add `ALTER TABLE`/`CREATE TABLE` statements guarded with `IF NOT EXISTS` in both `src/lib/db.ts` and `scripts/seed.mjs` (they carry duplicate schema on purpose so the seed script stays standalone).
- Constants shared with client components go in `src/lib/portal-constants.ts` (must stay free of Node imports).
- New protected pages: add the path to the `matcher` in `src/proxy.ts` **and** call `requireUser()`/`requireAdmin()` in the page — the proxy check is optimistic only.
- This Next.js version has breaking changes vs. older docs; consult `node_modules/next/dist/docs/` (per `AGENTS.md`) before framework-level changes. Notably, middleware is `proxy.ts` here.

## Troubleshooting

| Symptom | Likely cause / fix |
| --- | --- |
| "database is locked" errors | Multiple server processes sharing one SQLite file — run a single instance, or migrate to Postgres |
| Everyone signed out after deploy | `SESSION_SECRET` changed (or dev secret in `data/` was wiped) — expected on rotation |
| Video won't play | File missing from `data/uploads` (check `videos.stored_name`); or the viewer isn't the owner/admin (401/403 from `/api/videos/[id]`) |
| Upload fails at ~250MB | Server Action body limit in `next.config.ts` (`bodySizeLimit`); app-level cap is 200MB in `src/lib/actions.ts` |
| Build warns about multiple lockfiles | Harmless in git worktrees; set `turbopack.root` if it bothers CI |
