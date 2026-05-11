// E2E tests for session history flows: edit and delete a saved session.
// Depends on the app being able to log and save sessions end-to-end.
import { test, expect } from '@playwright/test'

// Seed a session directly via localStorage so tests don't depend on the
// session-logging UI being exercised in every run.
async function seedSession(page, session, exercises = []) {
  await page.goto('/')
  await page.evaluate(({ session, exercises }) => {
    const data = {
      schemaVersion: 1,
      exercises,
      sessions: [session],
    }
    localStorage.setItem('pt-tracker-v1', JSON.stringify(data))
  }, { session, exercises })
  // Reload so AppProvider picks up the seeded data
  await page.reload()
}

const EXERCISE = {
  id: 'ex-seed',
  name: 'Clamshells',
  trackingType: 'bodyweight',
  targetArea: 'hip',
  notes: '',
  archived: false,
  createdAt: '2026-01-01T00:00:00.000Z',
}

function makeSession(overrides = {}) {
  const now = new Date().toISOString()
  return {
    id: 'sess-seed',
    date: new Date().toISOString().slice(0, 10),
    entries: [{
      id: 'entry-seed',
      exerciseId: 'ex-seed',
      sets: [{ reps: 10 }],
      entryNotes: '',
    }],
    postSession: { rpe: 6, painLevel: 0, mood: 'good', notes: '' },
    createdAt: now,
    updatedAt: now,
    ...overrides,
  }
}

test.describe('Session history — edit flow', () => {
  test('edit a saved session and confirm changes persist', async ({ page }) => {
    await seedSession(page, makeSession(), [EXERCISE])

    // Navigate to History tab
    await page.getByRole('button', { name: /history/i }).click()
    // Click the session row
    await page.getByRole('listitem').first().getByRole('button').click()
    // Click Edit
    await page.getByRole('button', { name: /edit session/i }).click()

    // Now in session form — change the date to a known past date
    const dateInput = page.getByLabel(/date/i)
    await dateInput.fill('2026-01-15')

    // Save
    await page.getByRole('button', { name: /save session/i }).click()

    // Should land back on history; find the updated date
    await expect(page.getByText(/Jan 15/i)).toBeVisible()
  })
})

test.describe('Session history — delete flow', () => {
  test('delete a saved session and confirm it is removed', async ({ page }) => {
    await seedSession(page, makeSession(), [EXERCISE])

    await page.getByRole('button', { name: /history/i }).click()
    await page.getByRole('listitem').first().getByRole('button').click()

    // Click Delete → modal appears
    await page.getByRole('button', { name: /delete session/i }).click()
    await expect(page.getByRole('dialog')).toBeVisible()

    // Confirm delete
    await page.getByRole('dialog').getByRole('button', { name: /delete session/i }).click()

    // Back on history list — empty state
    await expect(page.getByText(/no sessions yet/i)).toBeVisible()
  })
})

test.describe('Draft recovery', () => {
  test('start a session, reload, resume draft, and save', async ({ page }) => {
    // Seed one exercise so we can add an entry
    await page.goto('/')
    await page.evaluate((exercise) => {
      const data = { schemaVersion: 1, exercises: [exercise], sessions: [] }
      localStorage.setItem('pt-tracker-v1', JSON.stringify(data))
    }, EXERCISE)
    await page.reload()

    // Start a new session
    await page.getByRole('button', { name: /log session/i }).click()
    // Reload mid-session to simulate interrupted session
    await page.reload()

    // Draft banner should appear on the Exercises tab
    await expect(page.getByText(/resume/i)).toBeVisible()

    // Resume draft
    await page.getByRole('button', { name: /resume/i }).click()

    // Save the draft session
    await page.getByRole('button', { name: /save session/i }).click()

    // Should land in history with one session
    await expect(page.getByRole('listitem')).toHaveCount(1)
  })
})
