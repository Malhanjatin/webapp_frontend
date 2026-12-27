/** /verify-email: confirming an email address. */
import { useNavigate } from 'react-router-dom'
import { paths } from '@/config/paths'
import { authApi } from '../api'
import { OtpPage } from '../components/OtpPage'
import { useAuth } from '../contexts/AuthProvider'

/** Asks for the code sent by email and opens the confirmation. */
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
