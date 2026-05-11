import { useState } from 'react'
import { TRACKING_TYPES } from '../../state/reducer.js'

const TRACKING_LABELS = {
  weight: 'Weight (lbs)',
  band: 'Resistance band',
  bodyweight: 'Bodyweight',
  time: 'Time / duration',
}

export default function ExerciseForm({ exercise, onSave, onCancel }) {
  const [name, setName] = useState(exercise?.name ?? '')
  const [trackingType, setTrackingType] = useState(exercise?.trackingType ?? '')
  const [targetArea, setTargetArea] = useState(exercise?.targetArea ?? '')
  const [notes, setNotes] = useState(exercise?.notes ?? '')
  const [errors, setErrors] = useState({})

  const isEdit = !!exercise

  function validate() {
    const e = {}
    if (!name.trim()) e.name = 'Name is required.'
    if (!trackingType) e.trackingType = 'Tracking type is required.'
    return e
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }
    onSave({ name, trackingType, targetArea, notes })
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-label={isEdit ? 'Edit exercise' : 'Add exercise'}>
      <div aria-live="assertive" className="sr-only">
        {Object.values(errors).join(' ')}
      </div>

      {/* Name */}
      <div className="mb-4">
        <label htmlFor="ex-name" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Exercise name <span aria-hidden="true">*</span>
        </label>
        <input
          id="ex-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-required="true"
          aria-describedby={errors.name ? 'ex-name-err' : undefined}
          aria-invalid={!!errors.name}
          className={`min-h-[44px] w-full rounded-xl border px-4 py-2 text-base bg-white dark:bg-gray-800 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500 ${
            errors.name
              ? 'border-red-500 dark:border-red-400'
              : 'border-gray-300 dark:border-gray-600'
          }`}
          placeholder="e.g. Clamshells"
        />
        {errors.name && (
          <p id="ex-name-err" role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">
            {errors.name}
          </p>
        )}
      </div>

      {/* Tracking type */}
      <div className="mb-4">
        <fieldset>
          <legend className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
            Tracking type <span aria-hidden="true">*</span>
          </legend>
          {errors.trackingType && (
            <p id="ex-type-err" role="alert" className="mb-2 text-sm text-red-600 dark:text-red-400">
              {errors.trackingType}
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            {TRACKING_TYPES.map((type) => (
              <label
                key={type}
                className={`flex min-h-[44px] cursor-pointer items-center rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                  trackingType === type
                    ? 'border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
              >
                <input
                  type="radio"
                  name="trackingType"
                  value={type}
                  checked={trackingType === type}
                  onChange={() => setTrackingType(type)}
                  aria-describedby={errors.trackingType ? 'ex-type-err' : undefined}
                  className="sr-only"
                />
                {TRACKING_LABELS[type]}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Target area */}
      <div className="mb-4">
        <label htmlFor="ex-area" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Target area <span className="text-gray-600 dark:text-gray-400">(optional)</span>
        </label>
        <input
          id="ex-area"
          type="text"
          value={targetArea}
          onChange={(e) => setTargetArea(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-base text-gray-900 placeholder:text-gray-400 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
          placeholder="e.g. right hip extensors"
        />
      </div>

      {/* Notes */}
      <div className="mb-6">
        <label htmlFor="ex-notes" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          PT notes <span className="text-gray-600 dark:text-gray-400">(optional)</span>
        </label>
        <textarea
          id="ex-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-base text-gray-900 placeholder:text-gray-400 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
          placeholder="Form cues, PT instructions…"
        />
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3">
        <button
          type="submit"
          className="min-h-[44px] w-full rounded-xl bg-sky-700 px-4 py-3 text-sm font-semibold text-white hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700"
        >
          {isEdit ? 'Save changes' : 'Add exercise'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gray-400"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
