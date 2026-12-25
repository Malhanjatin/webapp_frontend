import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi, type User } from '../api'

/** Data handed from one step to the next. Kept in memory, never in the URL. */
export interface Flow {
  /** Which flow challengeId belongs to, so one flow's code can't open another's page. */
  purpose?: 'login' | 'verify' | 'reset'
  email?: string
  challengeId?: string
  resetToken?: string
  /** Set on finishing a flow; lets its "done" page open. */
  completed?: 'verify' | 'reset'
}

interface AuthState {
  /** undefined: not checked yet. null: signed out. */
  user: User | null | undefined
  setUser: (user: User | null) => void
  flow: Flow
  /** Replaces the whole flow. */
  startFlow: (flow: Flow) => void
  /** Merges into the current flow. */
  updateFlow: (patch: Flow) => void
  /**
   * Call this on the destination page, never alongside navigate(). The router
   * updates in a transition, so the old page would render once more without
   * its data and its guard would redirect.
   */
  clearFlow: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>()
  const [flow, startFlow] = useState<Flow>({})
  const updateFlow = useCallback((patch: Flow) => startFlow((now) => ({ ...now, ...patch })), [])
  const clearFlow = useCallback(() => startFlow({}), [])

  useEffect(() => authApi.onSessionExpired(() => setUser(null)), [])

  const value = useMemo(
    () => ({ user, setUser, flow, startFlow, updateFlow, clearFlow }),
    [user, flow, updateFlow, clearFlow],
  )
  return <AuthContext value={value}>{children}</AuthContext>
}

export function useAuth(): AuthState {
  const state = useContext(AuthContext)
  if (!state) throw new Error('useAuth must be used inside AuthProvider')
  return state
}
