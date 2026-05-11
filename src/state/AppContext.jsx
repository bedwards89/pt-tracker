import { createContext, useContext, useReducer, useEffect } from 'react'
import { reducer } from './reducer.js'
import { loadData, saveData, loadDraft, saveDraft } from './storageAdapter.js'

const AppContext = createContext(null)

const initialState = {
  data: loadData(),
  draft: loadDraft(),
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    try {
      saveData(state.data)
    } catch {
      // quota exceeded — app still works, user just can't persist
    }
  }, [state.data])

  useEffect(() => {
    try {
      saveDraft(state.draft)
    } catch {
      // quota exceeded
    }
  }, [state.draft])

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>
}

export function useAppState() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppState must be used inside AppProvider')
  return ctx
}
