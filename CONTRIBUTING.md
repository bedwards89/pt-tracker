# Contributing

## PR checklist

Before opening a PR, confirm every item:

- [ ] `npm run lint` — zero errors
- [ ] `npm test` — all tests pass
- [ ] `npm run test:e2e` — all Playwright tests pass
- [ ] New feature: tests written first, then implementation
- [ ] Bug fix: regression test added that would have caught it
- [ ] Any `localStorage` schema change: `schemaVersion` bumped + migration function + migration test (see [schema migration guide](docs/development.md#schema-migrations))
- [ ] Zero new axe violations (run `npm run test:e2e` — accessibility spec covers all screens)
- [ ] UI reviewed in **dark mode first** (dark mode is the primary design target)
- [ ] No new semi-transparent dark overlays (`dark:bg-*/20` etc.) — use solid opaque dark backgrounds
- [ ] Touch targets ≥ 44×44 px on all interactive elements
- [ ] docs/ updated if architecture, data model, or commands changed

---

## Testing requirements

### Unit tests (`tests/`)

| Area | What to test |
|------|-------------|
| `src/state/reducer.js` | Every action — happy path + invalid input + edge cases |
| `src/state/storageAdapter.js` | Read, write, error paths (malformed JSON, quota exceeded) |
| `src/utils/` | Every aggregation/utility function — empty input, single point, edge cases |
| Components (RTL) | Behavior not implementation — what the user sees and can do |

Coverage targets: **80% lines** on `src/state/` and `src/utils/`. Components have no line target but every rendered branch needs a test.

### E2E tests (`e2e/`)

Four mandatory journeys must always pass:

1. First-time user: open → create exercise → log session → see in history
2. Returning user: load with data → log another session → charts update
3. Backup and restore: export → clear storage → import → all data present
4. Draft recovery: start logging → reload → resume draft → save

### What not to test

- Recharts SVG internals — assert on data passed in, not rendered output
- Tailwind classes — caught manually
- Trivial one-liners with no branching logic
- Snapshot tests (except stable presentational components)

---

## Coding conventions

**Language:** Plain JavaScript (no TypeScript). JSDoc typedefs in `src/types/index.js`.

**State:** React Context + `useReducer` only. No Redux, no Zustand, no new context providers.

**Storage:** `localStorage` only. No IndexedDB, no backend calls, no third-party SDKs.

**Comments:** Default to none. Only add a comment when the *why* is non-obvious (hidden constraint, subtle invariant, workaround). Never comment *what* the code does.

**Dark mode:** Design dark mode first. Use `dark:` to adapt to light, not the reverse. Never use semi-transparent dark overlays — use solid opaque colors (e.g. `dark:bg-amber-950` not `dark:bg-amber-900/20`).

**Accessibility:** Not polish — part of acceptance. Any PR that regresses a11y gets bounced. Run the axe E2E spec and verify contrast manually in both modes.

**Dependencies:** No new dependencies without justification (size, alternatives considered). No paid SaaS, no analytics, no drag-and-drop libraries without a button-based alternative.

**Docs:** Keep `docs/` current. Move completed items from `todo.md` to `changelog.md`. Don't let architecture or command docs go stale.
