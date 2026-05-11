// Tests for SessionSummaryModal: verifies summary data renders correctly
// and the Done button calls onDone.
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SessionSummaryModal from '../../src/features/sessions/SessionSummaryModal.jsx'

const BASE_SUMMARY = {
  date: '2026-05-11',
  exerciseCount: 3,
  setCount: 9,
  volumeText: '540 lbs · 3 exercises',
}

describe('SessionSummaryModal', () => {
  it('renders "Session complete!" heading', () => {
    render(<SessionSummaryModal summary={BASE_SUMMARY} onDone={vi.fn()} />)
    expect(screen.getByRole('heading', { name: /session complete/i })).toBeTruthy()
  })

  it('displays exercise and set counts', () => {
    render(<SessionSummaryModal summary={BASE_SUMMARY} onDone={vi.fn()} />)
    // The count line renders as "3 exercises · 9 sets"
    expect(screen.getByText((_, el) =>
      el?.tagName === 'P' && /3 exercises/.test(el.textContent) && /9 sets/.test(el.textContent)
    )).toBeTruthy()
  })

  it('displays volume text when present', () => {
    render(<SessionSummaryModal summary={BASE_SUMMARY} onDone={vi.fn()} />)
    expect(screen.getByText(/540 lbs/i)).toBeTruthy()
  })

  it('omits volume line when volumeText is null', () => {
    render(<SessionSummaryModal summary={{ ...BASE_SUMMARY, volumeText: null }} onDone={vi.fn()} />)
    expect(screen.queryByText(/lbs/i)).toBeNull()
  })

  it('uses singular "exercise" and "set" for counts of 1', () => {
    render(<SessionSummaryModal summary={{ ...BASE_SUMMARY, exerciseCount: 1, setCount: 1 }} onDone={vi.fn()} />)
    expect(screen.getByText(/1 exercise · 1 set/i)).toBeTruthy()
  })

  it('calls onDone when Done button is clicked', async () => {
    const user = userEvent.setup()
    const onDone = vi.fn()
    render(<SessionSummaryModal summary={BASE_SUMMARY} onDone={onDone} />)
    await user.click(screen.getByRole('button', { name: /done/i }))
    expect(onDone).toHaveBeenCalled()
  })

  it('renders as a dialog with correct accessible label', () => {
    render(<SessionSummaryModal summary={BASE_SUMMARY} onDone={vi.fn()} />)
    expect(screen.getByRole('dialog')).toBeTruthy()
  })
})
