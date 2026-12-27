/**
 * The auth API for the real backend. It exists to turn the server's responses into what the pages
 * expect, so a change on the server needs a change only here.
 */
import {
  ApiError,
  apiUrl,
  authedRequest,
  endSession,
  onSessionExpired,
  request,
  setRefreshHandler,
  startSession,
  unexpectedResponse,
} from '@/shared/api'
import { ENDPOINTS } from './endpoints'
import type { AuthApi, Challenge, CodeInput, LoginResult, User } from './types'

type AuthenticatedBody = { accessToken: string; user: User }
type LoginBody =
  | ({ status: 'authenticated' } & AuthenticatedBody)
  | Exclude<LoginResult, { status: 'authenticated' }>

setRefreshHandler(async () => {
  const body = await request<{ accessToken: string } | undefined>(ENDPOINTS.refresh)
  if (!body?.accessToken) throw unexpectedResponse()
  return body.accessToken
})

/**
 * Reads { user } from a response. The pages rely on these fields, so a missing one is an error here.
 *
 * The role is left out on purpose. The backend checks it on every request; hiding a button in the
 * browser protects nothing.
 *
 * @param body - The response body.
 * @returns The user.
 * @throws ApiError if a field is missing.
 */
function readUser(body: { user?: Partial<User> } | undefined): User {
  const { id, name, email } = body?.user ?? {}
  if (!id || !name || !email) throw unexpectedResponse()
  return { id, name, email }
}

/**
 * Starts the session from a successful sign-in.
 *
 * @param body - Response with the access token and the user.
 * @returns The user. The token stays in shared/api/session.ts.
 * @throws ApiError if either is missing.
 */
function signIn(body: AuthenticatedBody | undefined): User {
  const user = readUser(body)
  if (!body?.accessToken) throw unexpectedResponse()
  startSession(body.accessToken)
  return user
}

// ---------------------------------------------------------- error adjustment

/**
 * Shows a refusal under the given field when the server didn't name one itself.
 *
 * @param field - Name of the form field.
 * @param message - Text to show there.
 * @param request - The request that may be refused.
 * @returns The result of the request.
 */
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
/** Sends a code to an endpoint. A refusal appears under the code boxes. */
const verifyCode = <T>(path: string, input: CodeInput) => blame('code', CODE_ERROR, request<T>(path, { body: input }))

/**
 * Asks for a password reset code.
 *
 * Attack: finding out who has an account. A refusal is treated as "sent"; the placeholder id then
 * fails at the code step like any wrong code.
 *
 * @param path - Endpoint path.
 * @param body - What to send.
 * @param fallbackId - The id to continue with after a refusal.
 * @returns The challenge for the code step.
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

/** The real backend. What each method does and returns is described on AuthApi in types.ts. */
export const httpApi: AuthApi = {
  async login(input) {
    const result = await blame(
      'password',
      'Email or password is incorrect.',
      request<LoginBody>(ENDPOINTS.login, { body: input }),
    )
    if (result && 'accessToken' in result) return { status: 'authenticated', user: signIn(result) }
    if (!result?.challengeId) throw unexpectedResponse()
    return result
  },
  async verifyLoginOtp(input) {
    return signIn(await verifyCode<AuthenticatedBody>(ENDPOINTS.loginOtpVerify, input))
  },
  resendLoginOtp: (input) => request(ENDPOINTS.loginOtpResend, { body: input }),

  signInWith(provider) {
    // A page load, not a fetch: the provider has to show its own sign-in page.
    // The backend returns to "/dashboard" with the refresh cookie set, and RequireAuth
    // restores the session from it.
    window.location.assign(apiUrl(ENDPOINTS[provider]))
    return new Promise(() => {})
  },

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
      return readUser(await authedRequest<{ user: User }>(ENDPOINTS.me, { method: 'GET' }))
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
  forgetSession: endSession,
  onSessionExpired,
}
