/** The one kind of error the pages have to handle. */

export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'rate_limit'
  | 'server'
  | 'unauthorized'
  /** The server understood the request and refused it (other 4xx). */
  | 'rejected'

interface ApiErrorOptions {
  fieldErrors?: Record<string, string>
  /** Seconds to wait before trying again. Set for rate_limit. */
  retryAfter?: number
}

/** A failed request. The message is written for the user; `kind` tells the code what happened. */
export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly fieldErrors: Record<string, string>
  readonly retryAfter: number

  constructor(kind: ApiErrorKind, message: string, options: ApiErrorOptions = {}) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.fieldErrors = options.fieldErrors ?? {}
    this.retryAfter = options.retryAfter ?? 0
  }

  /** True when the input was refused, as opposed to the request not getting through. */
  get isRefusal(): boolean {
    return this.kind === 'unauthorized' || this.kind === 'rejected'
  }
}

/**
 * Makes any failure safe to show. An unexpected one goes to the console, and the user sees a general
 * message.
 *
 * @param error - Whatever was thrown.
 * @returns An ApiError, whose message may be shown.
 */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  console.error(error)
  return new ApiError('server', 'Something went wrong. Please try again.')
}
