// Tests for SessionHistory: verifies date/exercise filtering, sort order,
// empty states, and session selection callback.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SessionHistory from '../../src/features/sessions/SessionHistory.jsx'
import * as AppContext from '../../src/state/AppContext.jsx'

vi.mock('../../src/state/AppContext.jsx', () => ({
  useAppState: vi.fn(),
}))

const EXERCISES = [
  { id: 'ex-1', name: 'Clamshells', trackingType: 'bodyweight', archived: false },
  { id: 'ex-2', name: 'Hip Hinge', trackingType: 'weight', archived: false },
]

function makeSession(id, date, exerciseIds = []) {
  return {
    id,
    date,
    entries: exerciseIds.map((eid) => ({
      id: `entry-${eid}`,
      exerciseId: eid,
      sets: [{ reps: 10 }],
    })),
    postSession: { rpe: 6, painLevel: 0, mood: 'good' },
    createdAt: date + 'T00:00:00.000Z',
    updatedAt: date + 'T00:00:00.000Z',
  }
}

function setup(sessions = [], exercises = EXERCISES) {
  AppContext.useAppState.mockReturnValue({
    state: { data: { sessions, exercises } },
    dispatch: vi.fn(),
  })
}

describe('SessionHistory — empty state', () => {
  it('shows "no sessions yet" when there are no sessions at all', () => {
    setup([])
    render(<SessionHistory onSelect={vi.fn()} darkModeToggle={null} />)
    expect(screen.getByText(/no sessions yet/i)).toBeTruthy()
    expect(screen.getByText(/log your first session/i)).toBeTruthy()
  })

  it('shows filter widening hint when sessions exist but are filtered out', () => {
    // Session from 60 days ago — hidden by 30-day default filter
    const old = makeSession('s1', '2020-01-01', ['ex-1'])
    setup([old])
    render(<SessionHistory onSelect={vi.fn()} darkModeToggle={null} />)
    expect(screen.getByText(/try widening your filters/i)).toBeTruthy()
  })
})

describe('SessionHistory — session list', () => {
  beforeEach(() => {
    const sessions = [
      makeSession('s1', '2026-05-01', ['ex-1']),
      makeSession('s2', '2026-05-10', ['ex-2']),
      makeSession('s3', '2026-05-05', ['ex-1', 'ex-2']),
    ]
    setup(sessions)
  })

  it('renders all sessions within the default 30-day filter', () => {
    render(<SessionHistory onSelect={vi.fn()} darkModeToggle={null} />)
    const items = screen.getAllByRole('listitem')
    expect(items.length).toBe(3)
  })

  it('renders newest session first', () => {
    render(<SessionHistory onSelect={vi.fn()} darkModeToggle={null} />)
    const buttons = screen.getAllByRole('button', { name: /\d{4}/ })
    const dates = buttons.map((b) => b.textContent)
    // May 10 should appear before May 5 before May 1
    expect(dates[0]).toMatch(/May 10/)
    expect(dates[1]).toMatch(/May 5/)
    expect(dates[2]).toMatch(/May 1/)
  })

  it('calls onSelect with the clicked session', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<SessionHistory onSelect={onSelect} darkModeToggle={null} />)
    const buttons = screen.getAllByRole('button', { name: /\d{4}/ })
    await user.click(buttons[0])
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 's2' }))
  })
})

describe('SessionHistory — exercise filter', () => {
  it('shows only sessions containing the selected exercise', async () => {
    const user = userEvent.setup()
    const sessions = [
      makeSession('s1', '2026-05-01', ['ex-1']),
      makeSession('s2', '2026-05-05', ['ex-2']),
      makeSession('s3', '2026-05-08', ['ex-1', 'ex-2']),
    ]
    setup(sessions)
    render(<SessionHistory onSelect={vi.fn()} darkModeToggle={null} />)

    await user.selectOptions(screen.getByRole('combobox', { name: /filter by exercise/i }), 'ex-1')
    const items = screen.getAllByRole('listitem')
    // s1 and s3 contain ex-1; s2 does not
    expect(items.length).toBe(2)
  })
})

describe('SessionHistory — date filter buttons', () => {
  it('switches to "All time" and shows old sessions', async () => {
    const user = userEvent.setup()
    const old = makeSession('s-old', '2020-03-15', ['ex-1'])
    setup([old])
    render(<SessionHistory onSelect={vi.fn()} darkModeToggle={null} />)

    // Default 30-day filter hides the old session
    expect(screen.queryByRole('listitem')).toBeNull()

    await user.click(screen.getByRole('button', { name: /all time/i }))
    expect(screen.getAllByRole('listitem').length).toBe(1)
  })
})
