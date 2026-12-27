import type { ReactNode } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Page } from '@/shared/components/Page'
import { SubmitRow } from '@/shared/components/SubmitRow'
import { useForm } from '@/shared/hooks/useForm'
import type { Challenge, CodeInput } from '../api'
import { type Flow, useAuth } from '../contexts/AuthProvider'
import { codeError } from '../utils/validation'
import { OtpInput } from './OtpInput'
import { ResendCode } from './ResendCode'

interface OtpPageProps<R> {
  purpose: NonNullable<Flow['purpose']>
  /** Where to go when the page is opened without a challenge, and for "start again". */
  startPath: string
  startLabel: string
  eyebrow: string
  title: string
  subtitle: (email: ReactNode) => ReactNode
  submitLabel: string
  verify: (input: CodeInput) => Promise<R>
  resend: (input: Challenge) => Promise<Challenge>
  onVerified: (result: R) => void
}

/** Asks for an emailed code. Each flow configures it in its own page. */
export function OtpPage<R>(props: OtpPageProps<R>) {
  const { flow } = useAuth()
  if (flow.purpose !== props.purpose || !flow.challengeId) return <Navigate to={props.startPath} replace />
  return <OtpForm {...props} challengeId={flow.challengeId} email={flow.email} />
}

function OtpForm<R>(props: OtpPageProps<R> & { challengeId: string; email?: string }) {
  const { challengeId, email, verify, resend, onVerified } = props
  const { updateFlow } = useAuth()
  const form = useForm({
    initial: { code: '' },
    validate: ({ code }) => ({ code: codeError(code) }),
    action: ({ code }) => verify({ challengeId, code }),
    onSuccess: onVerified,
    clearOnRefusal: 'code',
  })

  return (
    <Page
      eyebrow={props.eyebrow}
      title={props.title}
      subtitle={props.subtitle(<strong>{email ?? 'your email'}</strong>)}
    >
      <form {...form.formProps}>
        <OtpInput
          {...form.field('code')}
          label="6-digit code"
          onComplete={(code) => void form.submit({ code })}
        />
        <SubmitRow {...form.submitProps}>{props.submitLabel}</SubmitRow>
        <ResendCode
          onResend={async () => {
            const next = await resend({ challengeId })
            updateFlow({ challengeId: next?.challengeId ?? challengeId })
          }}
        />
      </form>
      <p className="footer">
        <Link to={props.startPath}>{props.startLabel}</Link>
      </p>
    </Page>
  )
}
