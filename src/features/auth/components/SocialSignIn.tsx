/** Sign-in with Google and Apple. Off until the backend supports it; see config/screens.ts. */
import '../styles/social.css'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { screens } from '@/config/screens'
import { toApiError } from '@/shared/api'
import { authApi, type SocialProvider } from '../api'
import { useAuth } from '../contexts/AuthProvider'
import { AppleLogo, GoogleLogo } from './BrandLogos'

const PROVIDERS = [
  { id: 'google', name: 'Google', logo: <GoogleLogo /> },
  { id: 'apple', name: 'Apple', logo: <AppleLogo /> },
] as const

/** Only providers that are switched on in config/screens.ts. */
const available = PROVIDERS.filter(({ id }) => screens[id])

/** "Continue with…" buttons. Shows nothing while every provider is off. */
export function SocialSignIn() {
  const { signedIn } = useAuth()
  const [params] = useSearchParams()
  const [busy, setBusy] = useState<SocialProvider>()
  // The backend returns to /login?error=social when the provider step fails or is cancelled.
  const [error, setError] = useState(
    params.get('error') === 'social' ? 'That sign-in didn’t finish. Please try again.' : undefined,
  )
  const inFlight = useRef(false)

  useEffect(() => {
    // Pressing Back on the provider's page can bring this page back exactly as it was left.
    const reset = (event: PageTransitionEvent) => {
      if (!event.persisted) return
      inFlight.current = false
      setBusy(undefined)
    }
    window.addEventListener('pageshow', reset)
    return () => window.removeEventListener('pageshow', reset)
  }, [])

  /** Starts sign-in with one provider. Ignores clicks while one is running. */
  async function signIn(provider: SocialProvider) {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(provider)
    setError(undefined)
    try {
      // The page redirects once there is a user.
      signedIn(await authApi.signInWith(provider))
    } catch (cause) {
      setError(toApiError(cause).message)
      setBusy(undefined)
      inFlight.current = false
    }
  }

  if (available.length === 0) return null
  return (
    <div className="social">
      <p className="divider">or</p>
      <div className="social-buttons">
        {available.map(({ id, name, logo }) => (
          <button
            key={id}
            type="button"
            className="social-button"
            data-glow
            onClick={() => signIn(id)}
            aria-disabled={busy ? true : undefined}
          >
            {busy === id ? <span className="spinner" aria-hidden="true" /> : logo}
            {busy === id ? 'Please wait…' : `Continue with ${name}`}
          </button>
        ))}
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
