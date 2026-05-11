import { useState } from 'react'
import { useAppState } from '../../state/AppContext.jsx'
import ArchiveConfirmModal from './ArchiveConfirmModal.jsx'

const TRACKING_LABELS = {
  weight: 'Weight',
  band: 'Band',
  bodyweight: 'Bodyweight',
  time: 'Time',
}

export default function ExerciseList({ onAdd, onEdit, darkModeToggle }) {
  const { state, dispatch } = useAppState()
  const [showArchived, setShowArchived] = useState(false)
  const [pendingArchive, setPendingArchive] = useState(null)

  const exercises = state.data.exercises
  const visible = exercises.filter((ex) => ex.archived === showArchived)

  function exerciseUsedInSessions(id) {
    return state.data.sessions.some((s) => s.entries?.some((e) => e.exerciseId === id))
  }

  function handleArchiveClick(exercise) {
    setPendingArchive(exercise)
  }

  function confirmArchive() {
    dispatch({ type: 'EXERCISE_ARCHIVE', payload: { id: pendingArchive.id } })
    setPendingArchive(null)
  }

  function handleUnarchive(id) {
    dispatch({ type: 'EXERCISE_UNARCHIVE', payload: { id } })
  }

  const archivedCount = exercises.filter((ex) => ex.archived).length

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white px-4 py-4 shadow-sm dark:bg-gray-800 dark:shadow-gray-900">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Exercises</h1>
          <div className="flex items-center gap-2">
            {darkModeToggle}
            <button
              onClick={onAdd}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700"
              aria-label="Add exercise"
            >
              + Add
            </button>
          </div>
        </div>

        {/* Archived toggle */}
        {archivedCount > 0 && (
          <div className="mt-3 flex gap-2" role="tablist" aria-label="Exercise filter">
            <button
              role="tab"
              aria-selected={!showArchived}
              onClick={() => setShowArchived(false)}
              className={`min-h-[44px] rounded-lg px-4 py-1 text-sm font-medium transition-colors ${
                !showArchived
                  ? 'bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300'
                  : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
              }`}
            >
              Active
            </button>
            <button
              role="tab"
              aria-selected={showArchived}
              onClick={() => setShowArchived(true)}
              className={`min-h-[44px] rounded-lg px-4 py-1 text-sm font-medium transition-colors ${
                showArchived
                  ? 'bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300'
                  : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
              }`}
            >
              Archived ({archivedCount})
            </button>
          </div>
        )}
      </header>

      {/* List */}
      <main className="flex-1 px-4 py-4">
        {visible.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center text-gray-500 dark:text-gray-400">
            {showArchived ? (
              <p>No archived exercises.</p>
            ) : (
              <>
                <p className="text-lg font-medium">No exercises yet</p>
                <p className="mt-1 text-sm">Add your first exercise to get started.</p>
                <button
                  onClick={onAdd}
                  className="mt-6 min-h-[44px] rounded-xl bg-sky-700 px-6 py-3 text-sm font-semibold text-white hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700"
                >
                  Add exercise
                </button>
              </>
            )}
          </div>
        ) : (
          <ul
            className="space-y-2"
            aria-label={showArchived ? 'Archived exercises' : 'Active exercises'}
          >
            {visible.map((exercise) => (
              <li
                key={exercise.id}
                className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm dark:bg-gray-800 dark:shadow-gray-900"
              >
                <button
                  onClick={() => onEdit(exercise)}
                  className="min-h-[44px] flex-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
                >
                  <p className="font-medium text-gray-900 dark:text-gray-100">{exercise.name}</p>
                  <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                    {TRACKING_LABELS[exercise.trackingType]}
                    {exercise.targetArea && ` · ${exercise.targetArea}`}
                  </p>
                </button>

                <div className="ml-4 flex gap-2">
                  {showArchived ? (
                    <button
                      onClick={() => handleUnarchive(exercise.id)}
                      aria-label={`Unarchive ${exercise.name}`}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-gray-300 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gray-400"
                    >
                      Restore
                    </button>
                  ) : (
                    <button
                      onClick={() => handleArchiveClick(exercise)}
                      aria-label={`Archive ${exercise.name}`}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-gray-300 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gray-400"
                    >
                      Archive
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      {pendingArchive && (
        <ArchiveConfirmModal
          exercise={pendingArchive}
          usedInSessions={exerciseUsedInSessions(pendingArchive.id)}
          onConfirm={confirmArchive}
          onCancel={() => setPendingArchive(null)}
        />
      )}
    </div>
  )
}
