import { useState } from 'react'
import { AppProvider, useAppState } from './state/AppContext.jsx'
import ExerciseList from './features/exercises/ExerciseList.jsx'
import ExerciseForm from './features/exercises/ExerciseForm.jsx'
import SessionForm from './features/sessions/SessionForm.jsx'
import SessionHistory from './features/sessions/SessionHistory.jsx'
import SessionDetail from './features/sessions/SessionDetail.jsx'
import DraftBanner from './features/sessions/DraftBanner.jsx'
import ChartsScreen from './features/charts/ChartsScreen.jsx'
import BackupScreen from './features/backup/BackupScreen.jsx'
import { getInitialDarkMode, applyDarkMode } from './utils/darkMode.js'
import { daysSinceISO } from './utils/dates.js'

function DarkModeToggle() {
  const [dark, setDark] = useState(getInitialDarkMode)
  function toggle() {
    const next = !dark
    setDark(next)
    applyDarkMode(next)
  }
  return (
    <button
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="min-h-[44px] min-w-[44px] rounded-xl p-2 text-lg text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
    >
      {dark ? '☀️' : '🌙'}
    </button>
  )
}

function TabBar({ tab, onTab }) {
  return (
    <nav
      aria-label="Main navigation"
      className="fixed bottom-0 left-0 right-0 z-20 flex border-t border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800"
    >
      {[
        { id: 'exercises', label: 'Exercises', icon: '💪' },
        { id: 'history', label: 'History', icon: '📅' },
        { id: 'session', label: 'Log', icon: '+' },
        { id: 'charts', label: 'Charts', icon: '📈' },
        { id: 'settings', label: 'Backup', icon: '💾' },
      ].map(({ id, label, icon }) => (
        <button
          key={id}
          onClick={() => onTab(id)}
          aria-current={tab === id ? 'page' : undefined}
          className={`flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium transition-colors ${
            tab === id
              ? 'text-sky-700 dark:text-sky-400'
              : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
          }`}
        >
          <span
            aria-hidden="true"
            className={id === 'session' ? 'flex h-7 w-7 items-center justify-center rounded-full bg-sky-700 text-lg font-bold text-white dark:bg-sky-600' : 'text-xl'}
          >
            {icon}
          </span>
          {label}
        </button>
      ))}
    </nav>
  )
}

function BackupReminderBanner({ lastExportAt, daysSinceBackup, onBackUp }) {
  return (
    <div className="flex items-center justify-between border-b border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-950">
      <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
        {lastExportAt ? `Last backup ${daysSinceBackup} days ago.` : 'No backup yet.'}
      </p>
      <button
        onClick={onBackUp}
        className="min-h-[36px] rounded-lg bg-amber-700 px-3 py-1 text-xs font-semibold text-white hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-500"
      >
        Back up now
      </button>
    </div>
  )
}

function AppShell() {
  const { state, dispatch } = useAppState()
  const [tab, setTab] = useState('exercises')
  const [exerciseNav, setExerciseNav] = useState({ view: 'list', exercise: null })
  const [selectedSession, setSelectedSession] = useState(null)

  const draft = state.draft
  const { lastExportAt, sessions } = state.data
  const daysSinceBackup = lastExportAt ? daysSinceISO(lastExportAt) : null
  const showBackupReminder = sessions.length > 0 && (lastExportAt === null || daysSinceBackup > 14)

  function handleTab(id) {
    if (id !== 'history') setSelectedSession(null)
    setTab(id)
  }

  function handleSessionSaved() { setTab('history') }
  function handleSessionDiscarded() { setTab('exercises') }
  function handleResumeDraft() { setTab('session') }
  function handleDiscardDraft() { dispatch({ type: 'SESSION_DISCARD_DRAFT' }) }

  function handleEditSession(session) {
    dispatch({ type: 'SESSION_EDIT_START', payload: { session } })
    setSelectedSession(null)
    setTab('session')
  }

  function handleRepeatSession(session) {
    dispatch({ type: 'SESSION_DRAFT_REPEAT', payload: { session } })
    setSelectedSession(null)
    setTab('session')
  }

  function handleDeleteSession(id) {
    dispatch({ type: 'SESSION_DELETE', payload: { id } })
    setSelectedSession(null)
  }

  // ── Exercise form sub-view ────────────────────────────────────────────────
  if (tab === 'exercises' && exerciseNav.view === 'form') {
    return (
      <>
        <div className="min-h-screen bg-gray-50 pb-20 dark:bg-gray-900">
          <header className="sticky top-0 z-10 bg-white px-4 py-4 shadow-sm dark:bg-gray-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setExerciseNav({ view: 'list', exercise: null })}
                  className="min-h-[44px] min-w-[44px] rounded-xl p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500"
                  aria-label="Back to exercise list"
                >
                  ← Back
                </button>
                <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  {exerciseNav.exercise ? 'Edit exercise' : 'Add exercise'}
                </h1>
              </div>
              <DarkModeToggle />
            </div>
          </header>
          <main className="px-4 py-6">
            <ExerciseForm
              exercise={exerciseNav.exercise}
              onSave={(fields) => {
                if (exerciseNav.exercise) {
                  dispatch({ type: 'EXERCISE_UPDATE', payload: { id: exerciseNav.exercise.id, ...fields } })
                } else {
                  dispatch({ type: 'EXERCISE_ADD', payload: fields })
                }
                setExerciseNav({ view: 'list', exercise: null })
              }}
              onCancel={() => setExerciseNav({ view: 'list', exercise: null })}
            />
          </main>
        </div>
        <TabBar tab={tab} onTab={handleTab} />
      </>
    )
  }

  // ── Session detail sub-view ───────────────────────────────────────────────
  if (tab === 'history' && selectedSession) {
    return (
      <>
        <SessionDetail
          session={selectedSession}
          onBack={() => setSelectedSession(null)}
          onEdit={() => handleEditSession(selectedSession)}
          onDelete={handleDeleteSession}
          onRepeat={() => handleRepeatSession(selectedSession)}
        />
        <TabBar tab={tab} onTab={handleTab} />
      </>
    )
  }

  // ── Session: landing (no draft) ───────────────────────────────────────────
  if (tab === 'session' && !draft) {
    return (
      <>
        <div className="flex min-h-screen flex-col bg-gray-50 pb-20 dark:bg-gray-900">
          <header className="sticky top-0 z-10 bg-white px-4 py-4 shadow-sm dark:bg-gray-800">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Log Session</h1>
              <DarkModeToggle />
            </div>
          </header>
          <main className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <p className="text-4xl">💪</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">Ready to log?</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Start a new session and track your exercises, sets, and how you felt.</p>
            <button
              onClick={() => dispatch({ type: 'SESSION_DRAFT_START' })}
              className="mt-2 min-h-[52px] w-full max-w-xs rounded-2xl bg-sky-700 text-base font-semibold text-white hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700"
            >
              Start session
            </button>
          </main>
        </div>
        <TabBar tab={tab} onTab={handleTab} />
      </>
    )
  }

  // ── Session form (draft exists) ───────────────────────────────────────────
  if (tab === 'session') {
    return (
      <>
        <header className="sticky top-0 z-10 bg-white px-4 py-4 shadow-sm dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
              {draft?.editingSessionId ? 'Edit Session' : 'Log Session'}
            </h1>
            <DarkModeToggle />
          </div>
        </header>
        <SessionForm onSave={handleSessionSaved} onDiscard={handleSessionDiscarded} />
      </>
    )
  }

  // ── Charts ────────────────────────────────────────────────────────────────
  if (tab === 'charts') {
    return (
      <>
        <ChartsScreen darkModeToggle={<DarkModeToggle />} />
        <TabBar tab={tab} onTab={handleTab} />
      </>
    )
  }

  // ── Settings / Backup ──────────────────────────────────────────────────────
  if (tab === 'settings') {
    return (
      <>
        <BackupScreen darkModeToggle={<DarkModeToggle />} />
        <TabBar tab={tab} onTab={handleTab} />
      </>
    )
  }

  // ── History list ──────────────────────────────────────────────────────────
  if (tab === 'history') {
    return (
      <>
        <div className="pb-14">
          {showBackupReminder && (
            <BackupReminderBanner
              lastExportAt={lastExportAt}
              daysSinceBackup={daysSinceBackup}
              onBackUp={() => setTab('settings')}
            />
          )}
          <SessionHistory
            onSelect={setSelectedSession}
            darkModeToggle={<DarkModeToggle />}
          />
        </div>
        <TabBar tab={tab} onTab={handleTab} />
      </>
    )
  }

  // ── Exercises list (default) ──────────────────────────────────────────────
  return (
    <>
      <div className="pb-14">
        {showBackupReminder && (
          <BackupReminderBanner
            lastExportAt={lastExportAt}
            daysSinceBackup={daysSinceBackup}
            onBackUp={() => setTab('settings')}
          />
        )}
        {draft && (
          <DraftBanner draft={draft} onResume={handleResumeDraft} onDiscard={handleDiscardDraft} />
        )}
        <ExerciseList
          onAdd={() => setExerciseNav({ view: 'form', exercise: null })}
          onEdit={(ex) => setExerciseNav({ view: 'form', exercise: ex })}
          darkModeToggle={<DarkModeToggle />}
        />
      </div>
      <TabBar tab={tab} onTab={handleTab} />
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  )
}
