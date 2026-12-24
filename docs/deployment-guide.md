# Deployment Guide

## Current Deployment Signals

- Framework: Next.js 16 (Node runtime)
- No repository CI workflow files were detected under `.github/workflows` during this scan
- Build command: `npm run build`
- Start command: `npm run start`

## Required Environment Variables

- `DATABASE_URL`
- `DIRECT_URL`
- `NEXT_PUBLIC_APP_URL`
- Optional provider vars from `.env.example` (SMS/payment integrations)
- `MIGRATE_DATABASE_URL` (docker compose only, optional): see Database Roles below

## Minimal Deployment Pipeline

1. Install dependencies: `npm ci`
2. Generate Prisma client: `npx prisma generate` (already part of build)
3. Build app: `npm run build`
4. Run app: `npm run start`

## Database Roles (production VPS)

Production uses two Postgres roles on `bakery_db`:

| Role | Rights | Used by |
|---|---|---|
| `bakery` | superuser, owns the schema (`POSTGRES_USER`) | `migrate` service via `MIGRATE_DATABASE_URL`, backups, manual admin |
| `bakery_app` | `SELECT/INSERT/UPDATE/DELETE` on `public` tables only; no DDL, no `TRUNCATE`, no `_prisma_migrations`, no `CONNECT` to `postgres` | `web` service via `DATABASE_URL` and `DIRECT_URL` |

- `docker-compose.yml` runs `migrate` with `MIGRATE_DATABASE_URL` (falls back to `DATABASE_URL`) and
  blanks `POSTGRES_PASSWORD` / `MIGRATE_DATABASE_URL` inside `web`.
- Default privileges (`ALTER DEFAULT PRIVILEGES FOR ROLE bakery IN SCHEMA public …`) grant
  `bakery_app` the same rights on tables and sequences that later migrations create, so a new
  migration needs no manual `GRANT`, as long as it runs as `bakery`.
- A feature that needs more than DML at runtime (new extension, `TRUNCATE`, DDL) needs an explicit
  grant to `bakery_app`; do not switch the web app back to `bakery`.

## Database Requirements

- PostgreSQL must be reachable from deployment environment
- Apply Prisma migrations before traffic cutover
- Keep the database in the same region as the app: see [Known Issues](./known-issues.md) for the
  current Vercel `sin1` ↔ VPS latency problem

## Suggested CI Checks (to add)

- `npm run lint`
- Type check (`npx tsc --noEmit -p tsconfig.json`)
- Build verification (`npm run build`)
