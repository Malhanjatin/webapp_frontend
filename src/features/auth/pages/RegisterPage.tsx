import { Link, Navigate, useNavigate } from 'react-router-dom'
import { config } from '@/config'
import { Field, PasswordField } from '@/shared/components/Field'
import { MailIcon, UserIcon } from '@/shared/components/Icons'
import { Page } from '@/shared/components/Page'
import { SubmitRow } from '@/shared/components/SubmitRow'
import { useForm } from '@/shared/lib/useForm'
import { emailError } from '@/shared/lib/validation'
import { paths } from '@/shared/paths'
import { authApi } from '../api'
import { StrengthMeter } from '../components/StrengthMeter'
import { newPasswordError } from '../lib/validation'
import { useAuth } from '../state/AuthProvider'

export function RegisterPage() {
  const navigate = useNavigate()
  const { user, startFlow } = useAuth()
  const form = useForm({
    initial: { name: '', email: '', password: '' },
    validate: ({ name, email, password }) => ({
      name: name.trim() ? undefined : 'Enter your name.',
      email: emailError(email),
      password: newPasswordError(password),
    }),
    action: ({ name, email, password }) =>
      authApi.register({ name: name.trim(), email: email.trim(), password }),
    onSuccess: ({ challengeId }, { email }) => {
      startFlow({ purpose: 'verify', email: email.trim(), challengeId })
      navigate(paths.verifyEmail)
    },
  })

  if (user) return <Navigate to={paths.home} replace />

  return (
    <Page eyebrow={`Get started with ${config.brand}`} title="Create an account" subtitle="We’ll email you a code to confirm it’s you.">
      <form {...form.formProps}>
        <Field
          {...form.field('name')}
          label="Name"
          icon={<UserIcon />}
          autoComplete="name"
          placeholder="Your name"
          initialFocus
        />
        <Field
          {...form.field('email')}
          label="Email address"
          type="email"
          icon={<MailIcon />}
          autoComplete="username"
          placeholder="name@example.com"
        />
        <PasswordField
          {...form.field('password')}
          label="Password"
          autoComplete="new-password"
          placeholder="Choose a password"
        >
          <StrengthMeter password={form.values.password} />
        </PasswordField>
        <SubmitRow {...form.submitProps}>Create account</SubmitRow>
      </form>
      <p className="footer">
        Already have an account? <Link to={paths.login}>Sign in</Link>
      </p>
    </Page>
  )
}
