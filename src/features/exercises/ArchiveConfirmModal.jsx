export default function ArchiveConfirmModal({ exercise, usedInSessions, onConfirm, onCancel }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center"
    >
      <div className="w-full max-w-sm rounded-t-2xl bg-white p-6 shadow-xl dark:bg-gray-800 sm:rounded-2xl">
        <h2 id="archive-title" className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Archive &ldquo;{exercise.name}&rdquo;?
        </h2>

        {usedInSessions ? (
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            This exercise appears in your session history. Archiving hides it from new sessions but{' '}
            <strong>keeps all your history intact</strong>.
          </p>
        ) : (
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            This exercise will be hidden from new sessions. You can unarchive it at any time.
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3">
          <button
            onClick={onConfirm}
            className="min-h-[44px] w-full rounded-xl bg-amber-700 px-4 py-3 text-sm font-semibold text-white hover:bg-amber-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-700"
          >
            Archive exercise
          </button>
          <button
            onClick={onCancel}
            className="min-h-[44px] w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gray-400"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
