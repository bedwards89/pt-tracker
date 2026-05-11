// Smoke test: verifies the app renders the exercise list without crashing.
import { render, screen } from '@testing-library/react'
import App from '../src/App.jsx'

test('renders exercise list heading', () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: /exercises/i })).toBeTruthy()
})
