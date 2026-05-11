import { generateId } from '../utils/ids.js'
import { todayISO } from '../utils/dates.js'

export const TRACKING_TYPES = ['weight', 'band', 'bodyweight', 'time']

export const BAND_COLORS = ['yellow', 'red', 'green', 'blue', 'black', 'silver']

export const MOODS = ['great', 'good', 'okay', 'rough', 'bad']

export function reducer(state, action) {
  switch (action.type) {
    // ─── Exercise actions ────────────────────────────────────────────────────

    case 'EXERCISE_ADD': {
      const { name, trackingType, targetArea = '', notes = '' } = action.payload
      if (!name?.trim()) return state
      if (!TRACKING_TYPES.includes(trackingType)) return state
      const exercise = {
        id: generateId(),
        name: name.trim(),
        trackingType,
        targetArea: targetArea.trim(),
        notes: notes.trim(),
        archived: false,
        createdAt: new Date().toISOString(),
      }
      return {
        ...state,
        data: { ...state.data, exercises: [...state.data.exercises, exercise] },
      }
    }

    case 'EXERCISE_UPDATE': {
      const { id, name, trackingType, targetArea, notes } = action.payload
      if (!name?.trim()) return state
      if (!TRACKING_TYPES.includes(trackingType)) return state
      return {
        ...state,
        data: {
          ...state.data,
          exercises: state.data.exercises.map((ex) =>
            ex.id === id
              ? {
                  ...ex,
                  name: name.trim(),
                  trackingType,
                  targetArea: (targetArea ?? ex.targetArea ?? '').trim(),
                  notes: (notes ?? ex.notes ?? '').trim(),
                }
              : ex
          ),
        },
      }
    }

    case 'EXERCISE_ARCHIVE': {
      const { id } = action.payload
      return {
        ...state,
        data: {
          ...state.data,
          exercises: state.data.exercises.map((ex) =>
            ex.id === id ? { ...ex, archived: true } : ex
          ),
        },
      }
    }

    case 'EXERCISE_UNARCHIVE': {
      const { id } = action.payload
      return {
        ...state,
        data: {
          ...state.data,
          exercises: state.data.exercises.map((ex) =>
            ex.id === id ? { ...ex, archived: false } : ex
          ),
        },
      }
    }

    // ─── Session draft actions ───────────────────────────────────────────────

    case 'SESSION_DRAFT_START': {
      return {
        ...state,
        draft: {
          id: generateId(),
          date: action.payload?.date ?? todayISO(),
          entries: [],
          postSession: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      }
    }

    case 'SESSION_DRAFT_SET_DATE': {
      if (!state.draft) return state
      return { ...state, draft: { ...state.draft, date: action.payload.date, updatedAt: new Date().toISOString() } }
    }

    case 'SESSION_DRAFT_ADD_ENTRY': {
      if (!state.draft) return state
      const { exerciseId } = action.payload
      if (!exerciseId) return state
      const entry = { id: generateId(), exerciseId, sets: [], entryNotes: '', painLevel: 0, painNote: '' }
      return {
        ...state,
        draft: { ...state.draft, entries: [...state.draft.entries, entry], updatedAt: new Date().toISOString() },
      }
    }

    case 'SESSION_DRAFT_REMOVE_ENTRY': {
      if (!state.draft) return state
      const { entryId } = action.payload
      return {
        ...state,
        draft: {
          ...state.draft,
          entries: state.draft.entries.filter((e) => e.id !== entryId),
          updatedAt: new Date().toISOString(),
        },
      }
    }

    case 'SESSION_DRAFT_SET_ENTRY_NOTES': {
      if (!state.draft) return state
      const { entryId, notes } = action.payload
      return {
        ...state,
        draft: {
          ...state.draft,
          entries: state.draft.entries.map((e) =>
            e.id === entryId ? { ...e, entryNotes: notes } : e
          ),
          updatedAt: new Date().toISOString(),
        },
      }
    }

    case 'SESSION_DRAFT_ADD_SET': {
      if (!state.draft) return state
      const { entryId, set } = action.payload
      return {
        ...state,
        draft: {
          ...state.draft,
          entries: state.draft.entries.map((e) =>
            e.id === entryId ? { ...e, sets: [...e.sets, { ...set }] } : e
          ),
          updatedAt: new Date().toISOString(),
        },
      }
    }

    case 'SESSION_DRAFT_UPDATE_SET': {
      if (!state.draft) return state
      const { entryId, setIndex, set } = action.payload
      return {
        ...state,
        draft: {
          ...state.draft,
          entries: state.draft.entries.map((e) =>
            e.id === entryId
              ? { ...e, sets: e.sets.map((s, i) => (i === setIndex ? { ...s, ...set } : s)) }
              : e
          ),
          updatedAt: new Date().toISOString(),
        },
      }
    }

    case 'SESSION_DRAFT_REMOVE_SET': {
      if (!state.draft) return state
      const { entryId, setIndex } = action.payload
      return {
        ...state,
        draft: {
          ...state.draft,
          entries: state.draft.entries.map((e) =>
            e.id === entryId ? { ...e, sets: e.sets.filter((_, i) => i !== setIndex) } : e
          ),
          updatedAt: new Date().toISOString(),
        },
      }
    }

    case 'SESSION_DRAFT_SET_ENTRY_PAIN': {
      if (!state.draft) return state
      const { entryId, painLevel, painNote } = action.payload
      return {
        ...state,
        draft: {
          ...state.draft,
          entries: state.draft.entries.map((e) =>
            e.id === entryId ? { ...e, painLevel, painNote } : e
          ),
          updatedAt: new Date().toISOString(),
        },
      }
    }

    case 'SESSION_DRAFT_SET_REFLECTION': {
      if (!state.draft) return state
      return {
        ...state,
        draft: { ...state.draft, postSession: action.payload, updatedAt: new Date().toISOString() },
      }
    }

    case 'SESSION_SAVE': {
      if (!state.draft) return state
      const now = new Date().toISOString()
      const { editingSessionId, ...draftFields } = state.draft
      const session = { ...draftFields, updatedAt: now }
      if (editingSessionId) {
        return {
          ...state,
          draft: null,
          data: {
            ...state.data,
            sessions: state.data.sessions.map((s) => (s.id === editingSessionId ? session : s)),
          },
        }
      }
      return {
        ...state,
        draft: null,
        data: { ...state.data, sessions: [...state.data.sessions, session] },
      }
    }

    case 'SESSION_DISCARD_DRAFT': {
      return { ...state, draft: null }
    }

    case 'SESSION_EDIT_START': {
      const { session } = action.payload
      return {
        ...state,
        draft: { ...session, editingSessionId: session.id },
      }
    }

    case 'SESSION_DRAFT_REPEAT': {
      const { session } = action.payload
      return {
        ...state,
        draft: {
          id: generateId(),
          date: todayISO(),
          entries: (session.entries ?? []).map((e) => ({
            id: generateId(),
            exerciseId: e.exerciseId,
            sets: [],
            entryNotes: '',
            painLevel: 0,
            painNote: '',
          })),
          postSession: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      }
    }

    case 'SESSION_DELETE': {
      const { id } = action.payload
      return {
        ...state,
        data: {
          ...state.data,
          sessions: state.data.sessions.filter((s) => s.id !== id),
        },
      }
    }

    // ─── Backup / import actions ─────────────────────────────────────────────

    case 'DATA_REPLACE': {
      return { ...state, data: { ...action.payload, lastExportAt: state.data.lastExportAt } }
    }

    case 'DATA_MERGE': {
      return { ...state, data: action.payload.data }
    }

    case 'DATA_MARK_EXPORTED': {
      return { ...state, data: { ...state.data, lastExportAt: new Date().toISOString() } }
    }

    default:
      return state
  }
}
