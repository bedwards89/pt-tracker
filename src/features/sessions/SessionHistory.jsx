import { useState, useMemo } from 'react'
import { useAppState } from '../../state/AppContext.jsx'
import { formatDate, daysAgoISO } from '../../utils/dates.js'
import { computeSessionSummary } from '../../utils/volume.js'
import { computeWeeklyStreak } from '../../utils/charts.js'

const MOOD_EMOJI = { great: '😄', good: '🙂', okay: '😐', rough: '😕', bad: '😞' }

const DATE_FILTERS = [
  { label: 'Last 30 days', days: 30 },
  { label: 'Last 90 days', days: 90 },
  { label: 'All time', days: null },
]

export default function SessionHistory({ onSelect, darkModeToggle }) {
  const { state } = useAppState()
  const { sessions, exercises } = state.data

  const [dateFilter, setDateFilter] = useState(DATE_FILTERS[0])
  const [exerciseFilter, setExerciseFilter] = useState('')

  const cutoff = dateFilter.days ? daysAgoISO(dateFilter.days) : null
  const streak = computeWeeklyStreak(sessions)

  const filtered = useMemo(() => {
    return [...sessions]
      .filter((s) => (cutoff ? s.date >= cutoff : true))
      .filter((s) =>
        exerciseFilter
          ? s.entries?.some((e) => e.exerciseId === exerciseFilter)
          : true
      )
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [sessions, cutoff, exerciseFilter])

  const activeExercises = useMemo(
    () => exercises.filter((ex) => !ex.archived),
    [exercises]
  )

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-900">
      <header className="sticky top-0 z-10 bg-white px-4 py-4 shadow-sm dark:bg-gray-800">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">History</h1>
            {streak >= 2 && (
              <p className="text-xs font-medium text-orange-700 dark:text-orange-400">
                🔥 {streak}-week streak
              </p>
            )}
          </div>
          {darkModeToggle}
        </div>

        {/* Filters */}
        <div className="mt-3 space-y-2">
          {/* Date range */}
          <div className="flex gap-2" role="group" aria-label="Date filter">
            {DATE_FILTERS.map((f) => (
              <button
                key={f.label}
                onClick={() => setDateFilter(f)}
                aria-pressed={dateFilter === f}
                className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  dateFilter === f
                    ? 'bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300'
                    : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Exercise filter */}
          {activeExercises.length > 0 && (
            <select
              value={exerciseFilter}
              onChange={(e) => setExerciseFilter(e.target.value)}
              aria-label="Filter by exercise"
              className="min-h-[36px] w-full rounded-lg border border-gray-300 bg-white px-3 py-1 text-sm text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="">All exercises</option>
              {activeExercises.map((ex) => (
                <option key={ex.id} value={ex.id}>{ex.name}</option>
              ))}
            </select>
          )}
        </div>
      </header>

      <main className="flex-1 px-4 py-4 pb-20">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center text-gray-500 dark:text-gray-400">
            <p className="text-lg font-medium">No sessions yet</p>
            <p className="mt-1 text-sm">
              {sessions.length > 0 ? 'Try widening your filters.' : 'Log your first session to see it here.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-2" aria-label="Session history">
            {filtered.map((session) => {
              const summary = computeSessionSummary(session, exercises)
              const reflection = session.postSession
              return (
                <li key={session.id}>
                  <button
                    onClick={() => onSelect(session)}
                    className="flex w-full items-start justify-between rounded-xl bg-white p-4 text-left shadow-sm hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-gray-900 dark:text-gray-100">
                        {formatDate(session.date)}
                      </p>
                      {summary && (
                        <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{summary}</p>
                      )}
                      {reflection && (
                        <div className="mt-1 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-500">
                          {reflection.mood && (
                            <span aria-label={`Mood: ${reflection.mood}`}>
                              {MOOD_EMOJI[reflection.mood]}
                            </span>
                          )}
                          {reflection.rpe != null && (
                            <span>RPE {reflection.rpe}/10</span>
                          )}
                          {reflection.painLevel > 0 && (
                            <span className="text-amber-700 dark:text-amber-400">
                              Pain {reflection.painLevel}/10
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <span className="ml-3 text-gray-500 dark:text-gray-500" aria-hidden="true">›</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </main>
    </div>
  )
}
