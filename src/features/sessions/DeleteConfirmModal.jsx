import { formatDate } from '../../utils/dates.js'

export default function DeleteConfirmModal({ session, onConfirm, onCancel }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center"
    >
      <div className="w-full max-w-sm rounded-t-2xl bg-white p-6 shadow-xl dark:bg-gray-800 sm:rounded-2xl">
        <h2 id="delete-title" className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Delete session?
        </h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          This will permanently remove your session from{' '}
          <strong>{formatDate(session.date)}</strong>. This cannot be undone.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <button
            onClick={onConfirm}
            className="min-h-[44px] w-full rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700"
          >
            Delete session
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
