# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Test

```bash
# Start dev server (auto-reload)
cd server && npm run dev

# Run all tests
cd server && npm test

# Run tests with coverage
cd server && npx vitest run --coverage

# Database push (prototype only — use migrations in production)
cd server && npm run db:push

# Seed database
cd server && npm run db:seed
```

## Architecture

**Dual-entry app.** `app.html` loads the real React SPA (12 pages, live API); `index.html` loads the design canvas (`screens/*.jsx`, hardcoded data, visual reference only). The Express server serves both from `server/src/index.js`:
- `GET /` → `app.html`
- `GET /design` → `index.html`
- `/api/*` → JSON API

**Frontend: no bundler.** React 18 UMD via CDN, Babel standalone compiles JSX in-browser. All components live on `window` (no imports). Loading order in `app.html` matters: tokens.css → React/Babel CDNs → `UI.jsx` (shared components) → `app/api.js` → `app/auth.jsx` → `app/router.js` → all page `.jsx` files → `app/app.jsx` → `ReactDOM.createRoot`.

**Routing:** pure hash router (`window.location.hash`). Route table in `app/app.jsx` → `App()`. `ProtectedRouter` checks auth before rendering. Navigate with `navigate(path)` (sets hash) or `window.location.hash = "#/path"`.

**Backend:** Express 4 + Drizzle ORM + better-sqlite3. Middleware chain: `cors → json → static` → public auth routes → `authMiddleware` (JWT) → protected routes. DB init via `initializeDatabase()` called at startup, which creates tables via raw SQL in `db/index.js` and seeds demo data if the users table is empty.

**Auth:** JWT tokens (30d expiry). `authMiddleware` extracts Bearer token → `jwt.verify` → sets `req.userId`. Frontend stores token in `localStorage("lumen_token")`, auto-attaches via `app/api.js`. 401 responses clear token and redirect to login.

**AI:** Three providers (Claude/OpenAI/DeepSeek), dispatched by `AI_PROVIDER` env var. All AI responses parsed through `safeParseJSON()` — strips markdown fences, returns error object instead of throwing. Check `isAIConfigured()` before calling any AI endpoint.

## Key constraints

- **Never use raw SQL** for queries. Use Drizzle ORM query builder. For `IN` clauses, use `inArray()`.
- **Never put API keys** in frontend code or commit them. Keys live in `server/.env` only.
- **Every mutating route** must verify `userId` ownership before touching data (horizontal auth).
- **Commit style:** Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:`).
- **Schema changes:** go through `server/src/db/schema.js` (Drizzle) AND `server/src/db/index.js` `createTables()` (raw SQL fallback). In Wave 1, raw SQL `CREATE TABLE IF NOT EXISTS` will be replaced by drizzle-kit migrations.
- **Frontend pages** follow three-state pattern: loading → error → data. Use `Skeleton`, `ErrorState`, `EmptyState` from `UI.jsx`.
- **Screen files** (`screens/*.jsx`) are design mockups only — do not modify them when building real features. Build in `app/pages/` instead.
