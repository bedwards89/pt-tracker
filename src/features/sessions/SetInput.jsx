import { BAND_COLORS } from '../../state/reducer.js'

const BAND_SWATCHES = {
  yellow: '#fde047',
  red: '#ef4444',
  green: '#22c55e',
  blue: '#3b82f6',
  black: '#1f2937',
  silver: '#9ca3af',
}

function NumberInput({ id, label, value, onChange, unit, min = 0 }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-gray-600 dark:text-gray-400">
        {label}
      </label>
      <div className="flex items-center gap-1">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
          className="min-h-[44px] w-20 rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
        {unit && <span className="text-sm text-gray-500 dark:text-gray-400">{unit}</span>}
      </div>
    </div>
  )
}

export default function SetInput({ trackingType, set, onChange }) {
  function update(field, value) {
    onChange({ ...set, [field]: value })
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      {trackingType === 'weight' && (
        <>
          <NumberInput
            id={`reps-${set._key}`}
            label="Reps"
            value={set.reps}
            onChange={(v) => update('reps', v)}
          />
          <NumberInput
            id={`weight-${set._key}`}
            label="Weight"
            value={set.weight}
            onChange={(v) => update('weight', v)}
            unit="lbs"
          />
        </>
      )}

      {trackingType === 'bodyweight' && (
        <NumberInput
          id={`reps-${set._key}`}
          label="Reps"
          value={set.reps}
          onChange={(v) => update('reps', v)}
        />
      )}

      {trackingType === 'time' && (
        <NumberInput
          id={`duration-${set._key}`}
          label="Duration"
          value={set.durationSeconds}
          onChange={(v) => update('durationSeconds', v)}
          unit="sec"
        />
      )}

      {trackingType === 'band' && (
        <>
          <NumberInput
            id={`reps-${set._key}`}
            label="Reps"
            value={set.reps}
            onChange={(v) => update('reps', v)}
          />
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Band color</span>
            <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Band color">
              {BAND_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => update('bandColor', color)}
                  aria-label={color}
                  aria-pressed={set.bandColor === color}
                  className={`flex min-h-[44px] w-14 shrink-0 flex-col items-center justify-center rounded-lg border-2 px-1 py-1 text-xs font-medium capitalize transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500 ${
                    set.bandColor === color
                      ? 'border-sky-500 bg-sky-50 dark:bg-sky-950'
                      : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                  }`}
                >
                  <span
                    className="mb-1 block h-5 w-5 rounded-full border border-black/10"
                    style={{ backgroundColor: BAND_SWATCHES[color] }}
                    aria-hidden="true"
                  />
                  {color}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
