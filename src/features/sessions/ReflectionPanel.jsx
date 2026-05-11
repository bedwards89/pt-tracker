import { MOODS } from '../../state/reducer.js'

const MOOD_LABELS = { great: '😄 Great', good: '🙂 Good', okay: '😐 Okay', rough: '😕 Rough', bad: '😞 Bad' }

export default function ReflectionPanel({ reflection, onChange }) {
  const r = reflection ?? { rpe: null, painLevel: 0, painLocation: '', mood: '', notes: '' }

  function update(field, value) {
    onChange({ ...r, [field]: value })
  }

  return (
    <section aria-labelledby="reflection-heading" className="space-y-5">
      <h3 id="reflection-heading" className="text-base font-semibold text-gray-900 dark:text-gray-100">
        How did it go?
      </h3>

      {/* RPE */}
      <div>
        <label htmlFor="rpe" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Effort (RPE)
          {r.rpe != null
            ? <> — <span className="font-bold text-sky-700 dark:text-sky-400">{r.rpe}/10</span></>
            : <span className="ml-1 text-gray-400 dark:text-gray-500">(not set)</span>
          }
        </label>
        <input
          id="rpe"
          type="range"
          min={1}
          max={10}
          value={r.rpe ?? 5}
          onChange={(e) => update('rpe', Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-sky-600"
        />
        <div className="mt-1 flex justify-between text-xs text-gray-500 dark:text-gray-500">
          <span>Easy</span><span>Max effort</span>
        </div>
      </div>

      {/* Pain level */}
      <div>
        <label htmlFor="pain" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Pain level — <span className="font-bold text-amber-700 dark:text-amber-400">{r.painLevel}/10</span>
        </label>
        <input
          id="pain"
          type="range"
          min={0}
          max={10}
          value={r.painLevel}
          onChange={(e) => update('painLevel', Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-amber-500"
        />
        <div className="mt-1 flex justify-between text-xs text-gray-500 dark:text-gray-500">
          <span>None</span><span>Worst</span>
        </div>
      </div>

      {/* Pain location */}
      {r.painLevel > 0 && (
        <div>
          <label htmlFor="pain-loc" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Pain location <span className="text-gray-500 dark:text-gray-500">(optional)</span>
          </label>
          <input
            id="pain-loc"
            type="text"
            value={r.painLocation}
            onChange={(e) => update('painLocation', e.target.value)}
            placeholder="e.g. right knee"
            className="min-h-[44px] w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-base dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
      )}

      {/* Mood */}
      <div>
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Mood</legend>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((mood) => (
              <label
                key={mood}
                className={`flex min-h-[44px] cursor-pointer items-center rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                  r.mood === mood
                    ? 'border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
              >
                <input
                  type="radio"
                  name="mood"
                  value={mood}
                  checked={r.mood === mood}
                  onChange={() => update('mood', mood)}
                  className="sr-only"
                />
                {MOOD_LABELS[mood]}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Notes */}
      <div>
        <label htmlFor="ref-notes" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Notes <span className="text-gray-500 dark:text-gray-500">(optional)</span>
        </label>
        <textarea
          id="ref-notes"
          value={r.notes}
          onChange={(e) => update('notes', e.target.value)}
          rows={3}
          placeholder="How did the session feel overall?"
          className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-base dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
      </div>
    </section>
  )
}
