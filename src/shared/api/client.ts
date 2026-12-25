import { ApiError } from './errors'

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')
const TIMEOUT_MS = 15_000
const DEFAULT_RETRY_AFTER_S = 30

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  token?: string | null
}

// ---------------------------------------------------------------- transport

/** For endpoints that need no access token. Use authedRequest for everything else. */
export async function request<T>(path: string, { method = 'POST', body, token }: RequestOptions = {}): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  let response: Response
  let text: string
  try {
    const headers: Record<string, string> = { Accept: 'application/json' }
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    if (token) headers.Authorization = `Bearer ${token}`
    response = await fetch(BASE_URL + path, {
      method,
      headers,
      credentials: 'include',
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })
    // Read inside the try so the timeout also covers a stalled body.
    text = await response.text()
  } catch {
    throw controller.signal.aborted
      ? new ApiError('timeout', 'The server took too long to respond. Please try again.')
      : new ApiError('network', 'We can’t reach the server. Check your connection and try again.')
  } finally {
    clearTimeout(timer)
  }

  let data: unknown
  let isJson = true
  try {
    data = text ? JSON.parse(text) : undefined
  } catch {
    isJson = false
  }

  if (!response.ok) throw errorFrom(response, data)
  if (!isJson) throw unexpectedResponse()
  return data as T
}

export function unexpectedResponse(): ApiError {
  return new ApiError('server', 'The server sent an unexpected response. Please try again later.')
}

/** Expected error body: { message?: string, errors?: { [field]: string | string[] } } */
function errorFrom(response: Response, data: unknown): ApiError {
  const { status } = response
  if (status === 429) {
    return new ApiError('rate_limit', 'Too many attempts. Please wait a moment before trying again.', {
      retryAfter: parseRetryAfter(response.headers.get('Retry-After')),
    })
  }
  if (status >= 500) {
    return new ApiError('server', 'Something went wrong on our side. Please try again shortly.')
  }

  const body = isRecord(data) ? data : {}
  const fieldErrors: Record<string, string> = {}
  if (isRecord(body.errors)) {
    for (const [field, value] of Object.entries(body.errors)) {
      const first: unknown = Array.isArray(value) ? value[0] : value
      if (typeof first === 'string') fieldErrors[field] = first
    }
  }
  const message =
    typeof body.message === 'string' ? body.message : 'That request couldn’t be completed. Please try again.'
  return new ApiError(status === 401 ? 'unauthorized' : 'rejected', message, { fieldErrors })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Retry-After is either a number of seconds or an HTTP date. */
function parseRetryAfter(header: string | null): number {
  if (!header) return DEFAULT_RETRY_AFTER_S
  const seconds = /^\s*\d+\s*$/.test(header)
    ? Number(header)
    : Math.ceil((Date.parse(header) - Date.now()) / 1000)
  return Number.isFinite(seconds) ? Math.max(1, seconds) : DEFAULT_RETRY_AFTER_S
}

// ------------------------------------------------------------------ session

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
