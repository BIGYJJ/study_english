# Lumen Runbook

## Quick Start
```bash
cd server
cp .env.example .env
# Edit .env: set JWT_SECRET to a random string, configure AI provider
npm install
npm run migrate   # or: npm start (auto-runs migrations on startup)
npm run dev       # http://localhost:3001
```

## Environment Variables
See `.env.example` for full list. Required: `JWT_SECRET`.

## Database

### Migrations
```bash
npm run db:generate   # Generate migration from schema changes
npm run migrate       # Apply pending migrations (runs via npm start too)
```

### Backup
```bash
cp server/data/lumen.db server/data/lumen.db.$(date +%Y%m%d)
```

### Restore
```bash
cp server/data/lumen.db.backup server/data/lumen.db
# Restart server
```

### Reset
```bash
rm server/data/lumen.db
npm start   # Recreates tables + seeds demo data on first start
```

## Common Issues

### 1. "FATAL: JWT_SECRET is not set"
Fix: Set `JWT_SECRET` in server/.env to a random string (e.g., `openssl rand -hex 32`).

### 2. "SQLITE_BUSY" or locked database
- Stop all server processes (`pkill -f "node src/index.js"`)
- Delete `server/data/lumen.db-shm` and `server/data/lumen.db-wal`
- Restart server

### 3. AI not responding
- Check `AI_PROVIDER` in .env matches your configured API key
- Verify API key is not the placeholder value ("your-xxx-api-key")
- Check `/api/ready` endpoint for AI provider status

### 4. Rate limit "429 Too Many Requests"
- Wait 1 minute for rate limit window to reset
- Auth endpoints: 10 req/min; AI endpoints: 30 req/min; General API: 100 req/min

### 5. Port conflict
Change `PORT=3002` (or any free port) in server/.env

## Monitoring
- `/api/health` — uptime + timestamp
- `/api/ready` — DB connectivity check
- All logs are structured JSON (pino), written to stdout

## Deployment Notes
- Default port: 3001
- SQLite is local — for multi-server, use a shared volume or switch to PostgreSQL (Drizzle supports both)
- No external dependencies besides AI API providers
- Build: `npm run build` (not yet implemented — currently uses in-browser Babel compilation)
