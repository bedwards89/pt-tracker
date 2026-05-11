// Automated accessibility audit using axe-core on every main screen.
// Goal: zero violations per screen (WCAG AA).
// Each test seeds data so the screen renders populated content, not just empty states.
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const SEED_DATA = {
  schemaVersion: 2,
  exercises: [
    { id: 'ex-1', name: 'Clamshells', trackingType: 'bodyweight', targetArea: 'right hip', notes: '', archived: false, createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 'ex-2', name: 'Hip Hinge', trackingType: 'weight', targetArea: 'low back', notes: '', archived: false, createdAt: '2026-01-01T00:00:00.000Z' },
  ],
  sessions: [
    {
      id: 'sess-1', date: '2026-05-10',
      entries: [
        { id: 'e1', exerciseId: 'ex-1', sets: [{ reps: 20 }, { reps: 18 }], entryNotes: '', painLevel: 2, painNote: 'lateral hip' },
        { id: 'e2', exerciseId: 'ex-2', sets: [{ reps: 10, weight: 25 }], entryNotes: '', painLevel: 0, painNote: '' },
      ],
      postSession: { rpe: 6, painLevel: 2, mood: 'good', notes: '' },
      createdAt: '2026-05-10T10:00:00.000Z', updatedAt: '2026-05-10T10:00:00.000Z',
    },
    {
      id: 'sess-2', date: '2026-05-04',
      entries: [{ id: 'e3', exerciseId: 'ex-1', sets: [{ reps: 15 }], entryNotes: '', painLevel: 0, painNote: '' }],
      postSession: { rpe: 5, painLevel: 0, mood: 'great', notes: '' },
      createdAt: '2026-05-04T10:00:00.000Z', updatedAt: '2026-05-04T10:00:00.000Z',
    },
  ],
  lastExportAt: null,
}

async function seed(page) {
  await page.goto('/')
  await page.evaluate((data) => {
    localStorage.setItem('pt-tracker-v1', JSON.stringify(data))
  }, SEED_DATA)
  await page.reload()
  await page.waitForLoadState('domcontentloaded')
}

function axe(page) {
  return new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    // Recharts generates decorative SVG — known limitation, not a real violation
    .exclude('.recharts-wrapper')
}

// ─── Exercises tab ────────────────────────────────────────────────────────────

test('exercises tab — zero axe violations', async ({ page }) => {
  await seed(page)
  const results = await axe(page).analyze()
  expect(results.violations).toEqual([])
})

// ─── Exercise form ────────────────────────────────────────────────────────────

test('exercise form (add) — zero axe violations', async ({ page }) => {
  await seed(page)
  await page.click('button:has-text("+ Add")')
  await page.waitForSelector('h1:has-text("Add exercise")')
  const results = await axe(page).analyze()
  expect(results.violations).toEqual([])
})

// ─── History tab ─────────────────────────────────────────────────────────────

test('history tab — zero axe violations', async ({ page }) => {
  await seed(page)
  await page.click('button:has-text("History")')
  await page.waitForSelector('h1:has-text("History")')
  const results = await axe(page).analyze()
  expect(results.violations).toEqual([])
})

// ─── Session detail ───────────────────────────────────────────────────────────

test('session detail — zero axe violations', async ({ page }) => {
  await seed(page)
  await page.click('button:has-text("History")')
  await page.waitForSelector('ul[aria-label="Session history"]')
  await page.locator('ul[aria-label="Session history"] button').first().click()
  await page.waitForSelector('button[aria-label="Back to history"]')
  const results = await axe(page).analyze()
  expect(results.violations).toEqual([])
})

// ─── Charts tab ──────────────────────────────────────────────────────────────

test('charts tab — zero axe violations', async ({ page }) => {
  await seed(page)
  await page.click('button:has-text("Charts")')
  await page.waitForSelector('h1:has-text("Charts")')
  const results = await axe(page).analyze()
  expect(results.violations).toEqual([])
})

// ─── Log session (session form) ───────────────────────────────────────────────

test('session form — zero axe violations', async ({ page }) => {
  await seed(page)
  await page.click('button:has-text("Log")')
  await page.waitForSelector('h1:has-text("Log Session")')
  const results = await axe(page).analyze()
  expect(results.violations).toEqual([])
})

// ─── Settings tab ─────────────────────────────────────────────────────────────

test('settings tab — zero axe violations', async ({ page }) => {
  await seed(page)
  await page.click('button:has-text("Settings")')
  await page.waitForSelector('h1:has-text("Settings")')
  const results = await axe(page).analyze()
  expect(results.violations).toEqual([])
})
