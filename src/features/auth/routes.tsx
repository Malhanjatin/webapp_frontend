import { Navigate, Route } from 'react-router-dom'
import { paths } from '@/config/paths'
import { EmailVerifiedPage } from './pages/EmailVerifiedPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { LoginOtpPage } from './pages/LoginOtpPage'
import { LoginPage } from './pages/LoginPage'
import { PasswordChangedPage } from './pages/PasswordChangedPage'
import { RegisterPage } from './pages/RegisterPage'
import { ResetCodePage } from './pages/ResetCodePage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { VerifyEmailPage } from './pages/VerifyEmailPage'

export const authRoutes = (
  <>
    <Route path={paths.login} element={<LoginPage />} />
    <Route path={paths.loginOtp} element={<LoginOtpPage />} />
    <Route path={paths.register} element={<RegisterPage />} />
    <Route path={paths.signup} element={<Navigate to={paths.register} replace />} />
    <Route path={paths.verifyEmail} element={<VerifyEmailPage />} />
    <Route path={paths.emailVerified} element={<EmailVerifiedPage />} />
    <Route path={paths.forgotPassword} element={<ForgotPasswordPage />} />
    <Route path={paths.resetCode} element={<ResetCodePage />} />
    <Route path={paths.resetPassword} element={<ResetPasswordPage />} />
    <Route path={paths.passwordChanged} element={<PasswordChangedPage />} />
  </>
)
