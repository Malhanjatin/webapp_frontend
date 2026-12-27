import { useRef, useState } from 'react'
import { toApiError } from '@/shared/api'
import { authApi } from '../api'
import { useAuth } from '../contexts/AuthProvider'

/** RequireAuth redirects to sign-in once the user is gone. */
export function useSignOut() {
  const { setUser } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const inFlight = useRef(false)

  async function signOut() {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setError(undefined)
    try {
      await authApi.logout()
      setUser(null)
    } catch (cause) {
      setError(toApiError(cause).message)
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  return { signOut, busy, error }
}
