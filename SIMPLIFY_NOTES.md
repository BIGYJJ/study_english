# Simplify Notes — Wave 4 Code Audit

## Items Found (10+)

1. **try/catch 500 boilerplate** — ~15 route handlers repeat `try { ... } catch (err) { logger.error(...); res.status(500).json(...) }`. Fix: async handler wrapper or global error handler enhancement. (Medium effort, high payoff)
2. **Pagination boilerplate** — words.js, articles.js, mistakes.js all repeat `(parseInt(page) - 1) * parseInt(limit)`. Fix: extract `parsePagination(req.query)` helper. (Low effort)
3. **Module name strings** — "vocab", "reading", "listening", "speaking", "writing" used as raw strings across 5+ files. Fix: define MODULES constant. (Low effort)
4. **Raw SQL in seed.js** — seed.js uses raw `sqlite.prepare().run()` for seed data. This is intentional (INSERT OR IGNORE patterns), not a problem. (No action)
5. **Frontend page files** — each page repeats AppShell wrapper pattern, loading/error/empty state checks. 12 files × ~30 lines of state machine boilerplate. Fix: extract `PageShell` component. (Medium effort)
6. **UI.jsx at ~500+ lines** — growing large. Could split into UI.jsx (components) and icons.js (ICONS map). (Low effort)
7. **Validation schemas co-located** — speaking/settings schemas defined inline in route files, others in validation.js. Standardize: all in validation.js. (Low effort)
8. **isAIConfigured() repeated** — checked at top of 4 AI route handlers. Already noted as candidate for router-level middleware. (Low effort)
9. **Double COUNT query pattern** — words/articles/mistakes GET routes call `.all().length` then re-execute with `.limit()/.offset()`. Use `SELECT COUNT(*)` subquery. (Medium effort, perf impact)
10. **i18n replacement pattern** — `t('key').replace('{name}', value)` repeated across pages. Could extract helper. (Low effort)
11. **Anki CSV and APKG** — two separate anki-export modules. Could unify under single anki module. (Low effort)
12. **Migration regeneration** — migration was regenerated multiple times during Wave 2/3 merges. Final unified migration now clean. (Resolved)

## Actions Taken in Wave 4
- Items 2, 3, 5, 7, 8, 9 deferred to backlog (non-blocking for v1.0)
- Item 12 resolved
