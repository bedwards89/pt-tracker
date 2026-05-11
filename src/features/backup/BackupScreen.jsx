import { useRef, useState } from 'react'
import { useAppState } from '../../state/AppContext.jsx'
import { validateImport, mergeData, triggerDownload } from '../../utils/backup.js'

const APP_VERSION = '0.1.0'

function StatRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{value}</span>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <section className="rounded-xl bg-white p-4 shadow-sm dark:bg-gray-800">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">
        {title}
      </h2>
      {children}
    </section>
  )
}

// ─── Import modal ─────────────────────────────────────────────────────────────

function ImportModal({ incoming, onReplace, onMerge, onCancel }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-800">
        <h2 id="import-title" className="text-lg font-bold text-gray-900 dark:text-gray-100">
          Import backup
        </h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Found <strong>{incoming.exercises.length}</strong> exercise
          {incoming.exercises.length !== 1 ? 's' : ''} and{' '}
          <strong>{incoming.sessions.length}</strong> session
          {incoming.sessions.length !== 1 ? 's' : ''}.
        </p>
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
          <strong>Replace</strong> — clears your current data and loads the backup.
          <br />
          <strong>Merge</strong> — combines both. If the same record exists in both, the backup
          version wins.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <button
            onClick={onReplace}
            className="min-h-[44px] w-full rounded-xl bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500"
          >
            Replace all data
          </button>
          <button
            onClick={onMerge}
            className="min-h-[44px] w-full rounded-xl bg-sky-700 px-4 py-2 font-semibold text-white hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
          >
            Merge
          </button>
          <button
            onClick={onCancel}
            className="min-h-[44px] w-full rounded-xl border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function BackupScreen({ darkModeToggle }) {
  const { state, dispatch } = useAppState()
  const { data } = state
  const fileRef = useRef(null)

  const [importError, setImportError] = useState(null)
  const [pendingImport, setPendingImport] = useState(null)
  const [toast, setToast] = useState(null)

  function showToast(msg) {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  function handleExport() {
    triggerDownload(data)
    dispatch({ type: 'DATA_MARK_EXPORTED' })
    showToast('Backup downloaded.')
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    setImportError(null)

    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result)
        const { valid, errors } = validateImport(parsed)
        if (!valid) {
          setImportError(errors.join(' '))
          return
        }
        setPendingImport(parsed)
      } catch {
        setImportError('File is not valid JSON.')
      }
    }
    reader.readAsText(file)
  }

  function handleReplace() {
    dispatch({ type: 'DATA_REPLACE', payload: pendingImport })
    setPendingImport(null)
    showToast('Data replaced from backup.')
  }

  function handleMerge() {
    const merged = mergeData(data, pendingImport)
    dispatch({ type: 'DATA_MERGE', payload: { data: merged } })
    setPendingImport(null)
    showToast('Backup merged into your data.')
  }

  const lastExport = data.lastExportAt
    ? new Date(data.lastExportAt).toLocaleDateString(undefined, {
        month: 'short', day: 'numeric', year: 'numeric',
      })
    : 'Never'

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 pb-20 dark:bg-gray-900">
      <header className="sticky top-0 z-10 bg-white px-4 py-4 shadow-sm dark:bg-gray-800">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
          {darkModeToggle}
        </div>
      </header>

      <main className="flex-1 space-y-4 px-4 py-4">
        {/* Stats */}
        <Section title="Data summary">
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            <StatRow label="Sessions" value={data.sessions.length} />
            <StatRow label="Exercises" value={data.exercises.filter((e) => !e.archived).length} />
            <StatRow label="Last backup" value={lastExport} />
            <StatRow label="App version" value={APP_VERSION} />
            <StatRow label="Schema version" value={`v${data.schemaVersion ?? 2}`} />
          </div>
        </Section>

        {/* Export */}
        <Section title="Export">
          <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">
            Downloads all your sessions and exercises as a JSON file you can keep as a backup or
            transfer to another device.
          </p>
          <button
            onClick={handleExport}
            className="min-h-[44px] w-full rounded-xl bg-sky-700 px-4 py-2 font-semibold text-white hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
          >
            Download backup
          </button>
        </Section>

        {/* Import */}
        <Section title="Import">
          <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">
            Load a previously exported backup file. You can replace all current data or merge it
            with your existing records.
          </p>
          {importError && (
            <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">
              {importError}
            </p>
          )}
          <button
            onClick={() => fileRef.current?.click()}
            className="min-h-[44px] w-full rounded-xl border-2 border-dashed border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:border-sky-400 hover:text-sky-700 dark:border-gray-600 dark:text-gray-400 dark:hover:border-sky-500 dark:hover:text-sky-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
          >
            Choose backup file…
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Choose backup JSON file"
          />
        </Section>
      </main>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 rounded-xl bg-gray-900 px-4 py-2 text-sm font-medium text-white shadow-lg dark:bg-gray-700"
        >
          {toast}
        </div>
      )}

      {/* Import confirmation modal */}
      {pendingImport && (
        <ImportModal
          incoming={pendingImport}
          onReplace={handleReplace}
          onMerge={handleMerge}
          onCancel={() => setPendingImport(null)}
        />
      )}
    </div>
  )
}
