import {
  ApiError,
  authedRequest,
  endSession,
  onSessionExpired,
  request,
  setRefreshHandler,
  startSession,
  unexpectedResponse,
} from '@/shared/api'
import type { AuthApi, Challenge, CodeInput, LoginResult, User } from './types'

/**
 * PLACEHOLDERS: replace these with your backend's real paths.
 * This is the only place where auth endpoint paths appear.
 */
const ENDPOINTS = {
  login: '/auth/login',
  loginOtpVerify: '/auth/login/otp/verify',
  loginOtpResend: '/auth/login/otp/resend',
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

type AuthenticatedBody = { accessToken: string; user: User }
type LoginBody =
  | ({ status: 'authenticated' } & AuthenticatedBody)
  | Exclude<LoginResult, { status: 'authenticated' }>

setRefreshHandler(async () => {
  const body = await request<{ accessToken: string } | undefined>(ENDPOINTS.refresh)
  if (!body?.accessToken) throw unexpectedResponse()
  return body.accessToken
})

function signIn(body: AuthenticatedBody | undefined): User {
  if (!body?.accessToken || !body.user) throw unexpectedResponse()
  startSession(body.accessToken)
  return body.user
}

// ---------------------------------------------------------- error adjustment

/** Shows a refusal under the given field when the server didn't name one itself. */
async function blame<T>(field: string, message: string, request: Promise<T>): Promise<T> {
  try {
    return await request
  } catch (error) {
    if (error instanceof ApiError && error.isRefusal && Object.keys(error.fieldErrors).length === 0) {
      throw new ApiError(error.kind, error.message, { fieldErrors: { [field]: message } })
    }
    throw error
  }
}

const CODE_ERROR = 'That code is incorrect or has expired.'
const verifyCode = <T>(path: string, input: CodeInput) => blame('code', CODE_ERROR, request<T>(path, { body: input }))

/**
 * Password reset must not reveal whether an account exists, even if the
 * backend refuses unknown emails. A refusal is treated as "sent"; the
 * placeholder id then fails at the code step like any wrong code.
 */
async function sendResetCode(path: string, body: unknown, fallbackId: string): Promise<Challenge> {
  try {
    const result = await request<Partial<Challenge> | undefined>(path, { body })
    return { challengeId: result?.challengeId ?? fallbackId }
  } catch (error) {
    if (error instanceof ApiError && error.isRefusal) return { challengeId: fallbackId }
    throw error
  }
}

// ---------------------------------------------------------------------- api

export const httpApi: AuthApi = {
  async login(input) {
    const result = await blame(
      'password',
      'Email or password is incorrect.',
      request<LoginBody>(ENDPOINTS.login, { body: input }),
    )
    if (result?.status === 'authenticated') return { status: 'authenticated', user: signIn(result) }
    if (!result?.challengeId) throw unexpectedResponse()
    return result
  },
  async verifyLoginOtp(input) {
    return signIn(await verifyCode<AuthenticatedBody>(ENDPOINTS.loginOtpVerify, input))
  },
  resendLoginOtp: (input) => request(ENDPOINTS.loginOtpResend, { body: input }),

  register: (input) => request(ENDPOINTS.register, { body: input }),
  verifyEmail: (input) => verifyCode(ENDPOINTS.emailVerify, input),
  resendEmailCode: (input) => request(ENDPOINTS.emailResend, { body: input }),

  forgotPassword: (input) => sendResetCode(ENDPOINTS.passwordForgot, input, 'unknown'),
  async verifyResetCode(input) {
    try {
      return await request<{ resetToken: string }>(ENDPOINTS.passwordCodeVerify, { body: input })
    } catch (error) {
      // Drop the server's wording: it could say that the account doesn't exist.
      if (error instanceof ApiError && error.isRefusal) {
        throw new ApiError(error.kind, CODE_ERROR, { fieldErrors: { code: CODE_ERROR } })
      }
      throw error
    }
  },
  resendResetCode: (input) => sendResetCode(ENDPOINTS.passwordCodeResend, input, input.challengeId),
  resetPassword: (input) => request(ENDPOINTS.passwordReset, { body: input }),

  async restoreSession() {
    try {
      return await authedRequest<User>(ENDPOINTS.me, { method: 'GET' })
    } catch (error) {
      if (error instanceof ApiError && error.kind === 'unauthorized') return null
      throw error
    }
  },
  async logout() {
    try {
      await authedRequest(ENDPOINTS.logout)
    } catch (error) {
      // Already signed out on the server. Anything else means the cookie is still valid.
      if (!(error instanceof ApiError) || error.kind !== 'unauthorized') throw error
    }
    endSession()
  },
  onSessionExpired,
}
