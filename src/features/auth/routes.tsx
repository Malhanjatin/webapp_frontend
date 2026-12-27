/** Addresses of the auth pages. Those without a backend yet are switched in config/screens.ts. */
import { Navigate, Route } from 'react-router-dom'
import { paths } from '@/config/paths'
import { screens } from '@/config/screens'
import { EmailVerifiedPage } from './pages/EmailVerifiedPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { LoginOtpPage } from './pages/LoginOtpPage'
import { LoginPage } from './pages/LoginPage'
import { PasswordChangedPage } from './pages/PasswordChangedPage'
import { RegisterPage } from './pages/RegisterPage'
import { ResetCodePage } from './pages/ResetCodePage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { VerifyEmailPage } from './pages/VerifyEmailPage'

/** Shown at the address of a screen that is off, so typing the address doesn't open it either. */
const off = <Navigate to={paths.login} replace />

export const authRoutes = (
  <>
    <Route path={paths.login} element={<LoginPage />} />
    <Route path={paths.loginOtp} element={screens.loginCodes ? <LoginOtpPage /> : off} />
    <Route path={paths.register} element={screens.signUp ? <RegisterPage /> : off} />
    <Route path={paths.signup} element={<Navigate to={paths.register} replace />} />
    <Route path={paths.verifyEmail} element={screens.verifyEmail ? <VerifyEmailPage /> : off} />
    <Route path={paths.emailVerified} element={screens.verifyEmail ? <EmailVerifiedPage /> : off} />
    <Route path={paths.forgotPassword} element={screens.passwordReset ? <ForgotPasswordPage /> : off} />
    <Route path={paths.resetCode} element={screens.passwordReset ? <ResetCodePage /> : off} />
    <Route path={paths.resetPassword} element={screens.passwordReset ? <ResetPasswordPage /> : off} />
    <Route path={paths.passwordChanged} element={screens.passwordReset ? <PasswordChangedPage /> : off} />
  </>
)
