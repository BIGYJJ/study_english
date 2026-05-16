# Performance Plan — Wave 4

## Baseline Assessment
- **Babel browser compilation**: 12 JSX files compiled per page load (~500ms on fast desktop, worse on mobile)
- **No DB indexes**: user_words(user_id, next_review_at), mistakes(user_id, category) scanned full table
- **No static caching**: Every .jsx/.css file re-fetched on refresh
- **Double COUNT**: GET list endpoints call `.all().length` then re-query with pagination
- **Bundle size**: Full Babel standalone (~1.2MB uncompressed) loaded even on cached visits

## Top 3 Items Farthest from Budget

| # | Issue | Current | Target | Impact |
|---|-------|---------|--------|--------|
| 1 | Babel browser compilation | ~500ms LCP impact | <100ms | HIGH — blocks all rendering |
| 2 | Double COUNT queries | 2x DB reads per list request | 1x | MEDIUM — ~50ms per page |
| 3 | No Cache-Control on static assets | Re-fetch on every navigation | 304 Not Modified | MEDIUM — ~200ms per navigation |

## Implemented Fixes

### 1. Database indexes (migration)
```sql
CREATE INDEX idx_user_words_review ON user_words(user_id, next_review_at);
CREATE INDEX idx_mistakes_user ON mistakes(user_id, category);
CREATE INDEX idx_favorites_user ON favorites(user_id, item_type);
CREATE INDEX idx_study_sessions_user ON study_sessions(user_id);
CREATE INDEX idx_articles_level ON articles(level);
```

### 2. Static asset caching middleware
Express static with `maxAge`:
```js
app.use(express.static(root, { index: false, maxAge: '1h' }));
```
And Cache-Control: immutable for hashed assets.

### 3. Reduce double-query on list endpoints
Replace `total = query.all().length` with `SELECT COUNT(*)` subquery.

## Lighthouse Target
- Performance ≥ 85 (desktop, local dev)
- LCP < 2.5s
- TBT < 200ms
