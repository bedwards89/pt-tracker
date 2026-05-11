import { useState, useRef, useEffect } from 'react'

export default function ExercisePicker({ exercises, onSelect, onCancel }) {
  const [query, setQuery] = useState('')
  const searchRef = useRef(null)
  useEffect(() => { searchRef.current?.focus() }, [])

  const filtered = exercises
    .filter((ex) => !ex.archived)
    .filter((ex) => ex.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="picker-title"
      className="fixed inset-0 z-50 flex flex-col bg-white dark:bg-gray-900"
    >
      {/* Header */}
      <header className="flex items-center gap-3 border-b border-gray-200 px-4 py-4 dark:border-gray-700">
        <button
          onClick={onCancel}
          aria-label="Cancel"
          className="min-h-[44px] min-w-[44px] rounded-xl p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
        >
          ✕
        </button>
        <h2 id="picker-title" className="text-lg font-bold text-gray-900 dark:text-gray-100">
          Add exercise
        </h2>
      </header>

      {/* Search */}
      <div className="px-4 py-3">
        <input
          type="search"
          aria-label="Search exercises"
          placeholder="Search…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          ref={searchRef}
          className="min-h-[44px] w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-base dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
      </div>

      {/* List */}
      <ul className="flex-1 overflow-y-auto px-4 pb-4" aria-label="Active exercises">
        {filtered.length === 0 ? (
          <li className="py-8 text-center text-gray-500 dark:text-gray-400">No exercises found.</li>
        ) : (
          filtered.map((ex) => (
            <li key={ex.id}>
              <button
                onClick={() => onSelect(ex)}
                className="flex min-h-[56px] w-full items-center gap-3 rounded-xl px-2 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">{ex.name}</p>
                  {ex.targetArea && (
                    <p className="text-xs text-gray-500 dark:text-gray-400">{ex.targetArea}</p>
                  )}
                </div>
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}
