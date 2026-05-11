import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { getInitialDarkMode, applyDarkMode } from './utils/darkMode.js'

applyDarkMode(getInitialDarkMode())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
