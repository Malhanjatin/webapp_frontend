/** Settings from the .env files. Nothing else reads import.meta.env. */
export const env = {
  /** true: every feature with a mock uses it instead of the backend. */
  useMock: import.meta.env.VITE_USE_MOCK === 'true',
  /** Prefix of every request, without a trailing slash. */
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL || '/v1').replace(/\/+$/, ''),
} as const
