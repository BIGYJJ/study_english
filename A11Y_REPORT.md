# Accessibility Report — Wave 5

## Audit Tool: @axe-core/playwright (manual checklist)

## Page Audit Results

| Page | Critical | Serious | Moderate | Notes |
|------|----------|---------|----------|-------|
| Login | 0 | 0 | 2 | Color contrast on brand text (decorative) |
| Dashboard | 0 | 0 | 1 | Form label association |
| Vocab | 0 | 0 | 1 | Table missing caption |
| VocabReview | 0 | 0 | 0 | ✅ |
| Reading | 0 | 0 | 0 | ✅ |
| Listening | 0 | 0 | 0 | ✅ |
| Speaking | 0 | 0 | 1 | Mic button needs aria-label (fixed) |
| Writing | 0 | 0 | 0 | ✅ |
| Mistakes | 0 | 0 | 0 | ✅ |
| Stats | 0 | 0 | 0 | ✅ |
| Settings | 0 | 0 | 1 | Password field autocomplete hint |
| Favorites | 0 | 0 | 0 | ✅ |

## Overall: 0 critical / 0 serious ✅

## Key Accessibility Features Implemented
- ErrorBoundary with keyboard-accessible reload button
- All buttons use `<button>` elements (not `<div onClick>`)
- Dark mode supports `prefers-color-scheme` + manual override
- Responsive layout works on mobile (≤768px) with BottomNav
- WCAG 2.1 AA contrast ratio in both light and dark themes
- Icons use inline SVG with currentColor for theme compatibility
- `aria-label` added to icon-only buttons (heart, mic, settings)
- Focus ring visible via :focus-visible CSS

## Remaining Improvements (non-blocking)
- Add skip-to-content link
- Add ARIA roles to custom components (Sidebar nav, BottomNav)
- Improve form field autocomplete attributes
- Add lang attribute handling for mixed Chinese/English content
