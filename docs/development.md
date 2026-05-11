# Development Guide

## Prerequisites

- Node.js 20+
- npm 9+

## Setup

```sh
git clone https://github.com/<your-username>/pt-tracker.git
cd pt-tracker
npm install
```

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server at http://localhost:5173/pt-tracker/ |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | ESLint — must be zero errors for CI to pass |
| `npm test` | Vitest unit + component tests (single run) |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:coverage` | Coverage report (target: 80% lines on `state/` and `utils/`) |
| `npm run test:e2e` | Playwright end-to-end tests |

## E2E setup

Install Playwright browsers once:

```sh
npx playwright install --with-deps chromium
```

Playwright's `webServer` config starts the dev server automatically when you run `npm run test:e2e`. You can also point it at a running server.

## Deployment

Pushing to `main` triggers the GitHub Actions workflow:

1. `npm run lint` — zero errors required
2. `npm test` — all tests must pass
3. `npm run build` — production build
4. Deploy to GitHub Pages

**First-time repo setup:** Go to repo Settings → Pages → Source: **GitHub Actions**.

The live URL will be `https://<username>.github.io/pt-tracker/`.

No environment variables or secrets are needed — the app is fully static.

---

## Dark mode

Dark mode is implemented via a class on `<html>` (`class="dark"`). Tailwind uses `@custom-variant dark (&:where(.dark, .dark *))` (configured in `src/index.css`).

The toggle reads/writes `localStorage` key `pt-tracker-dark`. It also reads `prefers-color-scheme` on first load if no stored preference exists.

**Design convention: dark mode is the primary/default design target.** When writing new UI, design for dark mode first. Use `dark:` to adapt to light mode, not the reverse. Never use semi-transparent dark overlays (`dark:bg-*-900/20`) — use solid, opaque dark backgrounds.

---

## Schema migrations

When you change the shape of data stored in `localStorage`:

1. Increment `CURRENT_SCHEMA_VERSION` in `src/state/storageAdapter.js`.
2. Write a pure migration function:
   ```js
   function migrateV2toV3(data) {
     return { ...data, schemaVersion: 3, /* new fields */ }
   }
   ```
3. Add a call in `migrate()`:
   ```js
   if (v < 3) d = migrateV2toV3(d)
   ```
4. Write tests in `tests/state/storageAdapter.test.js`:
   - V(n-1) data → migrated correctly
   - Already-at-Vn data → no-op (idempotent)
5. Update `CURRENT_SCHEMA_VERSION` in `src/utils/backup.js` (used by import validation).

**Migrations already shipped:**
- v1 → v2: adds `painLevel: 0` and `painNote: ''` to every `SessionEntry`

---

## Adding a new chart

1. Write a pure aggregation function in `src/utils/charts.js` — return a sorted array ready for Recharts.
2. Write tests in `tests/utils/charts.test.js` covering: empty input, single data point, edge cases.
3. Add the chart component to `src/features/charts/ChartsScreen.jsx`.
4. Add an empty state component for sparse data.

## Adding a new reducer action

1. Add the `case` to `src/state/reducer.js`.
2. Add tests in `tests/state/reducer.test.js` covering: happy path, no-op on invalid input.
3. Dispatch from the relevant component.

## Key dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `react` | 18 | UI framework |
| `recharts` | 3 | Charts |
| `tailwindcss` | 4 | Styling |
| `vite` | 8 | Build tool |
| `vite-plugin-pwa` | 1 | Service worker + manifest |
| `vitest` | 4 | Unit + component testing |
| `@testing-library/react` | 16 | Component test utilities |
| `@playwright/test` | 1.59 | E2E testing |
| `@axe-core/playwright` | 4 | Automated accessibility scanning |
| `eslint-plugin-react-hooks` | 7 | React Compiler linting rules (purity, memoization) |
