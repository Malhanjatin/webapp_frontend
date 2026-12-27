/** Signing out, for any button that offers it. */
import { useRef, useState } from 'react'
import { toApiError } from '@/shared/api'
import { authApi } from '../api'
import { useAuth } from '../contexts/AuthProvider'

/**
 * Signs out. RequireAuth redirects to sign-in once the user is gone.
 *
 * @returns signOut to call, busy while it runs, and an error message if the server couldn't be
 *   reached. The user then stays signed in, because the cookie is still valid.
 */
export function useSignOut() {
  const { signedOut } = useAuth()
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
      signedOut()
    } catch (cause) {
      setError(toApiError(cause).message)
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  return { signOut, busy, error }
}
