# Deployment Guide

Production (`https://bakery.lehieu.dev`) runs on one VPS with Docker Compose. Vercel is no longer
used. The app is the Next.js web shop plus the API that the `bakery-mobile` app calls.

## Topology

```
Browser / mobile app
  → Cloudflare (DNS + TLS)
  → Cloudflare Tunnel (cloudflared on the VPS, no inbound 80/443)
  → 127.0.0.1:3000  web container  (Next.js standalone, Dockerfile target `runner`)
  → db container    Postgres 16    (Docker network only, no published port)
```

| Piece | Where |
|---|---|
| VPS | Oracle Cloud, Ubuntu, user `ubuntu`; repo checked out at `~/bakery-web` |
| Compose project | `bakery-web`: services `db`, `migrate` (one-shot), `web` |
| Tunnel | `cloudflared.service`, config `/etc/cloudflared/config.yml`; `bakery.lehieu.dev → http://localhost:3000` |
| VPS-only files (untracked) | `~/bakery-web/.env` (mode `600`), `~/bakery-web/docker-compose.override.yml`, `~/bakery-web/ops/ci-deploy.sh`, `~/bakery-web/ops/cron.sh` |

`docker-compose.override.yml` adds what only production needs: the `db` service (`postgres:16-alpine`,
volume `pgdata`), the `migrate` command, `env_file: .env` for `web`, and binds `web` to
`127.0.0.1:3000`. `ops/Caddyfile` / `ops/CADDY.md` describe an older Caddy setup that is not in use.

## Release and deploy

Deploys are triggered only by a release tag; merging into `master` deploys nothing by itself.

1. Release branch and PR into `master` as described in [CONTRIBUTING.md](../CONTRIBUTING.md#release--hotfix).
2. Tag the merge commit on `master`: `git tag -a vX.Y.Z <sha> -m vX.Y.Z && git push origin vX.Y.Z`.
3. `.github/workflows/deploy.yml` SSHes to the VPS with a pinned host key (`VPS_HOST_KEYS`) and runs
   `deploy vX.Y.Z`. The deploy key is restricted in `authorized_keys` to the forced command
   `ops/ci-deploy.sh`, which accepts only a tag that is on `origin/master`, checks it out, and runs
   [`scripts/deploy-vps.sh`](../scripts/deploy-vps.sh).
4. `deploy-vps.sh` runs `docker compose up -d --build`: builds the image on the VPS, runs `migrate`
   (`prisma migrate deploy`), then starts `web` once `migrate` succeeded. It waits up to 120 s for
   HTTP 200 on `127.0.0.1:3000`.
5. The workflow publishes the GitHub Release with generated notes.

Watch it with `gh run watch`. If the deploy fails, check `sudo docker compose logs web migrate` on
the VPS.

**Rollback:** redeploy the previous tag from the VPS:
`cd ~/bakery-web && SSH_ORIGINAL_COMMAND="deploy vPREV" ops/ci-deploy.sh`. This does not undo a
migration; write a new forward migration instead.

## Database migrations

- Migrations run automatically on every deploy (the `migrate` service), as the owner role.
- Commit the migration with the schema change in the same PR (`prisma migrate dev --name <name>`
  locally; never `migrate reset` / `db push` against production).
- A migration must work on the live data, and with the previous app version still running for the
  few seconds between `migrate` and the new `web`.

## Database roles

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
- Roles are not part of `pg_dump`: after restoring onto a fresh server, recreate `bakery_app` and its
  grants before starting `web`.

**Manual access:** SSH to the VPS, then
`sudo docker exec -it bakery-web-db-1 psql -U bakery -d bakery_db`. From a GUI client (TablePlus),
use an SSH tunnel to the VPS and connect to the db container's IP on port 5432
(`sudo docker inspect bakery-web-db-1 --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}'`).

## Environment variables

`.env.example` lists every variable with a fake value. Production values live only in
`~/bakery-web/.env` on the VPS. The ones the deployment itself depends on:

| Variable | Used for |
|---|---|
| `DATABASE_URL`, `DIRECT_URL` | web → Postgres as `bakery_app` (`…@db:5432/bakery_db?schema=public`) |
| `MIGRATE_DATABASE_URL` | `migrate` → Postgres as `bakery` |
| `POSTGRES_PASSWORD` | `db` service bootstrap (blanked inside `web`) |
| `NEXT_PUBLIC_APP_URL` | build arg, inlined into the client bundle: changing it needs a rebuild |
| `CRON_SECRET`, `INCENTIVES_RECONCILE_TOKEN` | Bearer tokens the scheduled jobs send |

After editing `.env`, apply it with `sudo docker compose up -d web` (recreates `web` only when its
config changed).

## Scheduled jobs (systemd timers on the VPS)

| Timer | Schedule (UTC) | Runs |
|---|---|---|
| `bakery-expire.timer` | 17:00 daily (00:00 VN) | `ops/cron.sh expire` → `GET /api/cron/expire-unpaid-orders` |
| `bakery-reconcile.timer` | 17:30 daily (00:30 VN) | `ops/cron.sh reconcile` → `GET /api/incentives/reconcile` |
| `bakery-backup.timer` | 20:00 daily | `~/backups/backup-postgres.sh` |

`ops/cron.sh` loads `~/bakery-web/.env` and calls the endpoint on `127.0.0.1:3000` with the matching
Bearer token. Check runs with `systemctl list-timers` and `journalctl -u bakery-expire`.

## Backups

`backup-postgres.sh` runs `pg_dump -Fc` of `bakery_db` as `bakery`, keeps the last 14 dumps in
`~/backups/postgres/`, and uploads each to Google Drive (`bakery-backups`). Take a manual dump before
any hand-written data change:

```
sudo docker exec bakery-web-db-1 pg_dump -U bakery -d bakery_db -Fc > ~/backups/bakery_db-<reason>-$(date -u +%Y%m%d).dump
```

## CI

`.github/workflows/ci.yml` runs on every PR: branch, PR title and commit conventions, lint, typecheck,
node tests, component tests. The production build is not run in CI (it needs `.env`); `pnpm validate`
runs it locally before a PR.
