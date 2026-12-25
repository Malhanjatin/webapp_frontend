import { Navigate, Route } from 'react-router-dom'
import { paths } from '@/shared/paths'
import { EmailVerifiedPage, PasswordChangedPage } from './pages/DonePages'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { LoginPage } from './pages/LoginPage'
import { LoginOtpPage, ResetCodePage, VerifyEmailPage } from './pages/OtpPages'
import { RegisterPage } from './pages/RegisterPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'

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
