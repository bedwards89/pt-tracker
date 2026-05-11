// E2E test for the backup-and-restore round trip (Section 6 required journey).
// Export → wipe localStorage → import the file → confirm full state restored.
import { test, expect } from '@playwright/test'
import path from 'path'
import os from 'os'
import fs from 'fs'

const EXERCISE = {
  id: 'ex-1',
  name: 'Clamshells',
  trackingType: 'bodyweight',
  targetArea: 'right hip',
  notes: '',
  archived: false,
  createdAt: '2026-01-01T00:00:00.000Z',
}

const SESSION = {
  id: 'sess-1',
  date: '2026-05-10',
  entries: [
    {
      id: 'entry-1',
      exerciseId: 'ex-1',
      sets: [{ reps: 20 }, { reps: 18 }],
      entryNotes: '',
      painLevel: 0,
      painNote: '',
    },
  ],
  postSession: { rpe: 6, painLevel: 1, mood: 'good', notes: '' },
  createdAt: '2026-05-10T10:00:00.000Z',
  updatedAt: '2026-05-10T10:00:00.000Z',
}

async function seedData(page) {
  await page.goto('/')
  await page.evaluate(({ exercise, session }) => {
    const data = {
      schemaVersion: 2,
      exercises: [exercise],
      sessions: [session],
      lastExportAt: null,
    }
    localStorage.setItem('pt-tracker-v1', JSON.stringify(data))
  }, { exercise: EXERCISE, session: SESSION })
  await page.reload()
}

test('backup and restore: export → wipe → import → all data present', async ({ page }) => {
  await seedData(page)

  // Navigate to Settings tab and trigger export
  await page.click('button:has-text("Settings")')
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()

  // Set up download promise before clicking
  const downloadPromise = page.waitForEvent('download')
  await page.click('button:has-text("Download backup")')
  const download = await downloadPromise

  // Save the downloaded file to a temp path
  const tmpFile = path.join(os.tmpdir(), `pt-backup-${Date.now()}.json`)
  await download.saveAs(tmpFile)

  // Verify the file is valid JSON containing our data
  const fileContent = fs.readFileSync(tmpFile, 'utf-8')
  const parsed = JSON.parse(fileContent)
  expect(parsed.exercises).toHaveLength(1)
  expect(parsed.exercises[0].name).toBe('Clamshells')
  expect(parsed.sessions).toHaveLength(1)
  expect(parsed.sessions[0].id).toBe('sess-1')

  // Wipe localStorage
  await page.evaluate(() => localStorage.clear())
  await page.reload()

  // Confirm data is gone — no sessions in history
  await page.click('button:has-text("History")')
  await expect(page.getByText(/no sessions yet/i)).toBeVisible()

  // Navigate to Settings and import the backup file
  await page.click('button:has-text("Settings")')
  const fileInput = page.locator('input[type="file"]')
  await fileInput.setInputFiles(tmpFile)

  // Import modal should appear
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('dialog')).toContainText('1')

  // Choose Replace
  await page.click('button:has-text("Replace all data")')

  // Confirm data is restored — History should show the session
  await page.click('button:has-text("History")')
  await expect(page.getByText('May 10')).toBeVisible()

  // Clean up temp file
  fs.unlinkSync(tmpFile)
})

test('import: malformed file shows error and does not change data', async ({ page }) => {
  await seedData(page)
  await page.click('button:has-text("Settings")')

  const fileInput = page.locator('input[type="file"]')
  const badFile = path.join(os.tmpdir(), 'bad.json')
  fs.writeFileSync(badFile, '{"notExercises": true}')
  await fileInput.setInputFiles(badFile)

  // Error shown, no modal
  await expect(page.getByRole('alert')).toBeVisible()
  expect(await page.getByRole('dialog').count()).toBe(0)

  // Data unchanged — History still has the session
  await page.click('button:has-text("History")')
  await expect(page.getByText('May 10')).toBeVisible()

  fs.unlinkSync(badFile)
})
