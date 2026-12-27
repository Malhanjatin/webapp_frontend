import { Link, Navigate, useNavigate } from 'react-router-dom'
import { PasswordField } from '@/shared/components/Field'
import { Page } from '@/shared/components/Page'
import { SubmitRow } from '@/shared/components/SubmitRow'
import { useForm } from '@/shared/hooks/useForm'
import { paths } from '@/config/paths'
import { authApi } from '../api'
import { StrengthMeter } from '../components/StrengthMeter'
import { newPasswordError } from '../utils/validation'
import { useAuth } from '../contexts/AuthProvider'

export function ResetPasswordPage() {
  const { resetToken } = useAuth().flow
  if (!resetToken) return <Navigate to={paths.forgotPassword} replace />
  return <ResetPasswordForm resetToken={resetToken} />
}

function ResetPasswordForm({ resetToken }: { resetToken: string }) {
  const navigate = useNavigate()
  const { updateFlow } = useAuth()
  const form = useForm({
    initial: { password: '', confirm: '' },
    secrets: ['password', 'confirm'],
    validate: ({ password, confirm }) => ({
      password: newPasswordError(password),
      confirm: !confirm
        ? 'Enter the password again.'
        : confirm !== password
          ? 'The passwords don’t match.'
          : undefined,
    }),
    action: ({ password }) => authApi.resetPassword({ resetToken, password }),
    onSuccess: () => {
      // The token stays until the next page clears it; see clearFlow.
      updateFlow({ completed: 'reset' })
      navigate(paths.passwordChanged, { replace: true })
    },
  })

  return (
    <Page eyebrow="Account recovery" title="New password" subtitle="Choose a password you don’t use anywhere else.">
      <form {...form.formProps}>
        <PasswordField
          {...form.field('password')}
          label="New password"
          autoComplete="new-password"
          placeholder="Choose a password"
          initialFocus
        >
          <StrengthMeter password={form.values.password} />
        </PasswordField>
        <PasswordField
          {...form.field('confirm')}
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Enter it again"
        />
        <SubmitRow {...form.submitProps}>Save password</SubmitRow>
      </form>
      <p className="footer">
        <Link to={paths.forgotPassword}>Start again</Link>
      </p>
    </Page>
  )
}
