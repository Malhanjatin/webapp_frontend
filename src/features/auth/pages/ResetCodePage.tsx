/** /forgot-password/code: second step of a password reset. */
import { useNavigate } from 'react-router-dom'
import { paths } from '@/config/paths'
import { authApi } from '../api'
import { OtpPage } from '../components/OtpPage'
import { useAuth } from '../contexts/AuthProvider'

/** Asks for the reset code and keeps the reset token it returns in memory. */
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
