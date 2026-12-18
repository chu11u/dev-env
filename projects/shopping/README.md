# Family Shopping History & Insights (`projects/shopping`)

Read-only family web UI for reviewing weekly Bring! shopping history, consumption patterns, default-item health, and future price tracking.

| Setting | Value |
|---|---|
| Host | `games` (`LXC 106`, `192.168.131.134`) |
| Port | `127.0.0.1:3009` (internal `shopping.elkayam.me` via reverse proxy) |
| Health | `GET /health` → `{"status":"ok","mode":"live"|"fixture"}` |
| Upstream API | Read-only `waha-bring` on `jsrepo` (`X-Read-Token`, AgeVault `services.waha.shopping_read_token`) |
| Offline mode | Leave `SHOPPING_API_URL` empty to run with multi-week Hebrew fixtures (`src/data/fixtures.json`) |

## Env vars (`env.example`)
- `PORT` (default `3009`)
- `SHOPPING_API_URL` (optional, e.g. `http://192.168.131.50:8792`)
- `SHOPPING_READ_TOKEN` (read-only token, never exposed to browser)

## Local dev & tests
```bash
npm install
npm test
npm run build
PORT=3009 npm start
```

## Deploy
Committed to `chu11u/dev-env` `main` (rebuilt automatically on `games` by `pr-reviewer` / `dev-env-safe-deploy.sh` via `docker compose up -d --build`).
