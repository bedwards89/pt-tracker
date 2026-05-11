import { formatDate } from '../../utils/dates.js'

export default function DraftBanner({ draft, onResume, onDiscard }) {
  if (!draft) return null
  return (
    <div
      role="alert"
      className="mx-4 mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950"
    >
      <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
        Unfinished session from {formatDate(draft.date)}
      </p>
      <div className="mt-3 flex gap-3">
        <button
          onClick={onResume}
          className="min-h-[44px] flex-1 rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-700"
        >
          Resume
        </button>
        <button
          onClick={onDiscard}
          className="min-h-[44px] flex-1 rounded-xl border border-amber-300 px-4 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-300 dark:hover:bg-amber-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          Discard
        </button>
      </div>
    </div>
  )
}
