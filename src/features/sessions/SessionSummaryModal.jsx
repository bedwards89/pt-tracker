import { useEffect, useRef } from 'react'
import { formatDate } from '../../utils/dates.js'

export default function SessionSummaryModal({ summary, onDone }) {
  const doneRef = useRef(null)
  useEffect(() => { doneRef.current?.focus() }, [])
  const { date, exerciseCount, setCount, volumeText } = summary

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="summary-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-xl dark:bg-gray-800">
        <div
          className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl dark:bg-green-900"
          aria-hidden="true"
        >
          ✓
        </div>

        <h2
          id="summary-title"
          className="text-xl font-bold text-gray-900 dark:text-gray-100"
        >
          Session complete!
        </h2>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{formatDate(date)}</p>

        <div className="mt-4 space-y-1 text-sm text-gray-700 dark:text-gray-300">
          <p>{exerciseCount} {exerciseCount === 1 ? 'exercise' : 'exercises'} · {setCount} {setCount === 1 ? 'set' : 'sets'}</p>
          {volumeText && <p className="font-medium text-sky-700 dark:text-sky-400">{volumeText}</p>}
        </div>

        <button
          ref={doneRef}
          onClick={onDone}
          className="mt-6 min-h-[44px] w-full rounded-xl bg-sky-700 px-4 py-3 text-sm font-semibold text-white hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700"
        >
          Done
        </button>
      </div>
    </div>
  )
}
