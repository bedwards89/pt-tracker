// Tests for SessionDetail: verifies set rendering for all 4 tracking types,
// reflection section, and edit/delete interactions.
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SessionDetail from '../../src/features/sessions/SessionDetail.jsx'
import * as AppContext from '../../src/state/AppContext.jsx'

vi.mock('../../src/state/AppContext.jsx', () => ({
  useAppState: vi.fn(),
}))

function makeExercise(id, trackingType) {
  return { id, name: `Exercise ${id}`, trackingType, targetArea: 'hip', archived: false }
}

function makeSession(entries = [], reflection = null) {
  return {
    id: 'sess-1',
    date: '2026-05-10',
    entries,
    postSession: reflection,
    createdAt: '2026-05-10T00:00:00.000Z',
    updatedAt: '2026-05-10T00:00:00.000Z',
  }
}

function setup(exercises) {
  AppContext.useAppState.mockReturnValue({
    state: { data: { exercises } },
    dispatch: vi.fn(),
  })
}

describe('SessionDetail — tracking type rendering', () => {
  it('renders weight set as reps × lbs', () => {
    const ex = makeExercise('ex-w', 'weight')
    setup([ex])
    const session = makeSession([{
      id: 'e1', exerciseId: 'ex-w',
      sets: [{ reps: 8, weight: 35 }], entryNotes: '',
    }])
    render(<SessionDetail session={session} onBack={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText(/8 reps × 35 lbs/i)).toBeTruthy()
  })

  it('renders bodyweight set as reps only', () => {
    const ex = makeExercise('ex-bw', 'bodyweight')
    setup([ex])
    const session = makeSession([{
      id: 'e2', exerciseId: 'ex-bw',
      sets: [{ reps: 15 }], entryNotes: '',
    }])
    render(<SessionDetail session={session} onBack={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText(/15 reps/i)).toBeTruthy()
    expect(screen.queryByText(/lbs/i)).toBeNull()
  })

  it('renders time set as duration in sec', () => {
    const ex = makeExercise('ex-t', 'time')
    setup([ex])
    const session = makeSession([{
      id: 'e3', exerciseId: 'ex-t',
      sets: [{ durationSeconds: 45 }], entryNotes: '',
    }])
    render(<SessionDetail session={session} onBack={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText(/45 sec/i)).toBeTruthy()
  })

  it('renders band set with reps and color name', () => {
    const ex = makeExercise('ex-b', 'band')
    setup([ex])
    const session = makeSession([{
      id: 'e4', exerciseId: 'ex-b',
      sets: [{ reps: 12, bandColor: 'green' }], entryNotes: '',
    }])
    render(<SessionDetail session={session} onBack={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText(/12 reps/i)).toBeTruthy()
    expect(screen.getByText(/green/i)).toBeTruthy()
  })

  it('shows entry notes when present', () => {
    const ex = makeExercise('ex-bw', 'bodyweight')
    setup([ex])
    const session = makeSession([{
      id: 'e5', exerciseId: 'ex-bw',
      sets: [{ reps: 10 }], entryNotes: 'Focus on hip tuck',
    }])
    render(<SessionDetail session={session} onBack={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText(/focus on hip tuck/i)).toBeTruthy()
  })
})

describe('SessionDetail — reflection section', () => {
  it('shows reflection data when present', () => {
    setup([makeExercise('ex-bw', 'bodyweight')])
    const reflection = { rpe: 7, painLevel: 2, painLocation: 'right knee', mood: 'good', notes: 'Felt strong' }
    const session = makeSession([], reflection)
    render(<SessionDetail session={session} onBack={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText(/reflection/i)).toBeTruthy()
    expect(screen.getByText(/7\/10/)).toBeTruthy()
    expect(screen.getByText(/2\/10/)).toBeTruthy()
    expect(screen.getByText(/right knee/i)).toBeTruthy()
    expect(screen.getByText(/felt strong/i)).toBeTruthy()
  })

  it('does not show reflection section when postSession is null', () => {
    setup([])
    const session = makeSession([], null)
    render(<SessionDetail session={session} onBack={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.queryByText(/reflection/i)).toBeNull()
  })
})

describe('SessionDetail — actions', () => {
  it('calls onEdit when Edit button is clicked', async () => {
    const user = userEvent.setup()
    setup([])
    const onEdit = vi.fn()
    render(<SessionDetail session={makeSession()} onBack={vi.fn()} onEdit={onEdit} onDelete={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /edit session/i }))
    expect(onEdit).toHaveBeenCalled()
  })

  it('shows delete confirmation modal when Delete is clicked', async () => {
    const user = userEvent.setup()
    setup([])
    render(<SessionDetail session={makeSession()} onBack={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /delete session/i }))
    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(screen.getByText(/permanently remove/i)).toBeTruthy()
  })

  it('calls onDelete with session id after confirming delete', async () => {
    const user = userEvent.setup()
    setup([])
    const onDelete = vi.fn()
    const session = makeSession()
    render(<SessionDetail session={session} onBack={vi.fn()} onEdit={vi.fn()} onDelete={onDelete} />)
    await user.click(screen.getByRole('button', { name: /delete session/i }))
    const dialog = screen.getByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: /delete session/i }))
    expect(onDelete).toHaveBeenCalledWith('sess-1')
  })

  it('dismisses modal when Cancel is clicked', async () => {
    const user = userEvent.setup()
    setup([])
    render(<SessionDetail session={makeSession()} onBack={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /delete session/i }))
    expect(screen.getByRole('dialog')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /cancel/i }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('calls onRepeat when Repeat button is clicked', async () => {
    const user = userEvent.setup()
    setup([])
    const onRepeat = vi.fn()
    render(<SessionDetail session={makeSession()} onBack={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} onRepeat={onRepeat} />)
    await user.click(screen.getByRole('button', { name: /repeat session/i }))
    expect(onRepeat).toHaveBeenCalled()
  })
})
