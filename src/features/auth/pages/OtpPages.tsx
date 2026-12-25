import type { ReactNode } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Page } from '@/shared/components/Page'
import { SubmitRow } from '@/shared/components/SubmitRow'
import { useForm } from '@/shared/lib/useForm'
import { paths } from '@/shared/paths'
import { authApi, type Challenge, type CodeInput } from '../api'
import { OtpInput } from '../components/OtpInput'
import { ResendCode } from '../components/ResendCode'
import { codeError } from '../lib/validation'
import { type Flow, useAuth } from '../state/AuthProvider'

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

function OtpPage<R>(props: OtpPageProps<R>) {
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

export function LoginOtpPage() {
  const navigate = useNavigate()
  const { setUser } = useAuth()
  return (
    <OtpPage
      purpose="login"
      startPath={paths.login}
      startLabel="Back to sign in"
      eyebrow="Two-step sign-in"
      title="Enter your code"
      subtitle={(email) => <>We sent a 6-digit code to {email}.</>}
      submitLabel="Continue"
      verify={authApi.verifyLoginOtp}
      resend={authApi.resendLoginOtp}
      onVerified={(user) => {
        // The flow is cleared by HomePage, not here; see clearFlow.
        setUser(user)
        navigate(paths.home, { replace: true })
      }}
    />
  )
}

export function VerifyEmailPage() {
  const navigate = useNavigate()
  const { updateFlow } = useAuth()
  return (
    <OtpPage
      purpose="verify"
      startPath={paths.login}
      startLabel="Back to sign in"
      eyebrow="One last step"
      title="Verify your email"
      subtitle={(email) => <>We sent a 6-digit code to {email}.</>}
      submitLabel="Verify email"
      verify={authApi.verifyEmail}
      resend={authApi.resendEmailCode}
      onVerified={() => {
        updateFlow({ completed: 'verify' })
        navigate(paths.emailVerified, { replace: true })
      }}
    />
  )
}

export function ResetCodePage() {
  const navigate = useNavigate()
  const { updateFlow } = useAuth()
  return (
    <OtpPage
      purpose="reset"
      startPath={paths.forgotPassword}
      startLabel="Use a different email"
      eyebrow="Account recovery"
      title="Check your email"
      subtitle={(email) => <>If an account exists for {email}, a 6-digit code is on its way.</>}
      submitLabel="Continue"
      verify={authApi.verifyResetCode}
      resend={authApi.resendResetCode}
      onVerified={({ resetToken }) => {
        updateFlow({ resetToken })
        navigate(paths.resetPassword, { replace: true })
      }}
    />
  )
}
