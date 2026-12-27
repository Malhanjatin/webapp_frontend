import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, Outlet } from 'react-router-dom'
import { toApiError } from '@/shared/api'
import { GlowArea } from '@/shared/components/Glow'
import { Page } from '@/shared/components/Page'
import { paths } from '@/config/paths'
import { authApi } from '../api'
import { useAuth } from '../contexts/AuthProvider'

/** Route guard: everything nested inside it can rely on a signed-in user. */
export function RequireAuth() {
  const { user, setUser, clearFlow } = useAuth()
  const [error, setError] = useState<string>()

  // The sign-in steps' data is cleared here, once their page is gone; see clearFlow.
  useEffect(clearFlow, [clearFlow])

  const restore = useCallback(async () => {
    setError(undefined)
    try {
      setUser(await authApi.restoreSession())
    } catch (cause) {
      setError(toApiError(cause).message)
    }
  }, [setUser])

  // After a reload the access token is gone, but the refresh cookie may still be valid.
  const unknown = user === undefined
  useEffect(() => {
    if (unknown) void restore()
  }, [unknown, restore])

  if (user) return <Outlet />
  if (user === null) return <Navigate to={paths.login} replace />

  return (
    <div className="shell">
      <main className="side">
        <GlowArea>
          {error ? (
            <Page
              eyebrow="Connection problem"
              title="Can’t load your account"
              subtitle="Your session couldn’t be checked."
            >
              <p className="form-error" role="alert">
                {error}
              </p>
              <button type="button" className="button" data-glow onClick={restore}>
                Try again
              </button>
              <p className="footer">
                <Link to={paths.login}>Go to sign in</Link>
              </p>
            </Page>
          ) : (
            <p className="subtitle" role="status">
              Checking your session…
            </p>
          )}
        </GlowArea>
      </main>
    </div>
  )
}
