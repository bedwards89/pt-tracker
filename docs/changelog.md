# Changelog

## 2026-05-11 — Phase 9

### Phase 9 — UX Polish

- **Tab bar**: "Log" moved to center position with a `+` icon (filled sky circle); "Settings" renamed to "Backup" with 💾 icon
- **Log tab**: replaced silent `SESSION_DRAFT_START` on tab tap with an explicit "Start session" landing screen and CTA button — accidental taps no longer create an invisible draft
- **Session form**: "Discard" demoted to a plain text button; "Save session" is the sole filled primary action — removes false parity between safe and destructive actions
- **Per-entry pain**: moved above "Add notes" toggle and given an amber tinted background card — primary clinical data point is now visually prominent, not buried
- **Backup reminder banner**: now appears on the History tab as well as the Exercises tab — users who live in History won't miss the reminder
- **Band color picker**: changed from wrapping grid to a single-row horizontal scroll strip (`overflow-x-auto`) — no more multi-row wrap on 375 px screens
- **ReflectionPanel RPE**: default changed from `5` to `null`; label shows "(not set)" until the user moves the slider — prevents phantom RPE=5 values in data when the user never touched the field
- **Band colors**: reduced from 8 (tan/yellow/red/green/blue/black/silver/gold) to 6 (yellow/red/green/blue/black/silver) — removed tan and gold which are not in use
- 169 unit/component tests passing, lint clean, production build successful

## 2026-05-11 — Phase 8

### Phase 8 — Documentation & Handoff

- Rewrote `README.md` — features, run/test/deploy instructions, data privacy, docs index
- Rewrote `docs/architecture.md` — stack, localStorage keys, AppData shape, schema policy, full data model (Exercise, Session, SessionEntry, Set, PostSessionReflection), state shape, all reducer actions table, utility modules table, folder conventions
- Rewrote `docs/development.md` — all commands, E2E setup, deployment, dark-mode-first design convention, schema migration guide, adding charts/reducer-actions guides, key dependencies
- Rewrote `docs/accessibility.md` — requirements, Phase 7 audit results (7 screens × before/after violations), contrast fixes table (10 items), Recharts note, manual checklist, ARIA patterns, focus management, known gaps
- Added `CONTRIBUTING.md` — PR checklist (lint, tests, axe, dark mode, touch targets, docs), testing requirements, what not to test, coding conventions

## 2026-05-11 — Phase 7

### Phase 7 — Mobile Polish & Accessibility Audit

- Installed `@axe-core/playwright` for automated WCAG 2 AA scanning
- Added `e2e/accessibility.spec.js` — axe scans on all 7 screens (exercises, exercise form, history, session detail, charts, session form, settings); Recharts SVG excluded (decorative)
- **Zero axe violations across all screens after fixes**
- Contrast fixes (all light-mode violations, WCAG AA):
  - `bg-sky-600` → `bg-sky-700` on all CTA buttons (was 4.02:1, now ~4.87:1)
  - `text-sky-600` → `text-sky-700` on active tab, outline buttons, RPE value (ExerciseList, App.jsx, SessionDetail, ReflectionPanel, SessionForm, SessionSummaryModal, BackupScreen)
  - `bg-amber-500/600` → `bg-amber-700` on amber buttons (DraftBanner resume, ArchiveConfirmModal confirm, App.jsx backup banner)
  - `text-amber-500/600` → `text-amber-700` on pain text (SessionHistory, SessionDetail, ReflectionPanel, SessionForm)
  - `text-orange-500` → `text-orange-700` on streak badge
  - `text-green-600` → `text-green-700` on Repeat button (SessionDetail)
  - `text-gray-400` on white/gray-50 bg → `text-gray-500` or `text-gray-600` as appropriate (SessionHistory metadata, SessionDetail set numbers, ReflectionPanel labels, SessionForm secondary text, ExerciseForm "(optional)" labels, BackupScreen section titles)
  - ChartsScreen hint text corrected to `text-gray-400` (was `text-gray-500` on dark bg, too low contrast)
- Phase 6 audit gap fixes: backup reminder threshold corrected to 14 days (was 7); merge modal copy updated; schema version validation added to `validateImport`; `e2e/backup-restore.spec.js` added (export → wipe → import → verify)
- 169 unit/component tests passing, lint clean, production build successful

## 2026-05-11 — Phase 6

### Phase 6 — Data Export & Import

- Added `src/utils/backup.js` — `validateImport` (shape + required-field checks), `mergeData` (dedup by id, incoming wins, preserves existing `lastExportAt`), `triggerDownload` (Blob download)
- Added `daysSinceISO(isoTimestamp)` to `src/utils/dates.js`
- Extended `src/state/reducer.js` — `DATA_REPLACE` (replaces exercises+sessions, keeps lastExportAt), `DATA_MERGE` (applies pre-merged data object), `DATA_MARK_EXPORTED` (stamps lastExportAt)
- Added `src/features/backup/BackupScreen.jsx` — data summary stats (sessions, exercises, last backup, app version, schema version); Download backup button; file picker import with Replace/Merge modal; validation error display; toast notifications
- Updated `src/App.jsx` — 5th Settings tab (⚙️); backup reminder banner on exercises tab when no backup or >7 days ago; `daysSinceISO` replaces impure `Date.now()` call
- Added `tests/utils/backup.test.js` — 13 tests for validateImport and mergeData
- Extended `tests/state/reducer.test.js` — DATA_REPLACE, DATA_MERGE, DATA_MARK_EXPORTED (8 tests)
- Added `tests/features/BackupScreen.test.jsx` — stats display, export dispatch, import modal (replace/merge/cancel), error states (11 tests)
- 167 unit/component tests passing, lint clean, production build successful

## 2026-05-11 — Phase 5

### Phase 5 — Progress Charts

- Added `src/utils/charts.js` — `computeWeeklyStreak`, `filterByDateRange`, `entryVolume`, `computeVolumeOverTime`, `computeBandVolumeByColor`, `computeRpeAndPain`, `computeSessionsPerWeek`, `computePainVsVolume`, `DATE_RANGES`
- Added `formatDateShort(isoDate)` to `src/utils/dates.js`
- Added `src/features/charts/ChartsScreen.jsx` — Weekly Activity bar, Effort & Pain dual-line, per-exercise Volume line/stacked-bar (band), Pain vs Volume composed chart; date-range selector; empty states for sparse data
- Updated `src/features/sessions/SessionHistory.jsx` — weekly streak badge (🔥 N-week streak, shown when ≥ 2)
- Updated `src/App.jsx` — 4-tab bar (Exercises / History / Charts / Log Session); Charts tab render block; removed TabBar from session tab (was z-fighting with sticky Save bar)
- Extended `src/state/reducer.js` — `SESSION_DRAFT_REPEAT` action; `SESSION_DRAFT_ADD_ENTRY` initializes `painLevel: 0, painNote: ''`; `SESSION_DRAFT_SET_ENTRY_PAIN` action
- Added `src/features/sessions/SessionSummaryModal.jsx` — post-save celebration modal with exercise count, set count, volume text; focus managed via `useRef`
- Updated `src/features/sessions/SessionForm.jsx` — "last time" reference panel per exercise; per-entry pain slider; set completion checkmark (✓ toggle, green bg); summary modal on save
- Updated `src/features/sessions/SessionDetail.jsx` — Repeat button; per-entry pain display
- Bumped storage schema to v2; added `migrateV1toV2` (adds `painLevel: 0, painNote: ''` to all existing entries)
- Added `tests/utils/charts.test.js` — 26 tests covering all aggregation functions including fake-timer streak tests
- Extended `tests/state/reducer.test.js` — `SESSION_DRAFT_SET_ENTRY_PAIN`, `SESSION_DRAFT_REPEAT`
- Extended `tests/state/storageAdapter.test.js` — v1→v2 migration, idempotency
- Added `tests/features/SessionHistory.test.jsx`, `SessionDetail.test.jsx`, `SessionSummaryModal.test.jsx`
- Added `e2e/session-history.spec.js` — edit, delete, draft-recovery journeys
- 138 unit/component tests passing, lint clean, production build successful

## 2026-05-09 — Phase 4

### Phase 4 — Session History & Detail

- Added `src/utils/volume.js` — `computeSetVolume()`, `computeSessionSummary()` (volume + exercise count string)
- Added `daysAgoISO(days)` to `src/utils/dates.js` — pure date helper replacing impure `Date.now()` calls in render
- Extended `src/state/reducer.js` — `SESSION_EDIT_START` (copies session to draft with `editingSessionId`), `SESSION_DELETE`, `SESSION_SAVE` edit path (updates in-place, strips `editingSessionId`)
- Added `src/features/sessions/SessionHistory.jsx` — history list; 30-day / 90-day / all-time date filter; per-exercise filter select; volume summary, mood emoji, RPE, pain indicator per row
- Added `src/features/sessions/SessionDetail.jsx` — full detail view; set rows adapt to tracking type; reflection section; edit + delete buttons
- Added `src/features/sessions/DeleteConfirmModal.jsx` — accessible confirmation dialog
- Updated `src/App.jsx` — 3-tab bar (Exercises / History / Log Session); history detail sub-view; edit session wires `SESSION_EDIT_START` → session tab
- Added `tests/utils/volume.test.js` — full coverage of both volume util functions
- Extended `tests/state/reducer.test.js` — `SESSION_EDIT_START`, `SESSION_DELETE`, edit-path `SESSION_SAVE`
- Added `tests/features/SessionHistory.test.jsx` — date filter, exercise filter, sort order, onSelect callback (18 tests)
- Added `tests/features/SessionDetail.test.jsx` — all 4 tracking types, reflection, edit/delete modal flow (11 tests)
- Added `e2e/session-history.spec.js` — edit session, delete session, draft recovery journeys
- 93 unit/component tests passing, lint clean, production build successful

## 2026-05-09 — Phase 3

### Phase 3 — Session Logging

- Added `src/utils/dates.js` — `todayISO()`, `formatDate()`
- Added `loadDraft`, `saveDraft`, `clearDraft` to `src/state/storageAdapter.js` (separate `pt-tracker-draft` key)
- Extended `src/state/reducer.js` with `SESSION_DRAFT_START/SET_DATE/ADD_ENTRY/REMOVE_ENTRY/SET_ENTRY_NOTES/ADD_SET/UPDATE_SET/REMOVE_SET/SET_REFLECTION`, `SESSION_SAVE`, `SESSION_DISCARD_DRAFT`
- Updated `src/state/AppContext.jsx` — loads draft on init, persists draft independently of main data
- Added `src/features/sessions/SetInput.jsx` — adaptive set inputs: weight+reps / band color picker + reps / reps-only / duration; band colors shown as swatch + name
- Added `src/features/sessions/ExercisePicker.jsx` — full-screen modal with search; focus managed via `useRef`
- Added `src/features/sessions/ReflectionPanel.jsx` — RPE slider, pain slider (pain location shown when > 0), mood radio group, notes textarea
- Added `src/features/sessions/DraftBanner.jsx` — resume/discard banner for unfinished sessions
- Added `src/features/sessions/SessionForm.jsx` — date picker, exercise entries with adaptive set rows, quick-add set (copies last set), collapsible per-entry notes, post-session reflection, sticky save/discard bar
- Updated `src/App.jsx` — bottom tab bar (Exercises / Log Session), DraftBanner on exercises tab, session view
- Added `tests/state/reducer.test.js` — 20 new session draft action tests (start, date, entries, sets, reflection, save, discard)
- Added `tests/features/SetInput.test.jsx` — all 4 tracking types + onChange values

## 2026-05-09 — Phase 2

### Phase 2 — Exercise Library

- Added `src/utils/ids.js` — `generateId()` via `crypto.randomUUID`
- Added `src/state/storageAdapter.js` — `loadData`, `saveData`, `clearData` with malformed-JSON fallback and quota-exceeded surfacing
- Added `src/state/reducer.js` — `EXERCISE_ADD`, `EXERCISE_UPDATE`, `EXERCISE_ARCHIVE`, `EXERCISE_UNARCHIVE`; validates name and trackingType before mutating
- Added `src/state/AppContext.jsx` — React Context provider; loads from localStorage on mount, persists on every dispatch
- Added `src/features/exercises/ExerciseList.jsx` — active/archived tabs, empty state, per-row archive/restore buttons, archive confirmation trigger
- Added `src/features/exercises/ExerciseForm.jsx` — create/edit form; trackingType radio group; accessible inline errors via ARIA live region + `role="alert"` paragraphs; all touch targets ≥ 44px
- Added `src/features/exercises/ArchiveConfirmModal.jsx` — confirms archive with context-aware copy (warns when exercise has session history)
- Updated `src/App.jsx` — wraps with `AppProvider`; state-based nav between list and form views
- Added `tests/state/storageAdapter.test.js` — read/write/clear and error paths
- Added `tests/state/reducer.test.js` — all actions + edge cases (empty name, whitespace, invalid trackingType, unknown id)
- Added `tests/features/ExerciseForm.test.jsx` — happy path, validation errors, edit pre-fill, cancel

### Phase 1 — Project scaffold and deployment pipeline

- Initialized Vite + React 18 project (plain JavaScript, not TypeScript)
- Installed dependencies: React 18, Recharts, Tailwind CSS, Vitest, React Testing Library, Playwright, vite-plugin-pwa, ESLint, Prettier
- Created folder structure: `src/components/`, `src/features/{exercises,sessions,charts,backup}/`, `src/state/`, `src/types/`, `src/utils/`, `tests/`, `e2e/`, `.github/workflows/`
- Configured `vite.config.js` with GitHub Pages base path (`/pt-tracker/`), Vitest (jsdom), and vite-plugin-pwa
- Configured Tailwind CSS via `@tailwindcss/vite`
- Configured ESLint (flat config) with react, react-hooks, jsx-a11y plugins
- Configured Prettier
- Configured Playwright targeting localhost:5173
- Created placeholder landing page (App.jsx renders app name + version)
- Created PWA manifest and SVG icon placeholder
- Created GitHub Actions CI/CD workflow (lint → test → build → deploy to GitHub Pages on push to main)
- Created docs stubs: todo.md, changelog.md, architecture.md, development.md, accessibility.md
- Added JSDoc type definitions in `src/types/index.js`
