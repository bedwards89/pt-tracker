const STORAGE_KEY = 'pt-tracker-v1'
const DRAFT_KEY = 'pt-tracker-draft'

const EMPTY_DATA = {
  schemaVersion: 2,
  exercises: [],
  sessions: [],
  lastExportAt: null,
}

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...EMPTY_DATA }
    const parsed = JSON.parse(raw)
    return migrate(parsed)
  } catch {
    return { ...EMPTY_DATA }
  }
}

export function saveData(data) {
  // Throws on quota exceeded or private browsing — caller decides how to handle.
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function clearData() {
  localStorage.removeItem(STORAGE_KEY)
}

export function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveDraft(draft) {
  if (draft === null) {
    localStorage.removeItem(DRAFT_KEY)
  } else {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
  }
}

export function clearDraft() {
  localStorage.removeItem(DRAFT_KEY)
}

// Run schema migrations sequentially. Add cases here as schemaVersion increases.
function migrate(data) {
  let d = data
  const v = d.schemaVersion ?? 1
  if (v < 2) d = migrateV1toV2(d)
  return d
}

// v2: adds painLevel (0) and painNote ('') to every SessionEntry.
function migrateV1toV2(data) {
  return {
    ...data,
    schemaVersion: 2,
    sessions: (data.sessions ?? []).map((session) => ({
      ...session,
      entries: (session.entries ?? []).map((entry) => ({
        painLevel: 0,
        painNote: '',
        ...entry,
      })),
    })),
  }
}
