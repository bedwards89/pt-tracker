// Export / import helpers for the JSON backup flow.
// All functions are pure (no side effects) except triggerDownload.

const CURRENT_SCHEMA_VERSION = 2

const REQUIRED_SHAPE = {
  exercises: (v) => Array.isArray(v),
  sessions: (v) => Array.isArray(v),
}

// ─── Validation ───────────────────────────────────────────────────────────────

export function validateImport(parsed) {
  const errors = []
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { valid: false, errors: ['File is not a valid JSON object.'] }
  }
  for (const [key, check] of Object.entries(REQUIRED_SHAPE)) {
    if (!check(parsed[key])) errors.push(`Missing or invalid "${key}" field.`)
  }
  if (!errors.length && parsed.schemaVersion != null && parsed.schemaVersion > CURRENT_SCHEMA_VERSION) {
    errors.push(`Backup is schema v${parsed.schemaVersion} — this app only understands up to v${CURRENT_SCHEMA_VERSION}. Please upgrade the app first.`)
  }
  if (!errors.length) {
    for (const ex of parsed.exercises) {
      if (!ex?.id || !ex?.name || !ex?.trackingType) {
        errors.push('One or more exercises are missing required fields (id, name, trackingType).')
        break
      }
    }
    for (const s of parsed.sessions) {
      if (!s?.id || !s?.date || !Array.isArray(s?.entries)) {
        errors.push('One or more sessions are missing required fields (id, date, entries).')
        break
      }
    }
  }
  return { valid: errors.length === 0, errors }
}

// ─── Merge ────────────────────────────────────────────────────────────────────
// Incoming records overwrite existing ones with the same id.

export function mergeData(existing, incoming) {
  const mergeById = (existingArr, incomingArr) => {
    const map = new Map(existingArr.map((item) => [item.id, item]))
    for (const item of incomingArr) map.set(item.id, item)
    return [...map.values()]
  }
  return {
    ...existing,
    schemaVersion: Math.max(existing.schemaVersion ?? 2, incoming.schemaVersion ?? 2),
    exercises: mergeById(existing.exercises, incoming.exercises),
    sessions: mergeById(existing.sessions, incoming.sessions),
    lastExportAt: existing.lastExportAt,
  }
}

// ─── Download ─────────────────────────────────────────────────────────────────

export function triggerDownload(data) {
  const date = new Date().toISOString().slice(0, 10)
  const filename = `pt-tracker-backup-${date}.json`
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
