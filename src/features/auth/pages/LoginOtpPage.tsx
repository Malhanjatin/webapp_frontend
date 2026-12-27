/** /login/otp: second step of signing in, for accounts that need a code. */
import { useNavigate } from 'react-router-dom'
import { paths } from '@/config/paths'
import { authApi } from '../api'
import { OtpPage } from '../components/OtpPage'
import { useAuth } from '../contexts/AuthProvider'

/** Asks for the sign-in code and opens the dashboard. */
export function LoginOtpPage() {
  const navigate = useNavigate()
  const { signedIn } = useAuth()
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
        // The flow is cleared by RequireAuth, not here; see clearFlow.
        signedIn(user)
        navigate(paths.dashboard, { replace: true })
      }}
    />
  )
}
