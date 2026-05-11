// Tests for SetInput: verifies the correct fields render for each tracking type
// and that onChange is called with updated values.
import { describe, it, expect, vi, useState } from 'vitest'
import { render, screen } from '@testing-library/react'
import { useState as useReactState } from 'react'
import userEvent from '@testing-library/user-event'
import SetInput from '../../src/features/sessions/SetInput.jsx'

function makeSet(overrides = {}) {
  return { _key: 'test', reps: '', weight: '', durationSeconds: '', bandColor: null, ...overrides }
}

// Stateful wrapper so controlled inputs reflect typed values between keystrokes.
function Controlled({ trackingType, initial = {}, onChangeSpy }) {
  const [set, setSet] = useReactState(makeSet(initial))
  return (
    <SetInput
      trackingType={trackingType}
      set={set}
      onChange={(next) => { setSet(next); onChangeSpy?.(next) }}
    />
  )
}

describe('SetInput — weight', () => {
  it('renders reps and weight inputs', () => {
    render(<SetInput trackingType="weight" set={makeSet()} onChange={vi.fn()} />)
    expect(screen.getByLabelText(/^reps$/i)).toBeTruthy()
    expect(screen.getByLabelText(/^weight$/i)).toBeTruthy()
  })

  it('calls onChange with updated reps', async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    render(<Controlled trackingType="weight" onChangeSpy={spy} />)
    await user.type(screen.getByLabelText(/^reps$/i), '10')
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ reps: 10 }))
  })

  it('calls onChange with updated weight', async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    render(<Controlled trackingType="weight" onChangeSpy={spy} />)
    await user.type(screen.getByLabelText(/^weight$/i), '25')
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ weight: 25 }))
  })
})

describe('SetInput — bodyweight', () => {
  it('renders only reps input', () => {
    render(<SetInput trackingType="bodyweight" set={makeSet()} onChange={vi.fn()} />)
    expect(screen.getByLabelText(/^reps$/i)).toBeTruthy()
    expect(screen.queryByLabelText(/weight/i)).toBeNull()
  })
})

describe('SetInput — time', () => {
  it('renders duration input with sec unit', () => {
    render(<SetInput trackingType="time" set={makeSet()} onChange={vi.fn()} />)
    expect(screen.getByLabelText(/duration/i)).toBeTruthy()
    expect(screen.getByText('sec')).toBeTruthy()
  })

  it('calls onChange with updated durationSeconds', async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    render(<Controlled trackingType="time" onChangeSpy={spy} />)
    await user.type(screen.getByLabelText(/duration/i), '30')
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ durationSeconds: 30 }))
  })
})

describe('SetInput — band', () => {
  it('renders reps and all 6 band color buttons', () => {
    render(<SetInput trackingType="band" set={makeSet()} onChange={vi.fn()} />)
    expect(screen.getByLabelText(/^reps$/i)).toBeTruthy()
    ;['yellow', 'red', 'green', 'blue', 'black', 'silver'].forEach((color) => {
      expect(screen.getByRole('button', { name: color })).toBeTruthy()
    })
  })

  it('calls onChange with selected band color', async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    render(<Controlled trackingType="band" onChangeSpy={spy} />)
    await user.click(screen.getByRole('button', { name: 'red' }))
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ bandColor: 'red' }))
  })

  it('marks selected color as pressed', () => {
    render(<SetInput trackingType="band" set={makeSet({ bandColor: 'green' })} onChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'green' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'red' }).getAttribute('aria-pressed')).toBe('false')
  })
})
