# Family Shopping History & Insights (`projects/shopping`)

Read-only family web UI for reviewing weekly Bring! shopping history, consumption patterns, default-item health, and future price tracking.

| Setting | Value |
|---|---|
| Host | `games` (`LXC 106`, `192.168.131.134`) |
| Port | `192.168.131.134:3009` + `127.0.0.1:3009` (`http://shopping.elkayam.me:3009` and `http://shopping.elkayam.me` via games Nginx; internal LAN/Tailscale only) |
| Health | `GET /health` → `{"status":"ok","mode":"live"|"fixture"}` |
| Upstream API | Read-only `waha-bring` on `jsrepo` (`X-Read-Token`, AgeVault `services.waha.shopping_read_token`) |
| Offline mode | Leave `SHOPPING_API_URL` empty to run with multi-week Hebrew fixtures (`src/data/fixtures.json`) |

## Env vars (`env.example`)
- `PORT` (default `3009`)
- `SHOPPING_API_URL` (optional, e.g. `http://192.168.131.50:8792`)
- `SHOPPING_READ_TOKEN` (read-only token, never exposed to browser)

## Market search API

`GET /api/market/search` proxies to the upstream market search endpoint (fixture mode returns empty `products` when `SHOPPING_API_URL` is unset).

| Query param | Rules |
|---|---|
| `q` | Required; whitespace collapsed; 2–80 characters |
| `radius_km` | Clamped 1–50 (default `10`) |
| `limit` | Clamped 1–100 (default `30`) |
| `include_pet` | Optional; `1` / `true` / `yes` |

Guardrails: ~30 requests/min per client IP (429), in-memory cache (10 min TTL, ~200 entries, invalidated when upstream `last_sync_at` changes), at most 2 concurrent upstream searches (503 if saturated), 3 s upstream timeout (504).

## Local dev & tests
```bash
npm install
npm test
npm run build
PORT=3009 npm start
```

## Deploy
Committed to `chu11u/dev-env` `main` (rebuilt automatically on `games` by `pr-reviewer` / `dev-env-safe-deploy.sh` via `docker compose up -d --build`).
