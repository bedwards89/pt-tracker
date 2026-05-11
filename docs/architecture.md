# Architecture

## Stack

| Layer | Choice | Notes |
|-------|--------|-------|
| Framework | React 18 | Context + useReducer, no Redux/Zustand |
| Build tool | Vite 8 | Base path `/pt-tracker/` for GitHub Pages |
| Styling | Tailwind CSS v4 | Class-based dark mode via `@custom-variant dark (&:where(.dark, .dark *))` |
| Charts | Recharts 3 | Declarative, React-native; SVG internals not tested |
| State | React Context + `useReducer` | Single context, single reducer |
| Storage | `localStorage` | Two keys: main data + draft |
| Backup | JSON export / import | Manual; Replace or Merge |
| Hosting | GitHub Pages | Static, free |
| CI/CD | GitHub Actions | lint → test → build → deploy on push to `main` |
| Testing | Vitest + RTL + Playwright + axe-core | 169 unit/component tests + E2E |
| PWA | vite-plugin-pwa | generateSW mode; offline-capable |

---

## localStorage Keys

| Key | Contents |
|-----|----------|
| `pt-tracker-v1` | Main `AppData` JSON document (exercises, sessions, meta) |
| `pt-tracker-draft` | Current in-progress `Session` or `null` |

### AppData shape

```jsonc
{
  "schemaVersion": 2,       // bump + migrate on any breaking change
  "exercises": [...],
  "sessions": [...],
  "lastExportAt": "2026-05-11T10:00:00.000Z" // or null
}
```

### Schema version policy

1. Increment `schemaVersion` in `storageAdapter.js`.
2. Write `migrateVN_to_VM(data)` — pure function, returns new shape.
3. Call it in `migrate()` in `storageAdapter.js`.
4. Write a migration test in `tests/state/storageAdapter.test.js`.

**Migrations shipped:**
- v1 → v2: adds `painLevel: 0` and `painNote: ''` to every `SessionEntry`.

---

## Data Model

Full JSDoc typedefs live in `src/types/index.js`.

### Exercise

```
id          uuid (crypto.randomUUID)
name        string, required, trimmed
trackingType  "weight" | "band" | "bodyweight" | "time"
targetArea  string, optional
notes       string, optional (PT form cues)
archived    boolean, default false — hides from session form; history preserved
createdAt   ISO timestamp
```

### Session

```
id          uuid
date        ISO date string (YYYY-MM-DD)
entries     SessionEntry[]
postSession PostSessionReflection | null
createdAt   ISO timestamp
updatedAt   ISO timestamp
```

### SessionEntry

```
id          uuid
exerciseId  foreign key → Exercise.id
sets        Set[]
entryNotes  string (optional per-entry note)
painLevel   0–10 (pain during this specific exercise)
painNote    string (location/description)
```

### Set (fields depend on trackingType)

```
reps              number — weight, bodyweight, band
weight            number (lbs) — weight only
bandColor         "yellow"|"red"|"green"|"blue"|"black"|"silver" — band only
durationSeconds   number — time only
completed         boolean (optional) — set marked complete during logging
```

**Band color ordinal progression:**
`yellow → red → green → blue → black → silver`

Stored as string enum with a fixed known index (`BAND_COLORS` constant in `reducer.js`), so charts can treat progression as ordinal without hardcoding lb-equivalents.

### PostSessionReflection

```
rpe           1–10 (Rate of Perceived Exertion)
painLevel     0–10 (overall session pain)
painLocation  string, optional
mood          "great"|"good"|"okay"|"rough"|"bad"
notes         string, free text
```

---

## State Shape

```js
// AppContext value
{
  state: {
    data: AppData,      // persisted to pt-tracker-v1
    draft: Session|null // persisted to pt-tracker-draft; null when no active session
  },
  dispatch: Function
}
```

The context provider (`AppContext.jsx`) loads both keys on mount and persists after every `dispatch`.

---

## Reducer Actions

All actions live in `src/state/reducer.js`.

### Exercise actions

| Action | Payload | Effect |
|--------|---------|--------|
| `EXERCISE_ADD` | `{ name, trackingType, targetArea?, notes? }` | Appends exercise; ignores blank name or invalid type |
| `EXERCISE_UPDATE` | `{ id, name, trackingType, targetArea?, notes? }` | Updates by id |
| `EXERCISE_ARCHIVE` | `{ id }` | Sets `archived: true` |
| `EXERCISE_UNARCHIVE` | `{ id }` | Sets `archived: false` |

### Session draft actions

| Action | Payload | Effect |
|--------|---------|--------|
| `SESSION_DRAFT_START` | `{ date? }` | Creates new draft with today's date |
| `SESSION_DRAFT_SET_DATE` | `{ date }` | Updates draft date |
| `SESSION_DRAFT_ADD_ENTRY` | `{ exerciseId }` | Appends empty entry to draft |
| `SESSION_DRAFT_REMOVE_ENTRY` | `{ entryId }` | Removes entry |
| `SESSION_DRAFT_SET_ENTRY_NOTES` | `{ entryId, notes }` | Sets per-entry notes |
| `SESSION_DRAFT_ADD_SET` | `{ entryId, set }` | Appends set to entry |
| `SESSION_DRAFT_UPDATE_SET` | `{ entryId, setIndex, set }` | Updates set fields by index |
| `SESSION_DRAFT_REMOVE_SET` | `{ entryId, setIndex }` | Removes set by index |
| `SESSION_DRAFT_SET_ENTRY_PAIN` | `{ entryId, painLevel, painNote }` | Sets per-entry pain |
| `SESSION_DRAFT_SET_REFLECTION` | `PostSessionReflection` | Sets post-session reflection on draft |

### Session lifecycle actions

| Action | Payload | Effect |
|--------|---------|--------|
| `SESSION_SAVE` | — | Moves draft to sessions; handles edit-in-place if `draft.editingSessionId` is set |
| `SESSION_DISCARD_DRAFT` | — | Clears draft |
| `SESSION_EDIT_START` | `{ session }` | Copies session to draft, sets `editingSessionId` |
| `SESSION_DRAFT_REPEAT` | `{ session }` | Creates new draft with same exercises as source, blank sets |
| `SESSION_DELETE` | `{ id }` | Removes session from collection |

### Backup actions

| Action | Payload | Effect |
|--------|---------|--------|
| `DATA_REPLACE` | imported `AppData` | Replaces exercises + sessions; preserves existing `lastExportAt` |
| `DATA_MERGE` | `{ data: AppData }` | Sets data to pre-merged result (merge computed in UI, incoming wins on id conflict) |
| `DATA_MARK_EXPORTED` | — | Stamps `lastExportAt` with current timestamp |

---

## Utility Modules

| Module | Exports | Purpose |
|--------|---------|---------|
| `utils/dates.js` | `todayISO`, `daysAgoISO`, `daysSinceISO`, `formatDate`, `formatDateShort` | Date helpers; all pure except `todayISO` and `daysSinceISO` which read the clock |
| `utils/ids.js` | `generateId` | Wraps `crypto.randomUUID()` |
| `utils/volume.js` | `computeSetVolume`, `computeSessionSummary` | Session-level volume string for history list |
| `utils/charts.js` | `filterByDateRange`, `computeWeeklyStreak`, `entryVolume`, `computeVolumeOverTime`, `computeBandVolumeByColor`, `computeRpeAndPain`, `computeSessionsPerWeek`, `computePainVsVolume`, `DATE_RANGES` | Pure aggregations for chart data; all tested |
| `utils/backup.js` | `validateImport`, `mergeData`, `triggerDownload` | Import validation, merge logic, file download |
| `utils/darkMode.js` | `getInitialDarkMode`, `applyDarkMode` | Reads/writes dark class on `<html>` and persists to `localStorage` |

---

## Folder Conventions

```
src/
  components/       presentational, reusable across features (none yet)
  features/
    exercises/      ExerciseList, ExerciseForm, ArchiveConfirmModal
    sessions/       SessionForm, SessionHistory, SessionDetail,
                    SetInput, ExercisePicker, ReflectionPanel,
                    DraftBanner, DeleteConfirmModal, SessionSummaryModal
    charts/         ChartsScreen
    backup/         BackupScreen
  state/
    AppContext.jsx   React Context + provider; loads/persists on every dispatch
    reducer.js       All actions
    storageAdapter.js  loadData, saveData, loadDraft, saveDraft, migrate
  types/
    index.js         JSDoc typedefs (not imported at runtime)
  utils/             Pure functions (see table above)

tests/               Vitest + RTL — mirrors src/ structure
e2e/                 Playwright
.github/workflows/   CI/CD
public/              PWA manifest, icons
```
