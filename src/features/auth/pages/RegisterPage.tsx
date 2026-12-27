/** /register: creating an account. Off until the backend has public sign-up. */
import { useEffect } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { site } from '@/config/site'
import { Field, PasswordField } from '@/shared/components/Field'
import { MailIcon, UserIcon } from '@/shared/components/Icons'
import { Page } from '@/shared/components/Page'
import { SubmitRow } from '@/shared/components/SubmitRow'
import { useForm } from '@/shared/hooks/useForm'
import { emailError } from '@/shared/utils/validation'
import { paths } from '@/config/paths'
import { authApi } from '../api'
import { SocialSignIn } from '../components/SocialSignIn'
import { StrengthMeter } from '../components/StrengthMeter'
import { newPasswordError } from '../utils/validation'
import { useAuth } from '../contexts/AuthProvider'

/** Name, email and password. Continues with the code sent by email. */
export function RegisterPage() {
  const navigate = useNavigate()
  const { user, flow, startFlow } = useAuth()
  const form = useForm({
    initial: { name: '', email: flow.email ?? '', password: '' },
    secrets: ['password'],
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

  // The website's footer can send an email here while this page is already open.
  const { setValue } = form
  useEffect(() => {
    if (flow.email) setValue('email', flow.email)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- setValue is new on each render; run only when the email changes
  }, [flow.email])

  if (user) return <Navigate to={paths.dashboard} replace />

  return (
    <Page eyebrow={`Get started with ${site.brand}`} title="Create an account" subtitle="We’ll email you a code to confirm it’s you.">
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
      <SocialSignIn />
      <p className="footer">
        Already have an account? <Link to={paths.login}>Sign in</Link>
      </p>
    </Page>
  )
}
