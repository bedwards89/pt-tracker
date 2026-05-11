// Tests for volume utility: set volume and session summary with all tracking types.
import { describe, it, expect } from 'vitest'
import { computeSetVolume, computeSessionSummary } from '../../src/utils/volume.js'

describe('computeSetVolume', () => {
  it('weight: reps × weight', () => {
    expect(computeSetVolume({ reps: 10, weight: 20 }, 'weight')).toBe(200)
  })
  it('weight: handles missing fields as 0', () => {
    expect(computeSetVolume({ reps: 10 }, 'weight')).toBe(0)
    expect(computeSetVolume({}, 'weight')).toBe(0)
  })
  it('bodyweight: reps only', () => {
    expect(computeSetVolume({ reps: 15 }, 'bodyweight')).toBe(15)
  })
  it('time: durationSeconds', () => {
    expect(computeSetVolume({ durationSeconds: 45 }, 'time')).toBe(45)
  })
  it('band: reps only', () => {
    expect(computeSetVolume({ reps: 12, bandColor: 'red' }, 'band')).toBe(12)
  })
  it('unknown type: returns 0', () => {
    expect(computeSetVolume({ reps: 10 }, 'unknown')).toBe(0)
  })
})

const exercises = [
  { id: 'e1', trackingType: 'weight' },
  { id: 'e2', trackingType: 'bodyweight' },
  { id: 'e3', trackingType: 'band' },
]

describe('computeSessionSummary', () => {
  it('empty entries returns empty string', () => {
    expect(computeSessionSummary({ entries: [] }, exercises)).toBe('')
  })

  it('missing entries returns empty string', () => {
    expect(computeSessionSummary({}, exercises)).toBe('')
  })

  it('weight exercise includes lbs total', () => {
    const session = {
      entries: [
        { exerciseId: 'e1', sets: [{ reps: 10, weight: 20 }, { reps: 10, weight: 25 }] },
      ],
    }
    expect(computeSessionSummary(session, exercises)).toBe('450 lbs · 1 exercise')
  })

  it('no weight exercises omits lbs', () => {
    const session = {
      entries: [
        { exerciseId: 'e2', sets: [{ reps: 15 }] },
        { exerciseId: 'e3', sets: [{ reps: 12, bandColor: 'red' }] },
      ],
    }
    expect(computeSessionSummary(session, exercises)).toBe('2 exercises')
  })

  it('unknown exercise id is skipped gracefully', () => {
    const session = { entries: [{ exerciseId: 'unknown', sets: [{ reps: 10, weight: 50 }] }] }
    expect(computeSessionSummary(session, exercises)).toBe('1 exercise')
  })

  it('mixed tracking types: only sums weight volume', () => {
    const session = {
      entries: [
        { exerciseId: 'e1', sets: [{ reps: 5, weight: 100 }] },
        { exerciseId: 'e2', sets: [{ reps: 20 }] },
      ],
    }
    expect(computeSessionSummary(session, exercises)).toBe('500 lbs · 2 exercises')
  })

  it('weight exercise with zero weight omits lbs', () => {
    const session = {
      entries: [{ exerciseId: 'e1', sets: [{ reps: 10, weight: 0 }] }],
    }
    expect(computeSessionSummary(session, exercises)).toBe('1 exercise')
  })
})
