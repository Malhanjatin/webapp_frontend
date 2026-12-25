/** Every URL in the app. Link and navigate with these, not with string literals. */
export const paths = {
  home: '/',

  login: '/login',
  loginOtp: '/login/otp',
  register: '/register',
  signup: '/signup',
  verifyEmail: '/verify-email',
  emailVerified: '/verify-email/done',
  forgotPassword: '/forgot-password',
  resetCode: '/forgot-password/code',
  resetPassword: '/reset-password',
  passwordChanged: '/reset-password/done',
} as const
