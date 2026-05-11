import { useState, useMemo } from 'react'
import { useAppState } from '../../state/AppContext.jsx'
import { todayISO, formatDate } from '../../utils/dates.js'
import { computeSessionSummary } from '../../utils/volume.js'
import SetInput from './SetInput.jsx'
import ExercisePicker from './ExercisePicker.jsx'
import ReflectionPanel from './ReflectionPanel.jsx'
import SessionSummaryModal from './SessionSummaryModal.jsx'

function emptySet(trackingType) {
  const base = { reps: '', weight: '', durationSeconds: '', bandColor: null }
  return { ...base, _key: crypto.randomUUID(), trackingType }
}

function formatSetRef(set, trackingType) {
  if (trackingType === 'weight') return `${set.reps} reps × ${set.weight ?? 0} lbs`
  if (trackingType === 'bodyweight') return `${set.reps} reps`
  if (trackingType === 'time') return `${set.durationSeconds ?? 0} sec`
  if (trackingType === 'band') return `${set.reps} reps · ${set.bandColor ?? '—'}`
  return ''
}

export default function SessionForm({ onSave, onDiscard }) {
  const { state, dispatch } = useAppState()
  const draft = state.draft
  const exercises = state.data.exercises
  const sessions = state.data.sessions

  const [showPicker, setShowPicker] = useState(false)
  const [expandedNotes, setExpandedNotes] = useState({})
  const [savedSummary, setSavedSummary] = useState(null)

  // Build a map of exerciseId → { date, sets } from the most recent session
  // containing each exercise, excluding the session currently being edited.
  const editingSessionId = draft?.editingSessionId
  const lastEntryMap = useMemo(() => {
    const sorted = [...sessions]
      .filter((s) => !editingSessionId || s.id !== editingSessionId)
      .sort((a, b) => b.date.localeCompare(a.date))
    const map = {}
    for (const session of sorted) {
      for (const entry of session.entries ?? []) {
        if (!map[entry.exerciseId]) {
          map[entry.exerciseId] = { date: session.date, sets: entry.sets }
        }
      }
    }
    return map
  }, [sessions, editingSessionId])

  if (!draft) return null

  function setDate(date) {
    dispatch({ type: 'SESSION_DRAFT_SET_DATE', payload: { date } })
  }

  function handleSelectExercise(exercise) {
    dispatch({ type: 'SESSION_DRAFT_ADD_ENTRY', payload: { exerciseId: exercise.id } })
    setShowPicker(false)
  }

  function handleRemoveEntry(entryId) {
    dispatch({ type: 'SESSION_DRAFT_REMOVE_ENTRY', payload: { entryId } })
  }

  function handleAddSet(entryId, trackingType) {
    // Copy last set's values if one exists, otherwise start blank.
    const entry = draft.entries.find((e) => e.id === entryId)
    const last = entry?.sets.at(-1)
    const set = last ? { ...last, _key: crypto.randomUUID() } : emptySet(trackingType)
    dispatch({ type: 'SESSION_DRAFT_ADD_SET', payload: { entryId, set } })
  }

  function handleUpdateSet(entryId, setIndex, set) {
    dispatch({ type: 'SESSION_DRAFT_UPDATE_SET', payload: { entryId, setIndex, set } })
  }

  function handleToggleComplete(entryId, setIndex, set) {
    dispatch({
      type: 'SESSION_DRAFT_UPDATE_SET',
      payload: { entryId, setIndex, set: { ...set, completed: !set.completed } },
    })
  }

  function handleRemoveSet(entryId, setIndex) {
    dispatch({ type: 'SESSION_DRAFT_REMOVE_SET', payload: { entryId, setIndex } })
  }

  function handleEntryNotes(entryId, notes) {
    dispatch({ type: 'SESSION_DRAFT_SET_ENTRY_NOTES', payload: { entryId, notes } })
  }

  function handleEntryPain(entryId, painLevel, painNote) {
    dispatch({ type: 'SESSION_DRAFT_SET_ENTRY_PAIN', payload: { entryId, painLevel, painNote } })
  }

  function handleReflection(reflection) {
    dispatch({ type: 'SESSION_DRAFT_SET_REFLECTION', payload: reflection })
  }

  function handleSave() {
    const summary = {
      date: draft.date,
      exerciseCount: draft.entries.length,
      setCount: draft.entries.reduce((s, e) => s + e.sets.length, 0),
      volumeText: computeSessionSummary(draft, exercises),
    }
    dispatch({ type: 'SESSION_SAVE' })
    setSavedSummary(summary)
  }

  function handleDiscard() {
    dispatch({ type: 'SESSION_DISCARD_DRAFT' })
    onDiscard()
  }

  return (
    <>
      <div className="flex min-h-screen flex-col bg-gray-50 pb-24 dark:bg-gray-900">
        {/* Entry list */}
        <main className="flex-1 space-y-4 px-4 py-4">
          {/* Date */}
          <div>
            <label htmlFor="session-date" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Date
            </label>
            <input
              id="session-date"
              type="date"
              value={draft.date}
              max={todayISO()}
              onChange={(e) => setDate(e.target.value)}
              className="min-h-[44px] rounded-xl border border-gray-300 bg-white px-4 py-2 text-base text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          {/* Exercises */}
          {draft.entries.map((entry) => {
            const exercise = exercises.find((ex) => ex.id === entry.exerciseId)
            if (!exercise) return null
            return (
              <section
                key={entry.id}
                aria-labelledby={`entry-${entry.id}`}
                className="rounded-xl bg-white p-4 shadow-sm dark:bg-gray-800"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 id={`entry-${entry.id}`} className="font-semibold text-gray-900 dark:text-gray-100">
                      {exercise.name}
                    </h3>
                    {exercise.targetArea && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">{exercise.targetArea}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleRemoveEntry(entry.id)}
                    aria-label={`Remove ${exercise.name}`}
                    className="min-h-[44px] min-w-[44px] rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gray-500"
                  >
                    ✕
                  </button>
                </div>

                {/* Last session reference */}
                {lastEntryMap[entry.exerciseId] && (
                  <div className="mt-2 rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-900">
                    <p className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-500">
                      Last time ({formatDate(lastEntryMap[entry.exerciseId].date)})
                    </p>
                    <ol className="space-y-0.5">
                      {lastEntryMap[entry.exerciseId].sets.map((set, i) => (
                        <li key={i} className="text-xs text-gray-500 dark:text-gray-500">
                          {i + 1}. {formatSetRef(set, exercise.trackingType)}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Sets */}
                <div className="mt-3 space-y-3">
                  {entry.sets.map((set, idx) => (
                    <div
                      key={set._key ?? idx}
                      className={`flex items-start gap-2 rounded-lg px-1 py-0.5 transition-colors ${
                        set.completed ? 'bg-green-50 dark:bg-green-950' : ''
                      }`}
                    >
                      <span className={`mt-3 min-w-[1.25rem] text-xs font-medium ${
                        set.completed ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-500'
                      }`}>
                        {idx + 1}
                      </span>
                      <div className="flex-1">
                        <SetInput
                          trackingType={exercise.trackingType}
                          set={set}
                          onChange={(updated) => handleUpdateSet(entry.id, idx, updated)}
                        />
                      </div>
                      <button
                        onClick={() => handleRemoveSet(entry.id, idx)}
                        aria-label={`Remove set ${idx + 1}`}
                        className="mt-2 min-h-[44px] min-w-[44px] rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gray-500"
                      >
                        −
                      </button>
                      <button
                        onClick={() => handleToggleComplete(entry.id, idx, set)}
                        aria-label={set.completed ? `Unmark set ${idx + 1} complete` : `Mark set ${idx + 1} complete`}
                        aria-pressed={!!set.completed}
                        className={`mt-2 min-h-[44px] min-w-[44px] rounded-lg p-2 text-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500 ${
                          set.completed
                            ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400'
                            : 'text-gray-300 hover:bg-gray-100 hover:text-gray-500 dark:text-gray-600 dark:hover:bg-gray-700'
                        }`}
                      >
                        ✓
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => handleAddSet(entry.id, exercise.trackingType)}
                  className="mt-3 min-h-[44px] w-full rounded-xl border border-dashed border-gray-300 py-2 text-sm font-medium text-gray-500 hover:border-sky-400 hover:text-sky-600 dark:border-gray-600 dark:text-gray-400 dark:hover:border-sky-500 dark:hover:text-sky-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
                >
                  + Add set
                </button>

                {/* Per-entry pain */}
                <div className="mt-4 rounded-lg bg-amber-50 px-3 py-2 dark:bg-amber-950/40">
                  <div className="flex items-center gap-3">
                    <label
                      htmlFor={`pain-${entry.id}`}
                      className="whitespace-nowrap text-sm font-medium text-amber-800 dark:text-amber-300"
                    >
                      Pain:{' '}
                      <span className={entry.painLevel > 0 ? 'font-bold' : 'font-normal text-gray-500 dark:text-gray-400'}>
                        {entry.painLevel ?? 0}/10
                      </span>
                    </label>
                    <input
                      id={`pain-${entry.id}`}
                      type="range"
                      min={0}
                      max={10}
                      value={entry.painLevel ?? 0}
                      onChange={(e) => handleEntryPain(entry.id, Number(e.target.value), entry.painNote ?? '')}
                      className="h-2 flex-1 cursor-pointer accent-amber-500"
                    />
                  </div>
                  {entry.painLevel > 0 && (
                    <input
                      type="text"
                      value={entry.painNote ?? ''}
                      onChange={(e) => handleEntryPain(entry.id, entry.painLevel, e.target.value)}
                      placeholder="Where? (e.g. right knee)"
                      aria-label="Pain location for this exercise"
                      className="mt-2 min-h-[44px] w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm dark:border-amber-800 dark:bg-gray-700 dark:text-gray-100 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  )}
                </div>

                {/* Per-entry notes (collapsible) */}
                <div className="mt-2">
                  <button
                    onClick={() => setExpandedNotes((n) => ({ ...n, [entry.id]: !n[entry.id] }))}
                    className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
                    aria-expanded={!!expandedNotes[entry.id]}
                  >
                    {expandedNotes[entry.id] ? '▲ Hide notes' : '▼ Add notes'}
                  </button>
                  {expandedNotes[entry.id] && (
                    <textarea
                      value={entry.entryNotes}
                      onChange={(e) => handleEntryNotes(entry.id, e.target.value)}
                      rows={2}
                      placeholder="Notes for this exercise…"
                      className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  )}
                </div>
              </section>
            )
          })}

          {/* Add exercise button */}
          <button
            onClick={() => setShowPicker(true)}
            className="min-h-[56px] w-full rounded-xl border-2 border-dashed border-sky-400 py-4 text-sm font-semibold text-sky-700 hover:border-sky-500 hover:bg-sky-50 dark:border-sky-700 dark:text-sky-400 dark:hover:bg-sky-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
          >
            + Add exercise
          </button>

          {/* Post-session reflection */}
          {draft.entries.length > 0 && (
            <div className="rounded-xl bg-white p-4 shadow-sm dark:bg-gray-800">
              <ReflectionPanel reflection={draft.postSession} onChange={handleReflection} />
            </div>
          )}
        </main>

        {/* Sticky bottom action bar */}
        <div className="fixed bottom-0 left-0 right-0 flex items-center gap-3 border-t border-gray-200 bg-white px-4 py-4 dark:border-gray-700 dark:bg-gray-800">
          <button
            onClick={handleDiscard}
            className="min-h-[44px] px-4 text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gray-400"
          >
            Discard
          </button>
          <button
            onClick={handleSave}
            disabled={draft.entries.length === 0}
            className="min-h-[44px] flex-1 rounded-xl bg-sky-700 text-sm font-semibold text-white hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700"
          >
            Save session
          </button>
        </div>
      </div>

      {showPicker && (
        <ExercisePicker
          exercises={exercises}
          onSelect={handleSelectExercise}
          onCancel={() => setShowPicker(false)}
        />
      )}

      {savedSummary && (
        <SessionSummaryModal
          summary={savedSummary}
          onDone={() => {
            setSavedSummary(null)
            onSave()
          }}
        />
      )}
    </>
  )
}
