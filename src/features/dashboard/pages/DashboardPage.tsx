import { useSignOut, useUser } from '@/features/auth'
import { Page } from '@/shared/components/Page'

/** Placeholder for the signed-in app. */
export function DashboardPage() {
  const user = useUser()
  const { signOut, busy, error } = useSignOut()

  return (
    <Page
      eyebrow="Signed in"
      title={`Hello, ${user.name}`}
      subtitle={
        <>
          You’re signed in as <strong>{user.email}</strong>. This page is a placeholder for your app.
        </>
      }
    >
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button type="button" className="button" data-glow onClick={signOut} aria-disabled={busy || undefined}>
        {busy && <span className="spinner" aria-hidden="true" />}
        {busy ? 'Signing out…' : 'Sign out'}
      </button>
    </Page>
  )
}
