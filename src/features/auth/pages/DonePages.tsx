import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { config } from '@/config'
import { Page } from '@/shared/components/Page'
import { paths } from '@/shared/paths'
import { type Flow, useAuth } from '../state/AuthProvider'

interface DonePageProps {
  completed: NonNullable<Flow['completed']>
  startPath: string
  title: string
  subtitle: string
}

function DonePage({ completed, startPath, title, subtitle }: DonePageProps) {
  const { flow, startFlow } = useAuth()
  // Remembered from the first render, because the effect below clears it.
  const [arrived] = useState(flow.completed === completed)
  const [email] = useState(flow.email)

  useEffect(() => {
    // Keep only the email, to prefill the sign-in form.
    if (arrived) startFlow({ email })
  }, [arrived, email, startFlow])

  if (!arrived) return <Navigate to={startPath} replace />

  return (
    <Page eyebrow="All done" title={title} subtitle={subtitle}>
      <svg className="tick" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="29" pathLength="1" />
        <path d="m20 33 8.5 8.5L45 24.5" pathLength="1" />
      </svg>
      <Link className="button" to={paths.login} data-glow>
        Continue to sign in
      </Link>
    </Page>
  )
}

export const EmailVerifiedPage = () => (
  <DonePage
    completed="verify"
    startPath={paths.login}
    title="Email verified"
    subtitle={`Your ${config.brand} account is ready. Sign in to get started.`}
  />
)

export const PasswordChangedPage = () => (
  <DonePage
    completed="reset"
    startPath={paths.forgotPassword}
    title="Password changed"
    subtitle="You can now sign in with your new password."
  />
)
