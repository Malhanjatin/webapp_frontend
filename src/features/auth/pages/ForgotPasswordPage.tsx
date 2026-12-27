/** /forgot-password: first step of a password reset. */
import { Link, useNavigate } from 'react-router-dom'
import { Field } from '@/shared/components/Field'
import { MailIcon } from '@/shared/components/Icons'
import { Page } from '@/shared/components/Page'
import { SubmitRow } from '@/shared/components/SubmitRow'
import { useForm } from '@/shared/hooks/useForm'
import { emailError } from '@/shared/utils/validation'
import { paths } from '@/config/paths'
import { authApi } from '../api'
import { useAuth } from '../contexts/AuthProvider'

/**
 * Asks for an email and requests a code. It continues in the same way whether or not the account
 * exists.
 */
export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const { flow, startFlow } = useAuth()
  const form = useForm({
    initial: { email: flow.email ?? '' },
    validate: ({ email }) => ({ email: emailError(email) }),
    action: ({ email }) => authApi.forgotPassword({ email: email.trim() }),
    onSuccess: ({ challengeId }, { email }) => {
      startFlow({ purpose: 'reset', email: email.trim(), challengeId })
      navigate(paths.resetCode)
    },
  })

  return (
    <Page
      eyebrow="Account recovery"
      title="Forgot password"
      subtitle="Enter your email and we’ll send a code to reset your password."
    >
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
        <SubmitRow {...form.submitProps}>Send code</SubmitRow>
      </form>
      <p className="footer">
        Remembered it? <Link to={paths.login}>Back to sign in</Link>
      </p>
    </Page>
  )
}
