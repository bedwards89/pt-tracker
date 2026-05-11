// Tests for BackupScreen: stats display, export dispatch, import validation,
// replace/merge modal flow, and import error display.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BackupScreen from '../../src/features/backup/BackupScreen.jsx'
import * as AppContext from '../../src/state/AppContext.jsx'
import * as backupUtils from '../../src/utils/backup.js'

vi.mock('../../src/state/AppContext.jsx', () => ({
  useAppState: vi.fn(),
}))

vi.mock('../../src/utils/backup.js', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    triggerDownload: vi.fn(),
  }
})

const baseData = {
  schemaVersion: 2,
  exercises: [
    { id: 'e1', name: 'Squat', trackingType: 'weight', archived: false, createdAt: 'x' },
  ],
  sessions: [
    { id: 's1', date: '2026-05-01', entries: [], createdAt: 'x', updatedAt: 'x' },
    { id: 's2', date: '2026-05-08', entries: [], createdAt: 'x', updatedAt: 'x' },
  ],
  lastExportAt: null,
}

function setup(dataOverrides = {}) {
  const dispatch = vi.fn()
  AppContext.useAppState.mockReturnValue({
    state: { data: { ...baseData, ...dataOverrides }, draft: null },
    dispatch,
  })
  render(<BackupScreen />)
  return { dispatch }
}

// ─── Stats display ────────────────────────────────────────────────────────────

describe('stats display', () => {
  it('shows session count', () => {
    setup()
    expect(screen.getByText('2')).toBeTruthy()
  })

  it('shows active exercise count', () => {
    setup()
    expect(screen.getByText('1')).toBeTruthy()
  })

  it('shows "Never" when no backup has been taken', () => {
    setup({ lastExportAt: null })
    expect(screen.getByText('Never')).toBeTruthy()
  })

  it('shows formatted date when lastExportAt is set', () => {
    setup({ lastExportAt: '2026-05-01T00:00:00.000Z' })
    expect(screen.queryByText('Never')).toBeNull()
  })
})

// ─── Export ───────────────────────────────────────────────────────────────────

describe('export', () => {
  it('calls triggerDownload and dispatches DATA_MARK_EXPORTED on click', async () => {
    const user = userEvent.setup()
    const { dispatch } = setup()
    await user.click(screen.getByRole('button', { name: /download backup/i }))
    expect(backupUtils.triggerDownload).toHaveBeenCalled()
    expect(dispatch).toHaveBeenCalledWith({ type: 'DATA_MARK_EXPORTED' })
  })
})

// ─── Import ───────────────────────────────────────────────────────────────────

const VALID_BACKUP = JSON.stringify({
  schemaVersion: 2,
  exercises: [{ id: 'ex-new', name: 'Lunge', trackingType: 'bodyweight' }],
  sessions: [{ id: 's-new', date: '2026-05-10', entries: [] }],
  lastExportAt: null,
})

const INVALID_BACKUP = JSON.stringify({ notExercises: true })

function makeFile(content, name = 'backup.json') {
  return new File([content], name, { type: 'application/json' })
}

describe('import', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows import modal after picking a valid file', async () => {
    const user = userEvent.setup()
    setup()
    const input = document.querySelector('input[type="file"]')
    await user.upload(input, makeFile(VALID_BACKUP))
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toBeTruthy()
    expect(dialog.textContent).toMatch(/1.*exercise/i)
    expect(dialog.textContent).toMatch(/1.*session/i)
  })

  it('shows error for invalid file without opening modal', async () => {
    const user = userEvent.setup()
    setup()
    const input = document.querySelector('input[type="file"]')
    await user.upload(input, makeFile(INVALID_BACKUP))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(screen.getByRole('alert')).toBeTruthy()
  })

  it('shows error for non-JSON file', async () => {
    const user = userEvent.setup()
    setup()
    const input = document.querySelector('input[type="file"]')
    await user.upload(input, makeFile('not json at all', 'file.json'))
    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy())
  })

  it('dispatches DATA_REPLACE on Replace click', async () => {
    const user = userEvent.setup()
    const { dispatch } = setup()
    const input = document.querySelector('input[type="file"]')
    await user.upload(input, makeFile(VALID_BACKUP))
    await screen.findByRole('dialog')
    await user.click(screen.getByRole('button', { name: /replace all data/i }))
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'DATA_REPLACE' })
    )
  })

  it('dispatches DATA_MERGE on Merge click', async () => {
    const user = userEvent.setup()
    const { dispatch } = setup()
    const input = document.querySelector('input[type="file"]')
    await user.upload(input, makeFile(VALID_BACKUP))
    await screen.findByRole('dialog')
    await user.click(screen.getByRole('button', { name: /^merge$/i }))
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'DATA_MERGE' })
    )
  })

  it('closes modal on Cancel without dispatching', async () => {
    const user = userEvent.setup()
    const { dispatch } = setup()
    const input = document.querySelector('input[type="file"]')
    await user.upload(input, makeFile(VALID_BACKUP))
    await screen.findByRole('dialog')
    await user.click(screen.getByRole('button', { name: /cancel/i }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(dispatch).not.toHaveBeenCalled()
  })
})
