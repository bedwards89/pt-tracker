import { useState } from 'react'
import { useAppState } from '../../state/AppContext.jsx'
import { formatDate } from '../../utils/dates.js'
import DeleteConfirmModal from './DeleteConfirmModal.jsx'

const BAND_SWATCHES = {
  yellow: '#fde047', red: '#ef4444', green: '#22c55e',
  blue: '#3b82f6', black: '#1f2937', silver: '#9ca3af',
}
const MOOD_LABELS = { great: '😄 Great', good: '🙂 Good', okay: '😐 Okay', rough: '😕 Rough', bad: '😞 Bad' }

function SetRow({ set, trackingType }) {
  if (trackingType === 'weight') {
    return <span>{set.reps} reps × {set.weight ?? 0} lbs</span>
  }
  if (trackingType === 'bodyweight') {
    return <span>{set.reps} reps</span>
  }
  if (trackingType === 'time') {
    return <span>{set.durationSeconds ?? 0} sec</span>
  }
  if (trackingType === 'band') {
    return (
      <span className="flex items-center gap-1.5">
        {set.reps} reps ·{' '}
        {set.bandColor && (
          <span
            className="inline-block h-3 w-3 rounded-full border border-black/10"
            style={{ backgroundColor: BAND_SWATCHES[set.bandColor] }}
            aria-hidden="true"
          />
        )}
        <span className="capitalize">{set.bandColor ?? '—'}</span>
      </span>
    )
  }
  return null
}

export default function SessionDetail({ session, onBack, onEdit, onDelete, onRepeat }) {
  const { state } = useAppState()
  const { exercises } = state.data
  const [confirmDelete, setConfirmDelete] = useState(false)
  const reflection = session.postSession

  function handleDelete() {
    onDelete(session.id)
  }

  return (
    <>
      <div className="flex min-h-screen flex-col bg-gray-50 pb-8 dark:bg-gray-900">
        <header className="sticky top-0 z-10 bg-white px-4 py-4 shadow-sm dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={onBack}
                aria-label="Back to history"
                className="min-h-[44px] min-w-[44px] rounded-xl p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
              >
                ← Back
              </button>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {formatDate(session.date)}
              </h1>
            </div>
            <div className="flex gap-1">
              <button
                onClick={onRepeat}
                aria-label="Repeat session"
                className="min-h-[44px] min-w-[44px] rounded-xl px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500"
              >
                Repeat
              </button>
              <button
                onClick={onEdit}
                aria-label="Edit session"
                className="min-h-[44px] min-w-[44px] rounded-xl px-3 py-2 text-sm font-medium text-sky-700 hover:bg-sky-50 dark:text-sky-400 dark:hover:bg-sky-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
              >
                Edit
              </button>
              <button
                onClick={() => setConfirmDelete(true)}
                aria-label="Delete session"
                className="min-h-[44px] min-w-[44px] rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </header>

        <main className="space-y-4 px-4 py-4">
          {/* Exercise entries */}
          {session.entries?.map((entry) => {
            const exercise = exercises.find((ex) => ex.id === entry.exerciseId)
            const name = exercise?.name ?? 'Unknown exercise'
            const type = exercise?.trackingType ?? 'bodyweight'
            return (
              <section
                key={entry.id}
                aria-labelledby={`detail-${entry.id}`}
                className="rounded-xl bg-white p-4 shadow-sm dark:bg-gray-800"
              >
                <h2 id={`detail-${entry.id}`} className="font-semibold text-gray-900 dark:text-gray-100">
                  {name}
                </h2>
                {exercise?.targetArea && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">{exercise.targetArea}</p>
                )}
                <ol className="mt-3 space-y-1">
                  {entry.sets.map((set, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <span className="w-5 text-xs font-medium text-gray-500 dark:text-gray-500">{i + 1}</span>
                      <SetRow set={set} trackingType={type} />
                    </li>
                  ))}
                  {entry.sets.length === 0 && (
                    <li className="text-sm text-gray-500 dark:text-gray-500">No sets recorded</li>
                  )}
                </ol>
                {entry.entryNotes && (
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 italic">
                    {entry.entryNotes}
                  </p>
                )}
                {entry.painLevel > 0 && (
                  <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                    Pain: {entry.painLevel}/10{entry.painNote ? ` — ${entry.painNote}` : ''}
                  </p>
                )}
              </section>
            )
          })}

          {/* Post-session reflection */}
          {reflection && (
            <section aria-labelledby="reflection-detail" className="rounded-xl bg-white p-4 shadow-sm dark:bg-gray-800">
              <h2 id="reflection-detail" className="font-semibold text-gray-900 dark:text-gray-100">
                Reflection
              </h2>
              <dl className="mt-3 space-y-2 text-sm">
                {reflection.mood && (
                  <div className="flex gap-2">
                    <dt className="w-20 text-gray-500 dark:text-gray-400">Mood</dt>
                    <dd className="text-gray-900 dark:text-gray-100">{MOOD_LABELS[reflection.mood]}</dd>
                  </div>
                )}
                <div className="flex gap-2">
                  <dt className="w-20 text-gray-500 dark:text-gray-400">Effort</dt>
                  <dd className="text-gray-900 dark:text-gray-100">{reflection.rpe}/10</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-20 text-gray-500 dark:text-gray-400">Pain</dt>
                  <dd className={reflection.painLevel > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-gray-900 dark:text-gray-100'}>
                    {reflection.painLevel}/10
                    {reflection.painLocation && ` — ${reflection.painLocation}`}
                  </dd>
                </div>
                {reflection.notes && (
                  <div className="flex gap-2">
                    <dt className="w-20 text-gray-500 dark:text-gray-400">Notes</dt>
                    <dd className="text-gray-900 dark:text-gray-100">{reflection.notes}</dd>
                  </div>
                )}
              </dl>
            </section>
          )}
        </main>
      </div>

      {confirmDelete && (
        <DeleteConfirmModal
          session={session}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </>
  )
}
