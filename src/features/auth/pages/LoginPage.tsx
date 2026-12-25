import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Field, PasswordField } from '@/shared/components/Field'
import { MailIcon } from '@/shared/components/Icons'
import { Page } from '@/shared/components/Page'
import { SubmitRow } from '@/shared/components/SubmitRow'
import { useForm } from '@/shared/lib/useForm'
import { emailError } from '@/shared/lib/validation'
import { paths } from '@/shared/paths'
import { authApi } from '../api'
import { useAuth } from '../state/AuthProvider'

export function LoginPage() {
  const navigate = useNavigate()
  const { user, setUser, flow, startFlow } = useAuth()
  const form = useForm({
    initial: { email: flow.email ?? '', password: '' },
    validate: ({ email, password }) => ({
      email: emailError(email),
      password: password ? undefined : 'Enter your password.',
    }),
    action: ({ email, password }) => authApi.login({ email: email.trim(), password }),
    onSuccess: (result, values) => {
      const email = values.email.trim()
      if (result.status === 'authenticated') {
        setUser(result.user)
        navigate(paths.home, { replace: true })
      } else if (result.status === 'otp_required') {
        startFlow({ purpose: 'login', email, challengeId: result.challengeId })
        navigate(paths.loginOtp)
      } else {
        startFlow({ purpose: 'verify', email, challengeId: result.challengeId })
        navigate(paths.verifyEmail)
      }
    },
  })

  if (user) return <Navigate to={paths.home} replace />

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
        <p className="forgot">
          <Link to={paths.forgotPassword}>Forgot Password?</Link>
        </p>
        <SubmitRow {...form.submitProps}>Sign in</SubmitRow>
      </form>
      <p className="footer">
        New here? <Link to={paths.register}>Create an account</Link>
      </p>
    </Page>
  )
}
