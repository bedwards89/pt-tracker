// Tests for backup import validation and merge logic.
// triggerDownload is a DOM side-effect and is excluded.
import { describe, it, expect } from 'vitest'
import { validateImport, mergeData } from '../../src/utils/backup.js'

// ─── validateImport ───────────────────────────────────────────────────────────

describe('validateImport', () => {
  const valid = {
    schemaVersion: 2,
    exercises: [{ id: 'e1', name: 'Squat', trackingType: 'weight' }],
    sessions: [{ id: 's1', date: '2026-05-01', entries: [] }],
    lastExportAt: null,
  }

  it('accepts a valid backup object', () => {
    expect(validateImport(valid).valid).toBe(true)
    expect(validateImport(valid).errors).toHaveLength(0)
  })

  it('rejects null', () => {
    const { valid: ok, errors } = validateImport(null)
    expect(ok).toBe(false)
    expect(errors.length).toBeGreaterThan(0)
  })

  it('rejects an array', () => {
    expect(validateImport([]).valid).toBe(false)
  })

  it('rejects missing exercises field', () => {
    const { valid: ok, errors } = validateImport({ sessions: [] })
    expect(ok).toBe(false)
    expect(errors.some((e) => e.includes('exercises'))).toBe(true)
  })

  it('rejects missing sessions field', () => {
    const { valid: ok, errors } = validateImport({ exercises: [] })
    expect(ok).toBe(false)
    expect(errors.some((e) => e.includes('sessions'))).toBe(true)
  })

  it('rejects exercises where an item is missing id', () => {
    const bad = { ...valid, exercises: [{ name: 'X', trackingType: 'weight' }] }
    expect(validateImport(bad).valid).toBe(false)
  })

  it('rejects sessions where an item is missing date', () => {
    const bad = { ...valid, sessions: [{ id: 's1', entries: [] }] }
    expect(validateImport(bad).valid).toBe(false)
  })

  it('rejects sessions where an item has non-array entries', () => {
    const bad = { ...valid, sessions: [{ id: 's1', date: '2026-01-01', entries: null }] }
    expect(validateImport(bad).valid).toBe(false)
  })

  it('rejects backup with a schema version higher than the current app supports', () => {
    const future = { ...valid, schemaVersion: 999 }
    const { valid: ok, errors } = validateImport(future)
    expect(ok).toBe(false)
    expect(errors.some((e) => e.includes('schema'))).toBe(true)
  })

  it('accepts backup with a lower schema version (old backup, migrated on load)', () => {
    const old = { ...valid, schemaVersion: 1 }
    expect(validateImport(old).valid).toBe(true)
  })
})

// ─── mergeData ────────────────────────────────────────────────────────────────

describe('mergeData', () => {
  const base = {
    schemaVersion: 2,
    exercises: [{ id: 'e1', name: 'Squat', trackingType: 'weight' }],
    sessions: [{ id: 's1', date: '2026-05-01', entries: [] }],
    lastExportAt: '2026-05-01T00:00:00.000Z',
  }

  it('keeps all existing records when incoming is empty', () => {
    const result = mergeData(base, { ...base, exercises: [], sessions: [] })
    expect(result.exercises).toHaveLength(1)
    expect(result.sessions).toHaveLength(1)
  })

  it('adds new records from incoming', () => {
    const incoming = {
      ...base,
      exercises: [{ id: 'e2', name: 'Lunge', trackingType: 'bodyweight' }],
      sessions: [{ id: 's2', date: '2026-05-10', entries: [] }],
    }
    const result = mergeData(base, incoming)
    expect(result.exercises).toHaveLength(2)
    expect(result.sessions).toHaveLength(2)
  })

  it('incoming record overwrites existing record with same id', () => {
    const incoming = {
      ...base,
      exercises: [{ id: 'e1', name: 'Squat (updated)', trackingType: 'weight' }],
    }
    const result = mergeData(base, incoming)
    expect(result.exercises).toHaveLength(1)
    expect(result.exercises[0].name).toBe('Squat (updated)')
  })

  it('preserves existing lastExportAt (not overwritten by incoming)', () => {
    const incoming = { ...base, lastExportAt: '2020-01-01T00:00:00.000Z' }
    const result = mergeData(base, incoming)
    expect(result.lastExportAt).toBe(base.lastExportAt)
  })

  it('takes the higher schemaVersion', () => {
    const incoming = { ...base, schemaVersion: 3 }
    expect(mergeData(base, incoming).schemaVersion).toBe(3)
  })
})
