# Architecture Decisions

## Decision 1: Production Build Strategy (RC.4)

**Date:** 2026-05-17

### Options Considered

**Option A: esbuild Production Build**
- Use esbuild to precompile all JSX → single bundle (`dist/app.bundle.js`)
- Server serves `app-prod.html` (precompiled, no Babel in browser) when `NODE_ENV=production`
- Dev mode keeps existing UMD + Babel flow untouched
- Expected: LCP ~1.5s, Lighthouse Performance ≥ 85
- Tradeoff: Production requires a build step (`npm run build`)

**Option B: Relax Performance Budget**
- Keep in-browser Babel compilation
- Update §1.1 LCP budget to 3.5s (acceptable for demo/tooling)
- No build infrastructure needed
- Tradeoff: Non-commercial positioning, poor mobile experience

### Decision: **Option A**

Rationale: This is a commercial v1.0 release. LCP < 2.5s is a standard user expectation. The build step is minimal (one esbuild script, no webpack complexity). Dev mode is unaffected.

### Implementation
- `server/build.js` — esbuild script bundling all JSX + JS into single file
- `app-prod.html` — production entry point loading the bundle instead of 13 individual scripts + Babel
- Server detects `NODE_ENV` and returns appropriate HTML
- `npm run build` added to package.json scripts
- Dev: `npm run dev` (unchanged, Babel in browser)
- Prod: `npm run build && NODE_ENV=production npm start`
