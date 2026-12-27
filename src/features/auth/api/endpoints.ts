/**
 * PLACEHOLDERS: replace these with your backend's real paths.
 * This is the only place where auth endpoint paths appear.
 */
export const ENDPOINTS = {
  login: '/auth/login',
  loginOtpVerify: '/auth/login/otp/verify',
  loginOtpResend: '/auth/login/otp/resend',
  google: '/auth/oauth/google',
  apple: '/auth/oauth/apple',
  register: '/auth/register',
  emailVerify: '/auth/email/verify',
  emailResend: '/auth/email/resend',
  passwordForgot: '/auth/password/forgot',
  passwordCodeVerify: '/auth/password/code/verify',
  passwordCodeResend: '/auth/password/code/resend',
  passwordReset: '/auth/password/reset',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  me: '/auth/me',
} as const
