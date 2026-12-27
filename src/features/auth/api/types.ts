/** What the auth pages need from a backend. The real API and the mock both follow it. */

export interface User {
  id: string
  email: string
  name: string
}

export type SocialProvider = 'google' | 'apple'

/** Identifies a one-time code that has been sent. */
export interface Challenge {
  challengeId: string
}

export interface CodeInput extends Challenge {
  code: string
}

export type LoginResult =
  | { status: 'authenticated'; user: User }
  | { status: 'otp_required'; challengeId: string }
  | { status: 'unverified'; challengeId: string }

/**
 * Everything the UI needs from a backend. Every method rejects with ApiError.
 * Access tokens never leave the implementation.
 */
export interface AuthApi {
  login(input: { email: string; password: string }): Promise<LoginResult>
  verifyLoginOtp(input: CodeInput): Promise<User>
  resendLoginOtp(input: Challenge): Promise<Challenge>

  /**
   * With the real backend this leaves the app for the provider's page and never
   * resolves; the user comes back through a redirect. The mock signs in directly.
   */
  signInWith(provider: SocialProvider): Promise<User>

  register(input: { name: string; email: string; password: string }): Promise<Challenge>
  verifyEmail(input: CodeInput): Promise<void>
  resendEmailCode(input: Challenge): Promise<Challenge>

  /** Resolves the same way whether or not the account exists. */
  forgotPassword(input: { email: string }): Promise<Challenge>
  verifyResetCode(input: CodeInput): Promise<{ resetToken: string }>
  resendResetCode(input: Challenge): Promise<Challenge>
  resetPassword(input: { resetToken: string; password: string }): Promise<void>

  /** Resolves to null when there is no session to restore. */
  restoreSession(): Promise<User | null>
  logout(): Promise<void>
  /** Drops what this tab holds, without a request. For when another tab signed in or out. */
  forgetSession(): void
  /** Called when a session can no longer be refreshed. Returns an unsubscribe function. */
  onSessionExpired(listener: () => void): () => void
}
