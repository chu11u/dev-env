# Family Shopping History & Insights (`projects/shopping`)

Read-only family web UI for reviewing weekly Bring! shopping history, consumption patterns, default-item health, and future price tracking.

| Setting | Value |
|---|---|
| Host | `games` (`LXC 106`, `192.168.131.134`) |
| Port | `192.168.131.134:3009` + `127.0.0.1:3009` (`http://shopping.elkayam.me:3009` and `http://shopping.elkayam.me` via games Nginx; internal LAN/Tailscale only) |
| Health | `GET /health` → `{"status":"ok","mode":"live"|"fixture"}` |
| Upstream API | Read-only `waha-bring` on `jsrepo` (`X-Read-Token`, AgeVault `services.waha.shopping_read_token`) |
| Offline mode | Leave `SHOPPING_API_URL` empty to run with multi-week Hebrew fixtures (`src/data/fixtures.json`) |

## Product search (`חיפוש מוצר` tab)
Search any product across all nearby supermarkets, including products never bought before. The BFF route is `GET /api/market/search?q=&radius_km=&limit=&include_pet=`, which proxies to `waha-bring` `/internal/shopping/market/search`. Deep link: `/?tab=search&q=סלמון+טרי`. In fixture mode the route returns an empty list.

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
