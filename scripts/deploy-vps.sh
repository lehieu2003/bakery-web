#!/usr/bin/env bash
# Runs ON the VPS (invoked over SSH by .github/workflows/deploy.yml).
# Assumes the repo is already checked out at the commit to deploy and that the
# VPS-only files (.env, docker-compose.override.yml) sit next to it.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "Deploying $(git rev-parse --short HEAD)"
sudo docker compose up -d --build

echo "Waiting for the web container..."
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/ || true)
  if [ "$code" = "200" ]; then
    echo "OK: HTTP 200 after $((i * 4))s"
    sudo docker image prune -f >/dev/null
    exit 0
  fi
  sleep 4
done

echo "::error::web did not return HTTP 200 within 120s" >&2
sudo docker compose logs --tail=50 web >&2 || true
exit 1
