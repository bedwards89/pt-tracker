// Tests for the app reducer: every exercise action including edge cases.
import { describe, it, expect } from 'vitest'
import { reducer, TRACKING_TYPES } from '../../src/state/reducer.js'

const baseData = { schemaVersion: 1, exercises: [], sessions: [], lastExportAt: null }
const baseState = { data: baseData, draft: null }

function addExercise(state, overrides = {}) {
  return reducer(state, {
    type: 'EXERCISE_ADD',
    payload: { name: 'Clamshells', trackingType: 'bodyweight', ...overrides },
  })
}

describe('EXERCISE_ADD', () => {
  it('adds a new exercise', () => {
    const next = addExercise(baseState)
    expect(next.data.exercises).toHaveLength(1)
    expect(next.data.exercises[0].name).toBe('Clamshells')
    expect(next.data.exercises[0].archived).toBe(false)
    expect(next.data.exercises[0].id).toBeTruthy()
    expect(next.data.exercises[0].createdAt).toBeTruthy()
  })

  it('trims whitespace from name', () => {
    const next = addExercise(baseState, { name: '  Hip Hinge  ' })
    expect(next.data.exercises[0].name).toBe('Hip Hinge')
  })

  it('ignores empty name', () => {
    const next = addExercise(baseState, { name: '' })
    expect(next.data.exercises).toHaveLength(0)
  })

  it('ignores whitespace-only name', () => {
    const next = addExercise(baseState, { name: '   ' })
    expect(next.data.exercises).toHaveLength(0)
  })

  it('ignores invalid trackingType', () => {
    const next = addExercise(baseState, { trackingType: 'flying' })
    expect(next.data.exercises).toHaveLength(0)
  })

  it('accepts all valid tracking types', () => {
    TRACKING_TYPES.forEach((type) => {
      const next = addExercise(baseState, { trackingType: type })
      expect(next.data.exercises).toHaveLength(1)
    })
  })

  it('allows multiple exercises with the same name', () => {
    let state = addExercise(baseState)
    state = addExercise(state)
    expect(state.data.exercises).toHaveLength(2)
  })

  it('stores optional fields', () => {
    const next = addExercise(baseState, { targetArea: 'right hip', notes: 'keep knee behind toe' })
    expect(next.data.exercises[0].targetArea).toBe('right hip')
    expect(next.data.exercises[0].notes).toBe('keep knee behind toe')
  })
})

describe('EXERCISE_UPDATE', () => {
  it('updates name and trackingType', () => {
    const state = addExercise(baseState)
    const id = state.data.exercises[0].id
    const next = reducer(state, {
      type: 'EXERCISE_UPDATE',
      payload: { id, name: 'Side-lying Clamshells', trackingType: 'weight' },
    })
    expect(next.data.exercises[0].name).toBe('Side-lying Clamshells')
    expect(next.data.exercises[0].trackingType).toBe('weight')
  })

  it('ignores update with empty name', () => {
    const state = addExercise(baseState)
    const id = state.data.exercises[0].id
    const next = reducer(state, {
      type: 'EXERCISE_UPDATE',
      payload: { id, name: '', trackingType: 'bodyweight' },
    })
    expect(next.data.exercises[0].name).toBe('Clamshells')
  })

  it('ignores update with invalid trackingType', () => {
    const state = addExercise(baseState)
    const id = state.data.exercises[0].id
    const next = reducer(state, {
      type: 'EXERCISE_UPDATE',
      payload: { id, name: 'Valid Name', trackingType: 'bad' },
    })
    expect(next.data.exercises[0].name).toBe('Clamshells')
  })

  it('is a no-op for unknown id', () => {
    const state = addExercise(baseState)
    const next = reducer(state, {
      type: 'EXERCISE_UPDATE',
      payload: { id: 'not-real', name: 'X', trackingType: 'bodyweight' },
    })
    expect(next.data.exercises[0].name).toBe('Clamshells')
  })
})

describe('EXERCISE_ARCHIVE', () => {
  it('sets archived to true', () => {
    const state = addExercise(baseState)
    const id = state.data.exercises[0].id
    const next = reducer(state, { type: 'EXERCISE_ARCHIVE', payload: { id } })
    expect(next.data.exercises[0].archived).toBe(true)
  })

  it('is a no-op for unknown id', () => {
    const state = addExercise(baseState)
    const next = reducer(state, { type: 'EXERCISE_ARCHIVE', payload: { id: 'nope' } })
    expect(next.data.exercises[0].archived).toBe(false)
  })
})

describe('EXERCISE_UNARCHIVE', () => {
  it('sets archived back to false', () => {
    let state = addExercise(baseState)
    const id = state.data.exercises[0].id
    state = reducer(state, { type: 'EXERCISE_ARCHIVE', payload: { id } })
    const next = reducer(state, { type: 'EXERCISE_UNARCHIVE', payload: { id } })
    expect(next.data.exercises[0].archived).toBe(false)
  })
})

describe('unknown action', () => {
  it('returns state unchanged', () => {
    const next = reducer(baseState, { type: 'DOES_NOT_EXIST' })
    expect(next).toBe(baseState)
  })
})

// ─── Session draft tests ─────────────────────────────────────────────────────

describe('SESSION_DRAFT_START', () => {
  it('creates a draft with today\'s date and empty entries', () => {
    const next = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    expect(next.draft).not.toBeNull()
    expect(next.draft.entries).toEqual([])
    expect(next.draft.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(next.draft.id).toBeTruthy()
  })

  it('accepts a custom date', () => {
    const next = reducer(baseState, { type: 'SESSION_DRAFT_START', payload: { date: '2026-01-15' } })
    expect(next.draft.date).toBe('2026-01-15')
  })
})

describe('SESSION_DRAFT_SET_DATE', () => {
  it('updates the draft date', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_DRAFT_SET_DATE', payload: { date: '2026-03-01' } })
    expect(state.draft.date).toBe('2026-03-01')
  })

  it('is a no-op when no draft exists', () => {
    const next = reducer(baseState, { type: 'SESSION_DRAFT_SET_DATE', payload: { date: '2026-03-01' } })
    expect(next.draft).toBeNull()
  })
})

describe('SESSION_DRAFT_ADD_ENTRY', () => {
  it('appends an entry for the given exercise', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_DRAFT_ADD_ENTRY', payload: { exerciseId: 'ex-1' } })
    expect(state.draft.entries).toHaveLength(1)
    expect(state.draft.entries[0].exerciseId).toBe('ex-1')
    expect(state.draft.entries[0].sets).toEqual([])
    expect(state.draft.entries[0].painLevel).toBe(0)
    expect(state.draft.entries[0].painNote).toBe('')
  })

  it('ignores missing exerciseId', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_DRAFT_ADD_ENTRY', payload: {} })
    expect(state.draft.entries).toHaveLength(0)
  })

  it('is a no-op when no draft exists', () => {
    const next = reducer(baseState, { type: 'SESSION_DRAFT_ADD_ENTRY', payload: { exerciseId: 'x' } })
    expect(next.draft).toBeNull()
  })
})

describe('SESSION_DRAFT_SET_ENTRY_PAIN', () => {
  it('updates painLevel and painNote on the correct entry', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_DRAFT_ADD_ENTRY', payload: { exerciseId: 'ex-1' } })
    const entryId = state.draft.entries[0].id
    state = reducer(state, {
      type: 'SESSION_DRAFT_SET_ENTRY_PAIN',
      payload: { entryId, painLevel: 4, painNote: 'right knee' },
    })
    expect(state.draft.entries[0].painLevel).toBe(4)
    expect(state.draft.entries[0].painNote).toBe('right knee')
  })

  it('does not affect other entries', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_DRAFT_ADD_ENTRY', payload: { exerciseId: 'ex-1' } })
    state = reducer(state, { type: 'SESSION_DRAFT_ADD_ENTRY', payload: { exerciseId: 'ex-2' } })
    const firstId = state.draft.entries[0].id
    state = reducer(state, {
      type: 'SESSION_DRAFT_SET_ENTRY_PAIN',
      payload: { entryId: firstId, painLevel: 6, painNote: 'hip' },
    })
    expect(state.draft.entries[1].painLevel).toBe(0)
  })

  it('is a no-op when no draft exists', () => {
    const next = reducer(baseState, {
      type: 'SESSION_DRAFT_SET_ENTRY_PAIN',
      payload: { entryId: 'x', painLevel: 3, painNote: '' },
    })
    expect(next.draft).toBeNull()
  })
})

describe('SESSION_DRAFT_REMOVE_ENTRY', () => {
  it('removes the entry by id', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_DRAFT_ADD_ENTRY', payload: { exerciseId: 'ex-1' } })
    const entryId = state.draft.entries[0].id
    state = reducer(state, { type: 'SESSION_DRAFT_REMOVE_ENTRY', payload: { entryId } })
    expect(state.draft.entries).toHaveLength(0)
  })
})

describe('SESSION_DRAFT_ADD_SET', () => {
  it('appends a set to the correct entry', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_DRAFT_ADD_ENTRY', payload: { exerciseId: 'ex-1' } })
    const entryId = state.draft.entries[0].id
    state = reducer(state, { type: 'SESSION_DRAFT_ADD_SET', payload: { entryId, set: { reps: 12, weight: 20 } } })
    expect(state.draft.entries[0].sets).toHaveLength(1)
    expect(state.draft.entries[0].sets[0].reps).toBe(12)
    expect(state.draft.entries[0].sets[0].weight).toBe(20)
  })
})

describe('SESSION_DRAFT_UPDATE_SET', () => {
  it('updates the set at the given index', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_DRAFT_ADD_ENTRY', payload: { exerciseId: 'ex-1' } })
    const entryId = state.draft.entries[0].id
    state = reducer(state, { type: 'SESSION_DRAFT_ADD_SET', payload: { entryId, set: { reps: 10 } } })
    state = reducer(state, { type: 'SESSION_DRAFT_UPDATE_SET', payload: { entryId, setIndex: 0, set: { reps: 15 } } })
    expect(state.draft.entries[0].sets[0].reps).toBe(15)
  })
})

describe('SESSION_DRAFT_REMOVE_SET', () => {
  it('removes the set at the given index', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_DRAFT_ADD_ENTRY', payload: { exerciseId: 'ex-1' } })
    const entryId = state.draft.entries[0].id
    state = reducer(state, { type: 'SESSION_DRAFT_ADD_SET', payload: { entryId, set: { reps: 10 } } })
    state = reducer(state, { type: 'SESSION_DRAFT_ADD_SET', payload: { entryId, set: { reps: 12 } } })
    state = reducer(state, { type: 'SESSION_DRAFT_REMOVE_SET', payload: { entryId, setIndex: 0 } })
    expect(state.draft.entries[0].sets).toHaveLength(1)
    expect(state.draft.entries[0].sets[0].reps).toBe(12)
  })
})

describe('SESSION_DRAFT_SET_REFLECTION', () => {
  it('sets the postSession field', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    const reflection = { rpe: 7, painLevel: 2, mood: 'good', notes: '' }
    state = reducer(state, { type: 'SESSION_DRAFT_SET_REFLECTION', payload: reflection })
    expect(state.draft.postSession).toEqual(reflection)
  })
})

describe('SESSION_SAVE', () => {
  it('moves draft to sessions and clears draft', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_SAVE' })
    expect(state.draft).toBeNull()
    expect(state.data.sessions).toHaveLength(1)
  })

  it('is a no-op when no draft exists', () => {
    const next = reducer(baseState, { type: 'SESSION_SAVE' })
    expect(next.data.sessions).toHaveLength(0)
  })
})

describe('SESSION_DISCARD_DRAFT', () => {
  it('clears the draft without saving', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_DISCARD_DRAFT' })
    expect(state.draft).toBeNull()
    expect(state.data.sessions).toHaveLength(0)
  })
})

describe('SESSION_EDIT_START', () => {
  it('loads an existing session into draft with editingSessionId set', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_SAVE' })
    const saved = state.data.sessions[0]
    state = reducer(state, { type: 'SESSION_EDIT_START', payload: { session: saved } })
    expect(state.draft).not.toBeNull()
    expect(state.draft.editingSessionId).toBe(saved.id)
    expect(state.draft.id).toBe(saved.id)
  })
})

describe('SESSION_SAVE — edit path', () => {
  it('updates the existing session instead of appending', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_SAVE' })
    expect(state.data.sessions).toHaveLength(1)
    const saved = state.data.sessions[0]

    state = reducer(state, { type: 'SESSION_EDIT_START', payload: { session: saved } })
    state = reducer(state, {
      type: 'SESSION_DRAFT_SET_DATE',
      payload: { date: '2025-06-01' },
    })
    state = reducer(state, { type: 'SESSION_SAVE' })

    expect(state.data.sessions).toHaveLength(1)
    expect(state.data.sessions[0].date).toBe('2025-06-01')
    expect(state.draft).toBeNull()
  })

  it('does not leak editingSessionId into saved session', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_SAVE' })
    const saved = state.data.sessions[0]
    state = reducer(state, { type: 'SESSION_EDIT_START', payload: { session: saved } })
    state = reducer(state, { type: 'SESSION_SAVE' })
    expect(state.data.sessions[0].editingSessionId).toBeUndefined()
  })
})

describe('SESSION_DELETE', () => {
  it('removes the session by id', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_SAVE' })
    const id = state.data.sessions[0].id
    state = reducer(state, { type: 'SESSION_DELETE', payload: { id } })
    expect(state.data.sessions).toHaveLength(0)
  })

  it('is a no-op for unknown id', () => {
    let state = reducer(baseState, { type: 'SESSION_DRAFT_START' })
    state = reducer(state, { type: 'SESSION_SAVE' })
    state = reducer(state, { type: 'SESSION_DELETE', payload: { id: 'not-real' } })
    expect(state.data.sessions).toHaveLength(1)
  })
})

describe('SESSION_DRAFT_REPEAT', () => {
  const sourceSession = {
    id: 'src-1',
    date: '2026-04-01',
    entries: [
      { id: 'e1', exerciseId: 'ex-a', sets: [{ reps: 10, weight: 20 }], entryNotes: 'keep back flat', painLevel: 3, painNote: 'shoulder' },
      { id: 'e2', exerciseId: 'ex-b', sets: [], entryNotes: '', painLevel: 0, painNote: '' },
    ],
    postSession: { rpe: 7, painLevel: 2, mood: 'good', notes: '' },
    createdAt: '2026-04-01T00:00:00.000Z',
    updatedAt: '2026-04-01T00:00:00.000Z',
  }

  it('creates a new draft with same exercise ids and blank sets', () => {
    const state = reducer(baseState, { type: 'SESSION_DRAFT_REPEAT', payload: { session: sourceSession } })
    expect(state.draft).not.toBeNull()
    expect(state.draft.entries).toHaveLength(2)
    expect(state.draft.entries[0].exerciseId).toBe('ex-a')
    expect(state.draft.entries[1].exerciseId).toBe('ex-b')
    expect(state.draft.entries[0].sets).toEqual([])
    expect(state.draft.entries[1].sets).toEqual([])
  })

  it('resets per-entry pain and notes to defaults', () => {
    const state = reducer(baseState, { type: 'SESSION_DRAFT_REPEAT', payload: { session: sourceSession } })
    expect(state.draft.entries[0].painLevel).toBe(0)
    expect(state.draft.entries[0].painNote).toBe('')
    expect(state.draft.entries[0].entryNotes).toBe('')
  })

  it('does not copy the source session id or editingSessionId', () => {
    const state = reducer(baseState, { type: 'SESSION_DRAFT_REPEAT', payload: { session: sourceSession } })
    expect(state.draft.id).not.toBe('src-1')
    expect(state.draft.editingSessionId).toBeUndefined()
  })

  it('clears postSession reflection', () => {
    const state = reducer(baseState, { type: 'SESSION_DRAFT_REPEAT', payload: { session: sourceSession } })
    expect(state.draft.postSession).toBeNull()
  })

  it('sets draft date to today', () => {
    const state = reducer(baseState, { type: 'SESSION_DRAFT_REPEAT', payload: { session: sourceSession } })
    expect(state.draft.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(state.draft.date).not.toBe('2026-04-01')
  })
})

// ─── Backup actions ───────────────────────────────────────────────────────────

describe('DATA_REPLACE', () => {
  const incoming = {
    schemaVersion: 2,
    exercises: [{ id: 'ex-new', name: 'Lunge', trackingType: 'bodyweight', archived: false, createdAt: 'x' }],
    sessions: [{ id: 's-new', date: '2026-05-10', entries: [] }],
    lastExportAt: null,
  }

  it('replaces exercises and sessions entirely', () => {
    const stateWithData = { ...baseState, data: { ...baseData, exercises: [{ id: 'old', name: 'Old', trackingType: 'weight', archived: false, createdAt: 'x' }], sessions: [] } }
    const next = reducer(stateWithData, { type: 'DATA_REPLACE', payload: incoming })
    expect(next.data.exercises).toHaveLength(1)
    expect(next.data.exercises[0].id).toBe('ex-new')
    expect(next.data.sessions).toHaveLength(1)
  })

  it('preserves existing lastExportAt', () => {
    const stateWithExport = { ...baseState, data: { ...baseData, lastExportAt: '2026-05-01T00:00:00.000Z' } }
    const next = reducer(stateWithExport, { type: 'DATA_REPLACE', payload: incoming })
    expect(next.data.lastExportAt).toBe('2026-05-01T00:00:00.000Z')
  })
})

describe('DATA_MERGE', () => {
  it('updates state data with provided merged data', () => {
    const merged = {
      schemaVersion: 2,
      exercises: [{ id: 'e1', name: 'A', trackingType: 'weight', archived: false, createdAt: 'x' }, { id: 'e2', name: 'B', trackingType: 'band', archived: false, createdAt: 'x' }],
      sessions: [],
      lastExportAt: null,
    }
    const next = reducer(baseState, { type: 'DATA_MERGE', payload: { data: merged } })
    expect(next.data.exercises).toHaveLength(2)
  })
})

describe('DATA_MARK_EXPORTED', () => {
  it('sets lastExportAt to a recent ISO timestamp', () => {
    const before = Date.now()
    const next = reducer(baseState, { type: 'DATA_MARK_EXPORTED' })
    const after = Date.now()
    const ts = new Date(next.data.lastExportAt).getTime()
    expect(ts).toBeGreaterThanOrEqual(before)
    expect(ts).toBeLessThanOrEqual(after)
  })

  it('does not mutate other state fields', () => {
    const next = reducer(baseState, { type: 'DATA_MARK_EXPORTED' })
    expect(next.data.exercises).toEqual(baseData.exercises)
    expect(next.data.sessions).toEqual(baseData.sessions)
    expect(next.draft).toBeNull()
  })
})
