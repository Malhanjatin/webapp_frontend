/**
 * Sends every request to the backend. It exists so timeouts, errors and the API address are handled
 * once.
 */
import { env } from '@/config/env'
import { ApiError } from './errors'

const TIMEOUT_MS = 15_000
const DEFAULT_RETRY_AFTER_S = 30

/** Full address of an endpoint, for the rare case where the browser has to open it. */
export const apiUrl = (path: string) => env.apiBaseUrl + path

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  token?: string | null
}

/**
 * Sends one request. For endpoints that need no access token; use authedRequest for everything else.
 *
 * @param path - Path below the API address, such as "/auth/login".
 * @param options - Method (POST by default), JSON body and access token.
 * @returns The JSON body, or undefined for an empty response.
 * @throws ApiError for every kind of failure.
 */
export async function request<T>(path: string, { method = 'POST', body, token }: RequestOptions = {}): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  let response: Response
  let text: string
  try {
    const headers: Record<string, string> = { Accept: 'application/json' }
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    if (token) headers.Authorization = `Bearer ${token}`
    response = await fetch(apiUrl(path), {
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

/** The error for a response that isn't in the agreed form. */
export function unexpectedResponse(): ApiError {
  return new ApiError('server', 'The server sent an unexpected response. Please try again later.')
}

/**
 * Turns a failed response into an ApiError. Body: { error: { code, message, requestId } }. For
 * validation errors the message lists the fields: "email: Invalid input; password: Too short".
 *
 * Attack: a server message containing HTML. It stays a string, and React shows strings as plain text.
 */
function errorFrom(response: Response, data: unknown): ApiError {
  const { status } = response
  const body = isRecord(data) && isRecord(data.error) ? data.error : {}
  const text = typeof body.message === 'string' ? body.message : undefined

  if (status === 429) {
    return new ApiError('rate_limit', 'Too many attempts. Please wait a moment before trying again.', {
      retryAfter: parseRetryAfter(response.headers.get('Retry-After')),
    })
  }
  if (status >= 500) {
    return new ApiError('server', 'Something went wrong on our side. Please try again shortly.')
  }
  if (status === 404 && text === 'Route not found') {
    // The endpoint itself is missing. Don't let callers mistake it for a refused input.
    console.error(`The backend has no route for ${response.url}`)
    return new ApiError('server', 'This isn’t available yet. Please try again later.')
  }

  return new ApiError(
    status === 401 ? 'unauthorized' : 'rejected',
    text ?? 'That request couldn’t be completed. Please try again.',
    { fieldErrors: body.code === 'validation_error' && text ? parseFieldErrors(text) : {} },
  )
}

/** Splits "email: text; password: text" into one message per field. */
function parseFieldErrors(message: string): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const part of message.split('; ')) {
    const [, field, text] = /^(\w+): (.+)$/.exec(part) ?? []
    if (field && text) errors[field] ??= text
  }
  return errors
}

/** Whether a value is an object whose fields can be read. */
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
