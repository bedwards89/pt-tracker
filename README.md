# PT Tracker

A mobile-first progressive web app for logging physical therapy sessions and tracking progress over time.

**No backend. No account. All data stays in your browser.**

---

## Features

- **Exercise library** — create and manage exercises with four tracking types: weight (reps × lbs), resistance band (color + reps), bodyweight (reps), and timed (seconds). Exercises can be archived to keep history intact without cluttering new sessions.
- **Session logging** — log a session with a date, one or more exercises, sets, and a post-session reflection (RPE, pain level, mood, notes). A "last time" reference shows your previous sets for each exercise while you log. Drafts auto-save so an interrupted session is always recoverable.
- **Session history** — browse past sessions newest-first. Filter by date range (30 days / 90 days / all time) or by exercise. Tap any session to see the full detail. Edit or delete sessions. Repeat a past session with one tap.
- **Progress charts** — four chart types: weekly activity bar, RPE + pain dual-line trend, per-exercise volume over time (line chart for weight/bodyweight/time, stacked bar by band color), and a pain-vs-volume recovery chart. Selectable date range: 4 weeks, 12 weeks, 6 months, all time.
- **Data backup** — export all data as a timestamped JSON file. Import a backup with Replace (full restore) or Merge (additive, incoming wins on id conflict). A reminder banner appears after 14 days without a backup.
- **PWA** — installable to the phone home screen. Works offline.
- **Dark mode** — toggle in the header of any screen. Preference is stored in `localStorage`.

---

## Running locally

```sh
npm install
npm run dev
# App runs at http://localhost:5173/pt-tracker/
```

## Testing

```sh
npm test                   # Vitest unit + component tests (169 tests)
npm run test:coverage      # Coverage report
npm run test:e2e           # Playwright end-to-end tests
```

Install Playwright browsers once if needed:

```sh
npx playwright install --with-deps chromium
```

## Deployment

Push to `main` — GitHub Actions lints, tests, builds, and deploys automatically to GitHub Pages.

First-time setup: repo Settings → Pages → Source: **GitHub Actions**.

See [docs/development.md](docs/development.md) for the full setup guide.

---

## Data & privacy

All data is stored in `localStorage` under the key `pt-tracker-v1`. Nothing leaves your device unless you explicitly export it. The exported `.json` file can be re-imported at any time on any device.

Draft sessions are stored separately under `pt-tracker-draft` and are cleared when you save or discard.

---

## Docs

| File | Contents |
|------|----------|
| [docs/architecture.md](docs/architecture.md) | Data model, storage schema (v2), state shape, reducer actions |
| [docs/development.md](docs/development.md) | Setup, commands, deployment, schema migration guide |
| [docs/accessibility.md](docs/accessibility.md) | A11y requirements and Phase 7 audit results |
| [docs/changelog.md](docs/changelog.md) | What changed and when, phase by phase |
| [CONTRIBUTING.md](CONTRIBUTING.md) | PR checklist, testing requirements, coding conventions |
