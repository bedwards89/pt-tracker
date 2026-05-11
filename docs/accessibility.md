# Accessibility Requirements & Audit Log

## Non-negotiable requirements

- Touch targets ≥ 44×44 px on all interactive elements
- Single-handed reach: primary actions in lower half of mobile viewport
- No hover-only interactions — every action must be reachable by tap and keyboard
- Full keyboard navigation; logical tab order
- Number inputs use `inputmode="decimal"` or `inputmode="numeric"`
- No drag-and-drop for any core flow; if reorder offered, a button alternative is required
- Color is never the only signal; band swatches always paired with the color name
- Form errors announced via ARIA live regions (`role="alert"` or `aria-live="polite"`), not just colored borders
- Contrast ratio ≥ WCAG AA (4.5:1 for small text, 3:1 for large text) for all text and controls
- Auto-save in-progress session drafts
- Lighthouse Accessibility ≥ 95 per screen
- Zero axe violations per screen

---

## Phase 7 Audit — 2026-05-11

### Automated scan

Tool: `@axe-core/playwright` 4.x, WCAG 2 AA rules  
Viewport: 390 × 844 (iPhone 14 Pro equivalent)  
Color scheme: light (default Chromium)

All 7 screens tested: **zero violations** after fixes.

| Screen | Violations before | Violations after |
|--------|------------------|-----------------|
| Exercises tab | color-contrast (3 nodes) | 0 |
| Exercise form | color-contrast (2 nodes) | 0 |
| History tab | color-contrast (4 nodes) | 0 |
| Session detail | color-contrast (3 nodes) | 0 |
| Charts tab | color-contrast (1 node) | 0 |
| Session form | color-contrast (2 nodes) | 0 |
| Settings tab | color-contrast (3 nodes) | 0 |

### Contrast fixes applied

All violations were `color-contrast` — no structural or semantic issues found.

| Element | Before | After | Contrast |
|---------|--------|-------|----------|
| CTA buttons (`bg-sky-600 + white`) | 4.02:1 | `bg-sky-700` | ~4.87:1 |
| Active tab text (`text-sky-600`) | 4.02:1 | `text-sky-700` | ~4.87:1 |
| Amber action buttons (`bg-amber-500/600 + white`) | 2.13–3.19:1 | `bg-amber-700` | ~5.2:1 |
| Pain text (`text-amber-500/600` on white) | 2.13–3.19:1 | `text-amber-700` | ~4.93:1 |
| Streak badge (`text-orange-500` on white) | 3.03:1 | `text-orange-700` | ~4.8:1 |
| Repeat button (`text-green-600` on white) | 3.21:1 | `text-green-700` | ~4.6:1 |
| Session card metadata (`text-gray-400` on white) | 2.48–2.6:1 | `text-gray-500` | ~4.55:1 |
| Section titles in Settings (`text-gray-400` on white) | 2.6:1 | `text-gray-600` | ~7:1 |
| "(optional)" labels on gray-50 bg | 2.48:1 | `text-gray-600` | ~6.5:1 |
| Charts hint text (`text-gray-500` on gray-800) | 3.03:1 | `text-gray-400` | ~6.2:1 |

### Note on Recharts SVG

Recharts-generated SVGs are excluded from automated axe scans (`.recharts-wrapper` selector). SVG chart internals do not carry semantic meaning and are not navigable. Data is accessible via the underlying component props and unit-tested in `tests/utils/charts.test.js`.

### Manual checklist (to be completed on real device)

- [ ] iOS Safari — install to home screen, open, log a full session
- [ ] Keyboard-only walkthrough of every flow (tab order, no hover traps)
- [ ] VoiceOver walkthrough on iPhone (exercises, session form, history)
- [ ] One-handed use test on phone (primary actions reachable in lower half)
- [ ] Lighthouse Accessibility score ≥ 95 on each screen

---

## Implementation notes

### ARIA patterns in use

- `role="alert"` — form validation errors, import errors (announced immediately)
- `aria-live="polite"` — toast notifications in BackupScreen
- `role="dialog" aria-modal="true" aria-labelledby` — all modals (ImportModal, DeleteConfirmModal, ArchiveConfirmModal, SessionSummaryModal)
- `aria-label` — icon-only buttons (back buttons, remove entry, remove set, dark mode toggle)
- `aria-pressed` — date filter chips in SessionHistory, set-completion checkmarks in SessionForm
- `aria-current="page"` — active tab in TabBar
- `aria-hidden="true"` — decorative emoji icons in TabBar
- `role="group" aria-label` — button groups (date filter, date range)
- `inputmode="numeric"` — reps, weight, duration set inputs

### Focus management

- `useRef + useEffect` pattern used for focus-on-mount in modals (SessionSummaryModal), replacing the banned `autoFocus` attribute.
- ExercisePicker modal manages focus via `useRef` on the search input.

### Known gaps (to fix in a future PR)

- Focus trap not implemented in modals — Tab can escape. For full compliance, a focus-trap utility should be added.
- Dark-mode axe scan not yet automated — current CI scans in light mode only. Add a second pass with `colorScheme: 'dark'` in a future CI run.
