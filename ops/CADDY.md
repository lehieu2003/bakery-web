# Caddy (reverse proxy + HTTPS)

> **Not in use.** Production traffic reaches the web container through a Cloudflare Tunnel
> (`cloudflared` → `127.0.0.1:3000`); Caddy is installed on the VPS but stopped. See
> [docs/deployment-guide.md](../docs/deployment-guide.md). Kept as a fallback if the tunnel is dropped.

Caddy runs on the VPS host (not in Docker). `ops/Caddyfile` is a copy for
reference; the live file is `/etc/caddy/Caddyfile`.

## Setup on a new VPS
1. Install Caddy: https://caddyserver.com/docs/install#debian-ubuntu-raspbian
2. `sudo cp ops/Caddyfile /etc/caddy/Caddyfile`
3. `sudo systemctl reload caddy`
4. Open ports 80/443 (Oracle Security List + iptables).
5. DNS (Cloudflare): `bakery.lehieu.dev` A -> VPS IP. If Proxied, set SSL/TLS to Full (strict).

## Flow
Browser -> Cloudflare -> VPS:443 -> Caddy -> 127.0.0.1:3000 (web container) -> Postgres (db container)

## Useful commands
- `sudo systemctl status caddy`
- `sudo journalctl -u caddy -f`
- `caddy validate --config /etc/caddy/Caddyfile`
