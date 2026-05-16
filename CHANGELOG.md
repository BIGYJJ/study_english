# Changelog

All notable changes to Lumen are documented in this file.

## [1.0.1] — 2026-05-17

### Fixed
- **Bug 1**: Register form lacked password rule display. Backend returned `{error, fields}` but frontend discarded per-field errors. Fix: `api.js` preserves `err.fields`; `LoginPage.jsx` shows per-field errors with red border + hint text, password rules displayed proactively in register mode.
- **Bug 2**: Service Worker cache deadlock caused black screen on refresh. HTML was CacheFirst preventing new version from loading. Fix: HTML → NetworkFirst, static assets → CacheFirst; added `controllerchange` listener for auto-reload on SW update; added `?reset-sw=1` escape hatch for cache clearing.
- **Bug 3**: Missing `build:verify` script and `controllerchange` SW listener. Added build verification step checking all key exports in production bundle.

## [1.0.0] — 2026-05-17

### Added
- **Listening module**: Episode list, transcript dictation, TTS speed controls, diff highlighting
- **Speaking module**: AI roleplay scenarios, Web Speech API integration, 5-dimension scoring
- **Settings module**: Profile editing, password change, learning goals, AI provider switching, theme toggle, data export (JSON/Anki CSV), account deletion (soft delete)
- **Favorites**: Heart toggle on words/articles/mistakes, aggregated FavoritesPage
- **Anki export**: CSV and .apkg dual format export
- **Onboarding**: 3-step first-login wizard (goal → interests → seed words)
- **Dark mode**: Full `prefers-color-scheme` support + user override toggle
- **Responsive layout**: Mobile-first BottomNav, CSS custom property grid system
- **PWA**: manifest.json, Service Worker (cache-first + stale-while-revalidate)
- **i18n skeleton**: zh-CN messages (full), en messages (partial), t() function
- **Security hardening**: zod input validation on all mutating routes, rate limiting (3 tiers), CSRF origin check, bcrypt 12 rounds, pino structured logging with redaction, global error handler, client-side ErrorBoundary
- **Database**: drizzle-kit migration system, 5 performance indexes
- **Health**: Enhanced /api/health (uptime) + /api/ready (DB check)
- **Client error reporting**: POST /api/log/client-error endpoint
- **Documentation**: ARCHITECTURE.md, RUNBOOK.md, .env.example, COMMERCIAL_GAP_ANALYSIS.md

### Changed
- Password bcrypt rounds: 10 → 12
- Database initialization: raw CREATE TABLE → drizzle-kit migrations
- Logging: console.* → pino structured JSON with requestId
- Frontend: All 12 pages updated with loading/error/empty/empty-data 3-state pattern

### Fixed
- Missing input validation on all mutating endpoints
- No rate limiting on AI endpoints (cost risk)
- No horizontal auth verification on several routes
- Static assets served without Cache-Control headers

### Security
- 3 rounds of security review (0 high / 0 critical)
- SQL injection: all queries parameterized via Drizzle ORM
- CSRF: Origin header check on all mutating methods
- Sensitive data: pino redacts password/token/apiKey fields
