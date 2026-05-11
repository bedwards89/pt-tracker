// Pure aggregation functions for progress charts.
// All functions return sorted arrays ready for Recharts.
import { BAND_COLORS } from '../state/reducer.js'

// ─── Week helpers ─────────────────────────────────────────────────────────────

function mondayOf(dateStr) {
  const d = new Date(dateStr + 'T12:00:00')
  const day = d.getDay()
  d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day))
  return d.toISOString().slice(0, 10)
}

function addWeeks(dateStr, n) {
  const d = new Date(dateStr + 'T12:00:00')
  d.setDate(d.getDate() + n * 7)
  return d.toISOString().slice(0, 10)
}

// ─── Date range ───────────────────────────────────────────────────────────────

export const DATE_RANGES = [
  { label: '4 weeks', weeks: 4 },
  { label: '12 weeks', weeks: 12 },
  { label: '6 months', weeks: 26 },
  { label: 'All time', weeks: null },
]

export function filterByDateRange(sessions, weeks) {
  if (!weeks) return sessions
  const d = new Date()
  d.setDate(d.getDate() - weeks * 7)
  const cutoff = d.toISOString().slice(0, 10)
  return sessions.filter((s) => s.date >= cutoff)
}

// ─── Weekly streak ────────────────────────────────────────────────────────────
// Returns consecutive weeks (Mon–Sun) with ≥1 session going back from the most
// recent session's week. Streak resets if the most recent session is older than
// last week (so a gap of ≥2 weeks = 0).

export function computeWeeklyStreak(sessions) {
  if (!sessions.length) return 0
  const weeks = [...new Set(sessions.map((s) => mondayOf(s.date)))].sort((a, b) =>
    b.localeCompare(a)
  )
  const thisWeek = mondayOf(new Date().toISOString().slice(0, 10))
  const lastWeek = addWeeks(thisWeek, -1)
  if (weeks[0] !== thisWeek && weeks[0] !== lastWeek) return 0
  let streak = 1
  for (let i = 1; i < weeks.length; i++) {
    if (weeks[i] === addWeeks(weeks[i - 1], -1)) streak++
    else break
  }
  return streak
}

// ─── Volume helpers ───────────────────────────────────────────────────────────

export function entryVolume(sets, trackingType) {
  let v = 0
  for (const set of sets ?? []) {
    if (trackingType === 'weight') v += (set.reps || 0) * (set.weight || 0)
    else if (trackingType === 'bodyweight') v += set.reps || 0
    else if (trackingType === 'time') v += set.durationSeconds || 0
    else if (trackingType === 'band') v += set.reps || 0
  }
  return v
}

// ─── Per-exercise volume over time ────────────────────────────────────────────
// Returns [{ date, volume }] sorted ascending.

export function computeVolumeOverTime(sessions, exerciseId, trackingType) {
  return sessions
    .filter((s) => s.entries?.some((e) => e.exerciseId === exerciseId))
    .map((s) => {
      const entry = s.entries.find((e) => e.exerciseId === exerciseId)
      return { date: s.date, volume: entryVolume(entry.sets, trackingType) }
    })
    .sort((a, b) => a.date.localeCompare(b.date))
}

// ─── Band volume by color (stacked bar) ───────────────────────────────────────
// Returns [{ date, tan, yellow, red, … }] sorted ascending.

export function computeBandVolumeByColor(sessions, exerciseId) {
  return sessions
    .filter((s) => s.entries?.some((e) => e.exerciseId === exerciseId))
    .map((s) => {
      const entry = s.entries.find((e) => e.exerciseId === exerciseId)
      const point = { date: s.date }
      for (const c of BAND_COLORS) point[c] = 0
      for (const set of entry.sets ?? []) {
        if (set.bandColor) point[set.bandColor] = (point[set.bandColor] || 0) + (set.reps || 0)
      }
      return point
    })
    .sort((a, b) => a.date.localeCompare(b.date))
}

// ─── Session-level RPE + overall pain over time ───────────────────────────────
// Returns [{ date, rpe, pain }] sorted ascending.

export function computeRpeAndPain(sessions) {
  return sessions
    .filter((s) => s.postSession)
    .map((s) => ({
      date: s.date,
      rpe: s.postSession.rpe ?? null,
      pain: s.postSession.painLevel ?? null,
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

// ─── Sessions per week (overall activity) ────────────────────────────────────
// Returns [{ weekStart, count }] sorted ascending.

export function computeSessionsPerWeek(sessions) {
  const map = {}
  for (const s of sessions) {
    const ws = mondayOf(s.date)
    map[ws] = (map[ws] || 0) + 1
  }
  return Object.entries(map)
    .map(([weekStart, count]) => ({ weekStart, count }))
    .sort((a, b) => a.weekStart.localeCompare(b.weekStart))
}

// ─── Per-exercise pain vs volume (recovery chart) ─────────────────────────────
// Returns [{ date, volume, pain }] sorted ascending.
// pain comes from the per-entry painLevel (P0 field).

export function computePainVsVolume(sessions, exerciseId, trackingType) {
  return sessions
    .filter((s) => s.entries?.some((e) => e.exerciseId === exerciseId))
    .map((s) => {
      const entry = s.entries.find((e) => e.exerciseId === exerciseId)
      return {
        date: s.date,
        volume: entryVolume(entry.sets, trackingType),
        pain: entry.painLevel ?? null,
      }
    })
    .sort((a, b) => a.date.localeCompare(b.date))
}
