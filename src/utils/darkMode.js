const STORAGE_KEY = 'pt-tracker-dark-mode'

export function getInitialDarkMode() {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored !== null) return stored === 'true'
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true
}

export function applyDarkMode(dark) {
  document.documentElement.classList.toggle('dark', dark)
  localStorage.setItem(STORAGE_KEY, String(dark))
}
