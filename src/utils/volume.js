// Pure functions for computing session volume summaries shown in history rows.

export function computeSetVolume(set, trackingType) {
  switch (trackingType) {
    case 'weight':
      return (set.reps || 0) * (set.weight || 0)
    case 'bodyweight':
      return set.reps || 0
    case 'time':
      return set.durationSeconds || 0
    case 'band':
      return set.reps || 0
    default:
      return 0
  }
}

// Returns a short summary string for a session row, e.g. "420 lbs · 3 exercises"
export function computeSessionSummary(session, exercises) {
  if (!session.entries?.length) return ''

  const exerciseCount = session.entries.length
  let weightVolume = 0
  let hasWeight = false

  for (const entry of session.entries) {
    const exercise = exercises.find((ex) => ex.id === entry.exerciseId)
    if (!exercise) continue
    if (exercise.trackingType === 'weight') {
      hasWeight = true
      for (const set of entry.sets) {
        weightVolume += (set.reps || 0) * (set.weight || 0)
      }
    }
  }

  const parts = []
  if (hasWeight && weightVolume > 0) parts.push(`${weightVolume.toLocaleString()} lbs`)
  parts.push(`${exerciseCount} exercise${exerciseCount !== 1 ? 's' : ''}`)
  return parts.join(' · ')
}
