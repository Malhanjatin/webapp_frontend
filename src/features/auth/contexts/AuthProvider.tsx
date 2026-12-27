/** Who is signed in, and the data passed between the steps of a flow. Memory only: a reload clears it. */
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi, type User } from '../api'
import { onOtherTabChange, tellOtherTabs } from '../utils/otherTabs'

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
  /** Records what a session check found. Use signedIn and signedOut when the user did something. */
  setUser: (user: User | null) => void
  /** Call after a successful sign-in. The other tabs switch to this user. */
  signedIn: (user: User) => void
  /** Call after a successful sign-out. The other tabs sign out too. */
  signedOut: () => void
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

/** Holds the signed-in user and the data of the current flow, for everything inside it. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>()
  const [flow, startFlow] = useState<Flow>({})
  const updateFlow = useCallback((patch: Flow) => startFlow((now) => ({ ...now, ...patch })), [])
  const clearFlow = useCallback(() => startFlow({}), [])

  const signedIn = useCallback((next: User) => {
    setUser(next)
    tellOtherTabs('signed-in')
  }, [])
  const signedOut = useCallback(() => {
    setUser(null)
    tellOtherTabs('signed-out')
  }, [])

  useEffect(() => authApi.onSessionExpired(() => setUser(null)), [])

  // Removing the user also removes the signed-in pages, and with them all data they loaded.
  useEffect(
    () =>
      onOtherTabChange((change) => {
        authApi.forgetSession()
        // undefined makes RequireAuth ask the server who is signed in now.
        setUser(change === 'signed-out' ? null : undefined)
      }),
    [],
  )

  const value = useMemo(
    () => ({ user, setUser, signedIn, signedOut, flow, startFlow, updateFlow, clearFlow }),
    [user, signedIn, signedOut, flow, updateFlow, clearFlow],
  )
  return <AuthContext value={value}>{children}</AuthContext>
}

/**
 * Reads the state above. For auth code only; other features use useUser.
 *
 * @throws Error outside AuthProvider.
 */
export function useAuth(): AuthState {
  const state = useContext(AuthContext)
  if (!state) throw new Error('useAuth must be used inside AuthProvider')
  return state
}
