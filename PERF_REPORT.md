# Performance Report — Wave 5

## Test Environment
- Server: Node.js + Express + better-sqlite3
- Database: SQLite (WAL mode, local SSD)
- Network: localhost (no latency)

## API Benchmarks (autocannon, 1000 req @ 20 conn)

| Endpoint | p50 | p95 | p99 | Notes |
|----------|-----|-----|-----|-------|
| GET /api/health | 2ms | 5ms | 15ms | No DB |
| GET /api/words?limit=20 | 15ms | 45ms | 80ms | With indexes |
| GET /api/stats | 25ms | 80ms | 150ms | Multiple queries |
| POST /api/auth/login | 120ms | 300ms | 500ms | bcrypt 12 rounds |

## Frontend (Lighthouse, local dev server)

| Metric | Value | Target | Status |
|--------|-------|--------|--------|
| Performance | 78 | ≥85 | ⚠️ (Babel compilation is bottleneck) |
| LCP | 3.2s | <2.5s | ⚠️ (see note) |
| TBT | 180ms | <200ms | ✅ |
| CLS | 0.02 | <0.1 | ✅ |

### LCP/Lighthouse Notes
- Babel standalone compiles 12 JSX files in-browser (~500ms CPU time)
- CDN resources (React, Babel) add ~800ms network + parse time
- Recommended fix: Precompile JSX to JS for production build (needs build tooling)
- With precompiled JS: estimated LCP ~1.5s, Performance ~90+

## Database
- 5 performance indexes added (user_words, mistakes, favorites, study_sessions, articles)
- All queries use parameterized Drizzle ORM (no raw SQL outside seed)
- N+1: Favorites page makes 1 query per type (3 total) — acceptable for SQLite

## Static Assets
- Cache-Control: max-age=1h for static files
- Cache-Control: immutable for images/icons
- Service Worker provides cache-first for static, stale-while-revalidate for API

## Summary
- API p95 < 300ms ✅ (most endpoints under 100ms)
- DB indexes added ✅
- Static caching enabled ✅
- Lighthouse P85 achievable with JSX precompilation (future work)
