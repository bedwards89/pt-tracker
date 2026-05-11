// Tests for the localStorage storage adapter: read, write, clear, and error paths.
// Uses vitest's localStorage mock (jsdom provides it).
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { loadData, saveData, clearData } from '../../src/state/storageAdapter.js'

const KEY = 'pt-tracker-v1'

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('loadData', () => {
  it('returns empty data when key is absent', () => {
    const data = loadData()
    expect(data.schemaVersion).toBe(2)
    expect(data.exercises).toEqual([])
    expect(data.sessions).toEqual([])
  })

  it('returns parsed data when key exists', () => {
    const stored = { schemaVersion: 1, exercises: [{ id: '1' }], sessions: [], lastExportAt: null }
    localStorage.setItem(KEY, JSON.stringify(stored))
    const data = loadData()
    expect(data.exercises).toHaveLength(1)
  })

  it('returns empty data when JSON is malformed', () => {
    localStorage.setItem(KEY, '{bad json}}}')
    const data = loadData()
    expect(data.exercises).toEqual([])
  })
})

describe('saveData', () => {
  it('persists data to localStorage', () => {
    const data = { schemaVersion: 1, exercises: [], sessions: [], lastExportAt: null }
    saveData(data)
    const raw = localStorage.getItem(KEY)
    expect(JSON.parse(raw)).toEqual(data)
  })

  it('throws when localStorage quota is exceeded', () => {
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('QuotaExceededError')
    })
    expect(() => saveData({ schemaVersion: 1, exercises: [], sessions: [] })).toThrow()
  })
})

describe('loadData — migration', () => {
  it('migrates v1 data: bumps schemaVersion to 2 and adds painLevel/painNote to entries', () => {
    const v1 = {
      schemaVersion: 1,
      exercises: [],
      sessions: [{
        id: 's1', date: '2026-01-01',
        entries: [{ id: 'e1', exerciseId: 'ex-1', sets: [], entryNotes: '' }],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      }],
      lastExportAt: null,
    }
    localStorage.setItem('pt-tracker-v1', JSON.stringify(v1))
    const data = loadData()
    expect(data.schemaVersion).toBe(2)
    expect(data.sessions[0].entries[0].painLevel).toBe(0)
    expect(data.sessions[0].entries[0].painNote).toBe('')
  })

  it('does not overwrite existing painLevel when re-migrating', () => {
    const v1WithPain = {
      schemaVersion: 1,
      exercises: [],
      sessions: [{
        id: 's1', date: '2026-01-01',
        entries: [{ id: 'e1', exerciseId: 'ex-1', sets: [], entryNotes: '', painLevel: 7, painNote: 'knee' }],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      }],
      lastExportAt: null,
    }
    localStorage.setItem('pt-tracker-v1', JSON.stringify(v1WithPain))
    const data = loadData()
    expect(data.sessions[0].entries[0].painLevel).toBe(7)
    expect(data.sessions[0].entries[0].painNote).toBe('knee')
  })

  it('is a no-op for data already at v2', () => {
    const v2 = {
      schemaVersion: 2,
      exercises: [],
      sessions: [{
        id: 's1', date: '2026-01-01',
        entries: [{ id: 'e1', exerciseId: 'ex-1', sets: [], entryNotes: '', painLevel: 3, painNote: 'hip' }],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      }],
      lastExportAt: null,
    }
    localStorage.setItem('pt-tracker-v1', JSON.stringify(v2))
    const data = loadData()
    expect(data.schemaVersion).toBe(2)
    expect(data.sessions[0].entries[0].painLevel).toBe(3)
  })
})

describe('clearData', () => {
  it('removes the key from localStorage', () => {
    localStorage.setItem(KEY, '{}')
    clearData()
    expect(localStorage.getItem(KEY)).toBeNull()
  })
})
