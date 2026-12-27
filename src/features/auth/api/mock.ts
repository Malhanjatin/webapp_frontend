/**
 * A fake backend for development, so screens can be built before their endpoints exist. Builds never
 * contain it; see scripts/secureBuild.ts.
 */
import { ApiError } from '@/shared/api'
import type { AuthApi, CodeInput, User } from './types'

const VALID_CODE = '123456'
const LATENCY_MS = 700

/**
 * Creates an in-memory stand-in for the backend. State is lost on reload, session included. See the
 * README for the special email addresses and passwords.
 *
 * @returns The same interface as the real backend.
 */
export function createMockApi(): AuthApi {
  const names = new Map<string, string>()
  const unverified = new Set(['new@x.com'])
  const challenges = new Map<string, string>()
  const resetTokens = new Set<string>()
  let session: User | null = null
  let nextId = 1

  const wait = () => new Promise<void>((resolve) => setTimeout(resolve, LATENCY_MS))

  /** Remembers which email a new code belongs to, and returns the code's id. */
  const issueChallenge = (email: string) => {
    const challengeId = `mock-challenge-${nextId++}`
    challenges.set(challengeId, email)
    return { challengeId }
  }

  /** Makes this email the signed-in user and returns it. */
  const signIn = (email: string): User => {
    session = { id: `mock-${email}`, email, name: names.get(email) ?? email.split('@')[0] ?? email }
    return session
  }

  /** Checks a code and uses it up. Returns the email it was sent to, or throws ApiError. */
  const redeem = async ({ challengeId, code }: CodeInput): Promise<string> => {
    await wait()
    const email = challenges.get(challengeId)
    if (!email || code !== VALID_CODE) {
      throw new ApiError('rejected', 'Invalid code', {
        fieldErrors: { code: 'That code is incorrect or has expired.' },
      })
    }
    challenges.delete(challengeId)
    return email
  }

  /** Replaces a code request with a new one and returns its id. */
  const resend = async ({ challengeId }: { challengeId: string }) => {
    await wait()
    const email = challenges.get(challengeId)
    if (!email) throw new ApiError('rejected', 'This request has expired. Please start again.')
    challenges.delete(challengeId)
    return issueChallenge(email)
  }

  return {
    async login({ email: rawEmail, password }) {
      await wait()
      const email = rawEmail.toLowerCase()
      if (password === 'wrongpass') {
        throw new ApiError('unauthorized', 'Invalid credentials', {
          fieldErrors: { password: 'Email or password is incorrect.' },
        })
      }
      if (unverified.has(email)) return { status: 'unverified', ...issueChallenge(email) }
      if (email === 'otp@x.com') return { status: 'otp_required', ...issueChallenge(email) }
      return { status: 'authenticated', user: signIn(email) }
    },
    async verifyLoginOtp(input) {
      return signIn(await redeem(input))
    },
    resendLoginOtp: resend,

    async signInWith(provider) {
      await wait()
      return signIn(`${provider}.user@x.com`)
    },

    async register({ name, email: rawEmail }) {
      await wait()
      const email = rawEmail.toLowerCase()
      if (email === 'taken@x.com') {
        throw new ApiError('rejected', 'Email taken', {
          fieldErrors: { email: 'An account with this email already exists.' },
        })
      }
      names.set(email, name)
      unverified.add(email)
      return issueChallenge(email)
    },
    async verifyEmail(input) {
      unverified.delete(await redeem(input))
    },
    resendEmailCode: resend,

    async forgotPassword({ email }) {
      await wait()
      return issueChallenge(email.toLowerCase())
    },
    async verifyResetCode(input) {
      await redeem(input)
      const resetToken = `mock-reset-${nextId++}`
      resetTokens.add(resetToken)
      return { resetToken }
    },
    resendResetCode: resend,
    async resetPassword({ resetToken }) {
      await wait()
      if (!resetTokens.delete(resetToken)) {
        throw new ApiError('rejected', 'This reset link has expired. Please start again.')
      }
    },

    async restoreSession() {
      return session
    },
    async logout() {
      await wait()
      session = null
    },
    forgetSession() {
      session = null
    },
    onSessionExpired: () => () => {},
  }
}
