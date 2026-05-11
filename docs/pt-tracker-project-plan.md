# PT Session Tracker — Project Plan

## 1. Overview

A static web application for logging physical therapy sessions and tracking progress over time. Hosted on GitHub Pages. Single-user. Mobile-first. No backend, no authentication, no third-party data storage.

### Primary use cases
1. Add and maintain a personal library of exercises prescribed by the PT.
2. Log a session at the clinic or immediately after — exercises performed, sets, reps, weight or resistance band color, and a post-session reflection.
3. Review past sessions and visualize progress over time (volume, frequency, perceived effort, pain).
4. Export and import data so it survives a lost device, browser cache clear, or platform change.

### Non-goals (out of scope)
- Multi-user accounts or sharing
- Cloud sync across devices via a server
- Calendar/reminder integration
- Wearable or Garmin import
- Video logging

These can be future enhancements but are explicitly excluded from V1.

---

## 2. Architecture & Stack Decisions

### Stack
| Layer | Choice | Rationale |
|---|---|---|
| Framework | React 18 | Component model fits the UI (exercise list, session form, charts). Wide AI-codegen and tutorial support for junior contributors. |
| Build tool | Vite | Fast dev server, simple GitHub Pages config via `base` option, zero-fuss production builds. |
| Styling | Tailwind CSS | Mobile-first utility classes, no CSS file sprawl, accessible defaults. |
| Charts | Recharts | Declarative, React-native, handles the chart types in this plan without custom SVG. |
| State | React Context + `useReducer` | Sufficient for a single-user app. Do not pull in Redux or Zustand. |
| Storage | `localStorage` (JSON) | No backend needed. Survives reloads. Quota (~5 MB) is far beyond what this app will ever produce. |
| Backup/portability | JSON export/import | Manual but reliable. Works as the disaster-recovery story for `localStorage`. |
| Hosting | GitHub Pages | Static, free, integrates with the existing repo workflow. |
| CI/CD | GitHub Actions | Build on push to `main`, deploy artifact to `gh-pages` branch (or Pages "build from Actions" mode). |
| Testing | Vitest + React Testing Library + Playwright | Vitest for units, RTL for component behavior, Playwright for end-to-end on a real browser. |
| PWA | `vite-plugin-pwa` | Installable on phone home screen. Offline-capable, since the app is fully client-side anyway. |

### Storage strategy — why `localStorage`, not GitHub commits or IndexedDB
- **GitHub commits via Personal Access Token** was rejected: requires the user to manage a token on every device, leaks the token to the client, and adds an auth UI that a junior dev would likely implement insecurely.
- **IndexedDB** was rejected for V1: more API surface, more failure modes, and the data volume does not justify it. A user logging 5 sessions per week with 8 exercises and 4 sets each produces roughly 50–100 KB per year of JSON. `localStorage` handles this comfortably.
- **`localStorage` + manual JSON export** is the simplest robust pattern. Export is a single button that downloads a timestamped `.json` file. Import is a file picker that validates and replaces (or merges) state.

### Folder structure (high level — engineer should follow conventional Vite layout)
- `src/components/` — presentational components
- `src/features/` — feature folders (exercises, sessions, charts, backup)
- `src/state/` — context, reducer, storage adapter
- `src/types/` — shared type definitions (or JSDoc typedefs if staying in plain JS)
- `src/utils/` — pure functions (date formatting, volume math, validation)
- `tests/` — unit and component tests
- `e2e/` — Playwright tests
- `.github/workflows/` — CI/CD
- `public/` — static assets, manifest, icons

---

## 3. Data Model

All data lives under a single `localStorage` key (e.g. `pt-tracker-v1`) holding one JSON document with a schema version field, so future migrations are possible.

### Entities

**Exercise** — a definition in the user's library
- `id` (uuid)
- `name` (string, required)
- `trackingType` (enum: `weight` | `band` | `bodyweight` | `time`)
- `targetArea` (string, optional — e.g. "right hip extensors", "core")
- `notes` (string, optional — form cues, PT instructions)
- `archived` (boolean, default false — hide from session form without deleting history)
- `createdAt` (ISO date string)

**Session** — one PT or home-PT session
- `id` (uuid)
- `date` (ISO date)
- `entries` (array of `SessionEntry`)
- `postSession` (object, see below)
- `createdAt`, `updatedAt`

**SessionEntry** — one exercise performed in a session
- `id` (uuid)
- `exerciseId` (foreign key)
- `sets` (array of `Set`)
- `entryNotes` (string, optional)

**Set** — one set of one exercise
- `reps` (number)
- `weight` (number, lbs) — present when exercise's trackingType is `weight`
- `bandColor` (enum, see below) — present when trackingType is `band`
- `durationSeconds` (number) — present when trackingType is `time`
- (no extra field needed for `bodyweight` — only `reps`)

**PostSessionReflection**
- `rpe` (1–10, Rate of Perceived Exertion)
- `painLevel` (0–10)
- `painLocation` (string, optional)
- `mood` (enum: `great` | `good` | `okay` | `rough` | `bad`)
- `notes` (free text)

### Resistance band colors
The app should ship with the standard Theraband progression as a constant. Order matters for charts and progressions:
1. Tan
2. Yellow
3. Red
4. Green
5. Blue
6. Black
7. Silver
8. Gold

Storing the color as a string enum, with a known ordinal index, lets the charts treat band color as an ordinal axis (i.e. moving from Red to Green is progress) without hardcoding lb-equivalents.

### Schema versioning
The root document must include `schemaVersion: 1`. Any future change to the shape of the stored data must:
1. Increment the version.
2. Ship a migration function from the previous version.
3. Run the migration once on load if the stored version is older.

---

## 4. Accessibility & Mobile-First Design Requirements

These are non-negotiable, not "nice to have." They will be checked in QA.

- **Touch targets ≥ 44×44 px** on all interactive elements.
- **Single-handed reach**: primary actions (add set, save session, log exercise) live in the lower half of the viewport on mobile.
- **No hover-only interactions**. Every action that is reachable by hover must also be reachable by tap and by keyboard.
- **Keyboard navigation works for the entire app**, including the session-logging form. Tab order must be logical.
- **Number inputs use `inputmode="decimal"` or `inputmode="numeric"`** so mobile keyboards default to digits.
- **No drag-and-drop is required for any core flow.** If reordering exercises is offered, it must also have up/down buttons.
- **Color is never the only signal.** Band-color selectors must show the color name alongside a swatch.
- **Form errors are announced via ARIA live regions**, not just colored borders.
- **Contrast ratio ≥ WCAG AA** for all text and UI controls.
- **Auto-save in progress** as the user logs a session, so a misfire or accidental swipe doesn't lose the entry.

---

## 5. Implementation Phases

Each phase ends with a working, deployed increment. Do not start a phase before the previous one's tests pass.

### Phase 1 — Project scaffold and deployment pipeline
**Goal:** A blank app that deploys to GitHub Pages automatically on push to `main`.

Tasks:
1. Initialize Vite + React project. Configure the `base` path in `vite.config` for the repo name.
2. Add Tailwind, configure the content paths.
3. Set up ESLint and Prettier with sane defaults.
4. Configure Vitest and React Testing Library.
5. Configure Playwright with a single smoke test that loads the home page and asserts the title.
6. Create the GitHub Actions workflow that runs lint + unit tests on PRs and deploys to Pages on merge to `main`.
7. Add `vite-plugin-pwa` with a basic manifest, app icons, and a placeholder service worker.
8. Add a simple landing page with the app name and version.

**Deliverables:**
- Repo with the structure above, README with setup and deploy instructions.
- Live URL on GitHub Pages showing the placeholder landing page.
- Green CI on `main`.

**Testing requirements:**
- Lint passes with zero warnings.
- One Playwright smoke test that opens the deployed URL and verifies the page renders.
- PWA manifest validated (Lighthouse "Installable" check passes).

---

### Phase 2 — Exercise Library
**Goal:** User can create, edit, archive, and unarchive exercises. Library persists across reloads.

Tasks:
1. Define types/typedefs for `Exercise` and the root storage document.
2. Build the storage adapter: read, write, and a typed selector pattern.
3. Build the state context with a reducer covering `EXERCISE_ADD`, `EXERCISE_UPDATE`, `EXERCISE_ARCHIVE`, `EXERCISE_UNARCHIVE`.
4. Exercise list screen — shows active exercises, with a toggle to view archived.
5. Exercise create/edit form — fields per the data model. The `trackingType` selector is required and drives which other inputs are relevant downstream.
6. Confirmation flow before archiving an exercise that has been used in past sessions (warn the user that history is preserved but the exercise will hide from new sessions).

**Deliverables:**
- Full CRUD for exercises (D = archive, not hard delete, to protect history).
- Form validation with inline, accessible error messages.

**Testing requirements:**
- Unit tests for the reducer covering every action and edge cases (duplicate names, invalid tracking type, missing required fields).
- Component tests for the exercise form (happy path, validation errors, archive confirmation).
- Manual checklist:
  - Create an exercise, reload the page, confirm it persists.
  - Edit an existing exercise, confirm changes persist.
  - Archive an exercise, confirm it disappears from the active list and appears under archived.
  - Unarchive and confirm it returns.

---

### Phase 3 — Session Logging
**Goal:** User can record a session: pick a date, add exercises from the library, log sets, complete the post-session reflection, save.

Tasks:
1. Extend the reducer with `SESSION_DRAFT_*` actions (start, add entry, add set, update set, remove set, remove entry, set reflection) and `SESSION_SAVE`, `SESSION_DISCARD_DRAFT`.
2. Persist the draft to `localStorage` separately from saved sessions, so an interrupted session is recoverable.
3. Session form screen:
   - Date picker (default: today).
   - "Add exercise" button opens a picker filtered to active exercises, searchable by name.
   - Each added exercise shows its set list. Set inputs adapt to the exercise's `trackingType`:
     - `weight`: reps + weight (lbs)
     - `band`: reps + band color (visual swatch + name)
     - `bodyweight`: reps only
     - `time`: duration in seconds
   - Quick-add a set that copies the previous set's values (common PT pattern).
   - Per-entry notes field (collapsible).
4. Post-session reflection panel: RPE slider, pain level slider, pain location text, mood selector, notes.
5. Save button writes the draft to the sessions collection, clears the draft, and returns to history.
6. Banner on app load if a draft exists from a prior visit, with options to resume or discard.

**Deliverables:**
- Working session-logging flow from empty state to saved session.
- Draft recovery on reload.

**Testing requirements:**
- Unit tests for draft reducer transitions, including the resume/discard paths.
- Component tests for adaptive set inputs (weight vs band vs bodyweight vs time).
- E2E test: log a complete session of 3 exercises (one of each tracking type), save, verify it appears in history with the right data.
- Manual checklist:
  - Start logging, refresh the browser, confirm the draft offers to resume.
  - Discard the draft and confirm it's gone.
  - Log a session containing each tracking type and verify each set renders correctly afterward.

---

### Phase 4 — Session History & Detail
**Goal:** User can browse past sessions and inspect any one in detail.

Tasks:
1. History list screen, sorted newest-first. Each row shows date, total volume (where applicable), exercise count, RPE, and mood.
2. Filter by date range. Filter by exercise (show only sessions that included a given exercise).
3. Session detail screen: full record of entries, sets, reflection, and entry notes.
4. Edit a saved session (open it back into the session form). Edits update `updatedAt`.
5. Delete a saved session, with a confirmation modal.

**Deliverables:**
- Browsable, filterable history with full session details.
- Edit and delete flows.

**Testing requirements:**
- Unit tests for the history filtering and sorting selectors.
- Component test for the detail view rendering each tracking type correctly.
- E2E test: log a session, edit it, confirm changes; delete it, confirm removal.

---

### Phase 5 — Progress Charts
**Goal:** Visualize progress per exercise and across the practice as a whole.

Required charts:
1. **Per-exercise volume over time** — line chart. For weight exercises, volume = sum of (reps × weight) per session. For band exercises, volume = sum of reps grouped by band color (stacked bar) so the user can see the shift from lighter to heavier bands. For bodyweight, volume = total reps. For time, total duration.
2. **Per-exercise frequency over time** — calendar heatmap or weekly bar showing which weeks the exercise was performed.
3. **Session-level RPE and pain over time** — dual-line chart, one line per metric, on the same date axis.
4. **All-up activity** — sessions per week bar chart.

Tasks:
1. Build pure utility functions for each aggregation (these are easy to unit test).
2. Build chart components in Recharts. Each chart has a date-range selector (last 4 weeks, 12 weeks, 6 months, all time).
3. Charts page with a per-exercise picker on top.
4. Empty states for users with not enough data yet (e.g. "Log at least 2 sessions of this exercise to see a trend").

**Deliverables:**
- Charts page with all four required views, responsive on mobile.
- Empty states that don't break when data is sparse.

**Testing requirements:**
- Unit tests for every aggregation utility, including:
  - Empty input → expected empty output (no crash).
  - Single-session input → single data point.
  - Mixed tracking types are not double-counted.
  - Band-color volumes are grouped by color, not summed across colors.
- Visual sanity check: log a known set of dummy sessions, confirm the totals on the chart match a hand calculation.

---

### Phase 6 — Data Export & Import
**Goal:** User can back up data to a file and restore it later or on another device.

Tasks:
1. Export button generates a download of the entire JSON document with a filename like `pt-tracker-backup-YYYY-MM-DD.json`.
2. Import flow: file picker → parse → validate against the current schema → choose **Replace** (wipe and load) or **Merge** (additive; conflicts on `id` keep the imported version with a warning).
3. Schema validation rejects malformed files with a clear error and does not modify state.
4. Settings screen also surfaces the schema version, app version, total session count, and last-export date.

**Deliverables:**
- Working export and import flows with both replace and merge modes.
- A "you haven't backed up in N days" reminder banner after 14 days since last export.

**Testing requirements:**
- Unit tests for the validator covering valid input, missing fields, wrong types, and unknown schema versions.
- E2E test: export, wipe `localStorage`, import the file, confirm full state restored.
- Manual checklist:
  - Export, open the file, confirm it's readable JSON.
  - Import a malformed file, confirm a clean error message and no data loss.

---

### Phase 7 — Mobile Polish & Accessibility Audit
**Goal:** Every screen meets the standards in Section 4.

Tasks:
1. Audit every screen on a 375 px wide viewport (iPhone SE) and a 768 px wide viewport (tablet).
2. Run automated accessibility audits (Lighthouse, axe).
3. Manual keyboard-only walkthrough of every flow.
4. Manual one-handed test on a real phone — can the user complete an entire session log with only the left hand on a phone in the right hand's typical resting position? (Designed around a right-side-affected user; the engineer can test with their non-dominant hand.)
5. Fix any issues surfaced.

**Deliverables:**
- Lighthouse Accessibility score ≥ 95 on every screen.
- Zero axe violations on every screen.
- Documented manual audit results.

**Testing requirements:**
- Lighthouse run captured in CI as an artifact.
- A11y regressions block PRs going forward.

---

### Phase 8 — Documentation & Handoff
**Goal:** A future contributor (or the user himself) can understand and extend the app.

Tasks:
1. README covers: what the app does, how to run locally, how to deploy, where data lives, how to back up.
2. `ARCHITECTURE.md` covers the data model, storage strategy, and reducer actions.
3. `CONTRIBUTING.md` covers the testing requirements and the PR checklist (lint, tests, accessibility).
4. Tag a `v1.0.0` release in GitHub.

**Deliverables:**
- Three documentation files in the repo.
- Tagged release.
- Live, installable PWA at the GitHub Pages URL.

---

## 6. Cross-Cutting Testing Requirements

These apply across phases, not just at the end.

### Unit tests
- Every utility function in `src/utils/` has tests.
- Every reducer action has tests, including invalid inputs.
- Coverage target: 80% lines on `state/` and `utils/`. Components are exempt from line-coverage targets but every rendered branch must have a behavior test.

### Component tests (React Testing Library)
- Test behavior, not implementation. Assert on what the user sees and can do.
- No snapshot tests except for trivially stable presentational components.

### End-to-end tests (Playwright)
The following user journeys must each have a passing E2E test before V1 is considered done:
1. First-time user: open app → create an exercise → log a session → see it in history.
2. Returning user: app loads with existing data → log another session → charts update.
3. Backup and restore: export → clear storage → import → all data present.
4. Draft recovery: start logging a session → reload → resume the draft → save.

### Browser/device matrix (manual smoke before release)
- iOS Safari (latest, on an actual phone or simulator)
- Android Chrome (latest, on an actual phone or emulator)
- Desktop Chrome (latest)
- Desktop Firefox (latest)
- Desktop Safari (latest)

### Accessibility testing
- Lighthouse Accessibility ≥ 95 per screen.
- axe automated scan: zero violations per screen.
- Manual keyboard-only run of every user journey.

---

## 7. Acceptance Criteria for V1

V1 is ready for daily use when **all** of the following are true:

1. The app is live at the GitHub Pages URL.
2. All Phase 1–8 deliverables are complete.
3. All E2E tests in Section 6 pass on CI.
4. Lighthouse PWA, Accessibility, and Best Practices scores are each ≥ 90.
5. The user can install the app to a phone home screen and log a complete session offline.
6. The user can export, wipe, and re-import data without loss.
7. README is complete enough that someone other than the original author can run and deploy it.

---

## 8. Future Enhancements (Explicitly Out of Scope for V1)

Capture these as GitHub issues with a `future` label so they're not lost:

- Optional GitHub-backed sync via personal access token, layered on top of the existing local store.
- Photo or short-video attachments per exercise (form references).
- Reminders / scheduled session prompts.
- Importable exercise templates (e.g. a starter library for post-SDR rehab).
- Print-friendly session view to share with the PT.
- Dark mode.
- Multi-profile support.

---

## 9. Open Questions for the Implementer to Surface

If any of the following are unclear during implementation, ask before guessing:

1. Should "weight" units include kg as a setting, or is lbs hardcoded? (V1 default: lbs only.)
2. Should band color be customizable, or is the Theraband list fixed? (V1 default: fixed list.)
3. Should the exercise library ship with a starter set, or be empty on first run? (V1 default: empty, with a one-time "Add your first exercise" empty state.)
4. Should the app support multiple sessions on the same date? (V1 default: yes — date is not a unique key.)
