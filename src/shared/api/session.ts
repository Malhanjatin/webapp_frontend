import { request, type RequestOptions } from './client'
import { ApiError } from './errors'

// Held in memory only. The refresh token is an httpOnly cookie we never see.
let accessToken: string | null = null
let refreshing: Promise<string> | null = null
/** Bumped on sign-in and sign-out so a late refresh can't overwrite the newer state. */
let sessionEpoch = 0
const expiryListeners = new Set<() => void>()

/** Provided by the auth feature, which owns the refresh endpoint. */
let fetchAccessToken: () => Promise<string> = () =>
  Promise.reject(new Error('No refresh handler: call setRefreshHandler first.'))

export function setRefreshHandler(handler: () => Promise<string>) {
  fetchAccessToken = handler
}

export function startSession(token: string) {
  sessionEpoch++
  accessToken = token
}

export function endSession() {
  sessionEpoch++
  accessToken = null
}

/** Called when a session can no longer be refreshed. Returns an unsubscribe function. */
export function onSessionExpired(listener: () => void): () => void {
  expiryListeners.add(listener)
  return () => expiryListeners.delete(listener)
}

/** Concurrent callers share one request. */
function refresh(): Promise<string> {
  refreshing ??= (async () => {
    const epoch = sessionEpoch
    try {
      const token = await fetchAccessToken()
      if (epoch === sessionEpoch) accessToken = token
      return token
    } catch (error) {
      if (epoch === sessionEpoch && error instanceof ApiError && error.kind === 'unauthorized') {
        endSession()
        expiryListeners.forEach((listener) => listener())
      }
      throw error
    } finally {
      refreshing = null
    }
  })()
  return refreshing
}

/** Sends the access token and, on a 401, refreshes it once and retries. */
export async function authedRequest<T>(
  path: string,
  options: Omit<RequestOptions, 'token'> = {},
): Promise<T> {
  const token = accessToken ?? (await refresh())
  try {
    return await request<T>(path, { ...options, token })
  } catch (error) {
    if (!(error instanceof ApiError) || error.kind !== 'unauthorized') throw error
    // Another request may already have replaced the token this one used.
    const fresh = accessToken && accessToken !== token ? accessToken : await refresh()
    return request<T>(path, { ...options, token: fresh })
  }
}
