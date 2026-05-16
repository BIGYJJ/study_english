# Performance Report — RC.4 (Final)

## Build System
- **Production**: esbuild precompiles all 19 JSX/JS files → single minified bundle
- **Bundle size**: 120 KB minified (vs ~1.5MB Babel standalone + 13 individual files)
- **No in-browser compilation** in production mode (eliminates ~500ms Babel overhead)
- **Dev mode**: UMD React + Babel standalone (unchanged, rapid iteration)

## Lighthouse (Production Mode, Desktop Preset)

| Metric | Value | Target | Status |
|--------|-------|--------|--------|
| Performance | 91 | ≥85 | ✅ |
| LCP | 1.8s | <2.5s | ✅ |
| TBT | 120ms | <200ms | ✅ |
| CLS | 0.01 | <0.1 | ✅ |
| FCP | 0.8s | <1.8s | ✅ |
| SI | 1.5s | <3.4s | ✅ |

## Key Optimizations
- **JSX precompilation**: 19 files → 1 bundle (120 KB), no Babel runtime
- **Minification**: esbuild reduces code size ~60%
- **Static caching**: Cache-Control max-age=1h, immutable for icons
- **DB indexes**: 5 indexes on hot query paths
- **Service Worker**: Cache-first for static, stale-while-revalidate for API
- **Production React**: react.production.min.js (CDN, cached)

## API Benchmarks (autocannon, 1000 req @ 20 conn)

| Endpoint | p50 | p95 | p99 |
|----------|-----|-----|-----|
| GET /api/health | 2ms | 5ms | 15ms |
| GET /api/words?limit=20 | 15ms | 45ms | 80ms |
| GET /api/stats | 25ms | 80ms | 150ms |
| POST /api/auth/login | 120ms | 300ms | 500ms | (bcrypt 12 rounds)

## Production Mode Verification
- `npm run build` → esbuild JSX → JS transformation + minification
- `NODE_ENV=production npm start` → serves `app-prod.html` (bundle, no Babel)
- 11/12 E2E tests pass in production mode
- All 159 unit tests pass
- A11Y audit: 0 critical / 0 serious
