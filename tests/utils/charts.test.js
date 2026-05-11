// Tests for chart aggregation utilities.
// Covers empty input, single-session, mixed tracking types, and streak logic.
import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  computeWeeklyStreak,
  filterByDateRange,
  computeVolumeOverTime,
  computeBandVolumeByColor,
  computeRpeAndPain,
  computeSessionsPerWeek,
  computePainVsVolume,
  entryVolume,
} from '../../src/utils/charts.js'

function makeSession(id, date, entries = [], postSession = null) {
  return { id, date, entries, postSession, createdAt: date + 'T00:00:00.000Z', updatedAt: date + 'T00:00:00.000Z' }
}

function makeEntry(exerciseId, sets = [], painLevel = 0) {
  return { id: `e-${exerciseId}`, exerciseId, sets, entryNotes: '', painLevel, painNote: '' }
}

// ─── entryVolume ──────────────────────────────────────────────────────────────

describe('entryVolume', () => {
  it('weight: sums reps × weight', () => {
    expect(entryVolume([{ reps: 10, weight: 25 }, { reps: 8, weight: 25 }], 'weight')).toBe(450)
  })
  it('bodyweight: sums reps', () => {
    expect(entryVolume([{ reps: 15 }, { reps: 12 }], 'bodyweight')).toBe(27)
  })
  it('time: sums durationSeconds', () => {
    expect(entryVolume([{ durationSeconds: 30 }, { durationSeconds: 45 }], 'time')).toBe(75)
  })
  it('band: sums reps', () => {
    expect(entryVolume([{ reps: 10, bandColor: 'red' }, { reps: 10, bandColor: 'green' }], 'band')).toBe(20)
  })
  it('returns 0 for empty sets', () => {
    expect(entryVolume([], 'weight')).toBe(0)
  })
  it('handles null/undefined sets', () => {
    expect(entryVolume(null, 'weight')).toBe(0)
  })
})

// ─── filterByDateRange ────────────────────────────────────────────────────────

describe('filterByDateRange', () => {
  it('returns all sessions when weeks is null', () => {
    const sessions = [makeSession('s1', '2020-01-01'), makeSession('s2', '2026-05-10')]
    expect(filterByDateRange(sessions, null)).toHaveLength(2)
  })
  it('filters out sessions older than N weeks', () => {
    const recent = makeSession('s1', new Date().toISOString().slice(0, 10))
    const old = makeSession('s2', '2020-01-01')
    const result = filterByDateRange([recent, old], 4)
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('s1')
  })
})

// ─── computeWeeklyStreak ─────────────────────────────────────────────────────

describe('computeWeeklyStreak', () => {
  afterEach(() => { vi.useRealTimers() })

  it('returns 0 for empty sessions', () => {
    expect(computeWeeklyStreak([])).toBe(0)
  })

  it('returns 0 when most recent session is more than 1 week ago', () => {
    const old = makeSession('s1', '2020-01-06') // Mon
    expect(computeWeeklyStreak([old])).toBe(0)
  })

  it('counts consecutive weeks including current week', () => {
    // Pin "today" to a known Monday
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-05-11T12:00:00Z')) // Monday
    const sessions = [
      makeSession('s1', '2026-05-11'), // this week
      makeSession('s2', '2026-05-04'), // last week
      makeSession('s3', '2026-04-27'), // 2 weeks ago
    ]
    expect(computeWeeklyStreak(sessions)).toBe(3)
  })

  it('stops at first gap', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-05-11T12:00:00Z'))
    const sessions = [
      makeSession('s1', '2026-05-11'), // this week
      makeSession('s2', '2026-05-04'), // last week
      // gap — week of Apr 27 missing
      makeSession('s3', '2026-04-20'), // 3 weeks ago
    ]
    expect(computeWeeklyStreak(sessions)).toBe(2)
  })

  it('counts last week as active if no session this week yet', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-05-13T12:00:00Z')) // Wednesday
    const sessions = [
      makeSession('s1', '2026-05-04'), // last week (Mon May 4 week)
      makeSession('s2', '2026-04-27'),
    ]
    expect(computeWeeklyStreak(sessions)).toBe(2)
  })
})

// ─── computeVolumeOverTime ────────────────────────────────────────────────────

describe('computeVolumeOverTime', () => {
  it('returns empty for no matching sessions', () => {
    expect(computeVolumeOverTime([], 'ex1', 'weight')).toEqual([])
  })

  it('returns single data point for one session', () => {
    const s = makeSession('s1', '2026-05-01', [makeEntry('ex1', [{ reps: 10, weight: 20 }])])
    const result = computeVolumeOverTime([s], 'ex1', 'weight')
    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({ date: '2026-05-01', volume: 200 })
  })

  it('sorts ascending by date', () => {
    const s1 = makeSession('s1', '2026-05-05', [makeEntry('ex1', [{ reps: 10, weight: 10 }])])
    const s2 = makeSession('s2', '2026-05-01', [makeEntry('ex1', [{ reps: 10, weight: 10 }])])
    const result = computeVolumeOverTime([s1, s2], 'ex1', 'weight')
    expect(result[0].date).toBe('2026-05-01')
    expect(result[1].date).toBe('2026-05-05')
  })

  it('skips sessions that do not include the exercise', () => {
    const s1 = makeSession('s1', '2026-05-01', [makeEntry('ex1', [{ reps: 5 }])])
    const s2 = makeSession('s2', '2026-05-02', [makeEntry('ex2', [{ reps: 5 }])])
    expect(computeVolumeOverTime([s1, s2], 'ex1', 'bodyweight')).toHaveLength(1)
  })

  it('does not double-count exercises across tracking types', () => {
    // band: total reps only, not reps × weight
    const s = makeSession('s1', '2026-05-01', [makeEntry('ex1', [{ reps: 10, bandColor: 'red', weight: 999 }])])
    const result = computeVolumeOverTime([s], 'ex1', 'band')
    expect(result[0].volume).toBe(10)
  })
})

// ─── computeBandVolumeByColor ─────────────────────────────────────────────────

describe('computeBandVolumeByColor', () => {
  it('returns empty for no matching sessions', () => {
    expect(computeBandVolumeByColor([], 'ex1')).toEqual([])
  })

  it('groups reps by band color', () => {
    const sets = [{ reps: 10, bandColor: 'red' }, { reps: 5, bandColor: 'green' }, { reps: 8, bandColor: 'red' }]
    const s = makeSession('s1', '2026-05-01', [makeEntry('ex1', sets)])
    const result = computeBandVolumeByColor([s], 'ex1')
    expect(result[0].red).toBe(18)
    expect(result[0].green).toBe(5)
    expect(result[0].yellow).toBe(0)
  })
})

// ─── computeRpeAndPain ────────────────────────────────────────────────────────

describe('computeRpeAndPain', () => {
  it('returns empty for sessions without postSession', () => {
    expect(computeRpeAndPain([makeSession('s1', '2026-05-01')])).toEqual([])
  })

  it('extracts rpe and pain from postSession', () => {
    const s = makeSession('s1', '2026-05-01', [], { rpe: 7, painLevel: 3, mood: 'good' })
    const result = computeRpeAndPain([s])
    expect(result[0]).toEqual({ date: '2026-05-01', rpe: 7, pain: 3 })
  })
})

// ─── computeSessionsPerWeek ───────────────────────────────────────────────────

describe('computeSessionsPerWeek', () => {
  it('returns empty for no sessions', () => {
    expect(computeSessionsPerWeek([])).toEqual([])
  })

  it('groups multiple sessions in the same week', () => {
    const sessions = [
      makeSession('s1', '2026-05-11'), // Mon
      makeSession('s2', '2026-05-13'), // Wed (same week)
      makeSession('s3', '2026-05-04'), // previous week
    ]
    const result = computeSessionsPerWeek(sessions)
    expect(result).toHaveLength(2)
    const thisWeekEntry = result.find((r) => r.weekStart === '2026-05-11')
    expect(thisWeekEntry.count).toBe(2)
  })
})

// ─── computePainVsVolume ──────────────────────────────────────────────────────

describe('computePainVsVolume', () => {
  it('returns empty for no matching sessions', () => {
    expect(computePainVsVolume([], 'ex1', 'weight')).toEqual([])
  })

  it('combines entry painLevel with computed volume', () => {
    const sets = [{ reps: 10, weight: 20 }]
    const s = makeSession('s1', '2026-05-01', [makeEntry('ex1', sets, 4)])
    const result = computePainVsVolume([s], 'ex1', 'weight')
    expect(result[0]).toEqual({ date: '2026-05-01', volume: 200, pain: 4 })
  })
})
