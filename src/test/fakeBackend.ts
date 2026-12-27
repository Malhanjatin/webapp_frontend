/**
 * Stands in for the backend in tests. It answers fetch() the way the real login,
 * refresh, logout and me endpoints do, so tests run the app's real request code.
 */
import { vi } from 'vitest'

export const USER = { id: 'u1', name: 'Asha Rao', email: 'asha@example.com', role: 'admin' }
export const PASSWORD = 'correct-horse-battery'

/** Builds a JSON response. 204 has no body, as in the real backend. */
const reply = (status: number, body?: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status })

const unauthorized = () => reply(401, { error: { code: 'unauthorized', message: 'Email or password is incorrect.' } })

/**
 * Replaces fetch() for the current test.
 *
 * @returns Controls for the server's state, and the list of calls it received.
 */
export function startFakeBackend() {
  let count = 0
  const backend = {
    /** Whether the browser holds a valid refresh cookie. JavaScript in the app can't see it. */
    cookie: false,
    /** The only access token the server accepts. */
    validToken: '',
    user: USER,
    /** Every request as "METHOD /path". */
    calls: [] as string[],
    /** Set to answer a path differently, for failure tests. */
    override: {} as Record<string, () => Response | Promise<Response>>,
    countOf: (call: string) => backend.calls.filter((made) => made === call).length,
    issueToken: () => (backend.validToken = `access-token-${++count}`),
  }

  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const path = url.replace('/v1', '')
    backend.calls.push(`${init.method} ${path}`)
    const special = backend.override[path]
    if (special) return special()

    const sent = new Headers(init.headers).get('Authorization')
    const signedIn = backend.cookie && sent === `Bearer ${backend.validToken}`
    const session = () => reply(200, { accessToken: backend.issueToken(), expiresIn: 900, user: backend.user })

    switch (path) {
      case '/auth/login': {
        const input = JSON.parse(String(init.body)) as { email: string; password: string }
        if (input.email !== USER.email || input.password !== PASSWORD) return unauthorized()
        backend.cookie = true
        return session()
      }
      case '/auth/refresh':
        return backend.cookie ? session() : unauthorized()
      case '/auth/logout':
        backend.cookie = false
        return reply(204)
      case '/auth/me':
        return signedIn ? reply(200, { user: backend.user }) : unauthorized()
      default:
        return reply(404, { error: { code: 'not_found', message: 'Route not found' } })
    }
  })
  return backend
}

export type FakeBackend = ReturnType<typeof startFakeBackend>
