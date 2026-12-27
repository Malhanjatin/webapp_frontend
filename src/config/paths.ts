/** Every URL in the app. Link and navigate with these, not with string literals. */
export const paths = {
  /** The public website. */
  home: '/',
  // Sections of the website. Each opens the website at the element whose id is the path without "/".
  product: '/product',
  features: '/features',
  pricing: '/pricing',
  howItWorks: '/how-it-works',

  dashboard: '/dashboard',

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

export const sectionPaths: string[] = [paths.product, paths.features, paths.pricing, paths.howItWorks]
