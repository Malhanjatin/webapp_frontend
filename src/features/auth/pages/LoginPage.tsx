/** /login: signing in. */
import { useEffect } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Field, PasswordField } from '@/shared/components/Field'
import { MailIcon } from '@/shared/components/Icons'
import { Page } from '@/shared/components/Page'
import { SubmitRow } from '@/shared/components/SubmitRow'
import { useForm } from '@/shared/hooks/useForm'
import { emailError } from '@/shared/utils/validation'
import { paths } from '@/config/paths'
import { screens } from '@/config/screens'
import { ApiError } from '@/shared/api'
import { authApi } from '../api'
import { SocialSignIn } from '../components/SocialSignIn'
import { useAuth } from '../contexts/AuthProvider'

/**
 * Email and password. Someone who is already signed in goes to the dashboard.
 *
 * Attack: a link such as /login?next=https://evil.example sending people to a fake site after sign-in.
 * The destination is always fixed here and never read from the address.
 */
export function LoginPage() {
  const navigate = useNavigate()
  const { user, signedIn, flow, startFlow } = useAuth()
  const form = useForm({
    initial: { email: flow.email ?? '', password: '' },
    secrets: ['password'],
    validate: ({ email, password }) => ({
      email: emailError(email),
      password: password ? undefined : 'Enter your password.',
    }),
    action: async ({ email, password }) => {
      const result = await authApi.login({ email: email.trim(), password })
      const next = { authenticated: true, otp_required: screens.loginCodes, unverified: screens.verifyEmail }
      if (!next[result.status]) {
        throw new ApiError('server', 'This account needs an extra step that isn’t available yet. Please contact support.')
      }
      return result
    },
    onSuccess: (result, values) => {
      const email = values.email.trim()
      if (result.status === 'authenticated') {
        signedIn(result.user)
        navigate(paths.dashboard, { replace: true })
      } else if (result.status === 'otp_required') {
        startFlow({ purpose: 'login', email, challengeId: result.challengeId })
        navigate(paths.loginOtp)
      } else {
        startFlow({ purpose: 'verify', email, challengeId: result.challengeId })
        navigate(paths.verifyEmail)
      }
    },
  })

  // The website's footer can send an email here while this page is already open.
  const { setValue } = form
  useEffect(() => {
    if (flow.email) setValue('email', flow.email)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- setValue is new on each render; run only when the email changes
  }, [flow.email])

  if (user) return <Navigate to={paths.dashboard} replace />

  return (
    <Page eyebrow="Log in to your account" title="Welcome Back!" subtitle="Sign in to manage your subscriptions">
      <form {...form.formProps}>
        <Field
          {...form.field('email')}
          label="Email address"
          type="email"
          icon={<MailIcon />}
          autoComplete="username"
          placeholder="name@example.com"
          initialFocus
        />
        <PasswordField
          {...form.field('password')}
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
        />
        {screens.passwordReset && (
          <p className="forgot">
            <Link to={paths.forgotPassword}>Forgot Password?</Link>
          </p>
        )}
        <SubmitRow {...form.submitProps}>Sign in</SubmitRow>
      </form>
      <SocialSignIn />
      {screens.signUp && (
        <p className="footer">
          New here? <Link to={paths.register}>Create an account</Link>
        </p>
      )}
    </Page>
  )
}
