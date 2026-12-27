/**
 * Picks the real backend or the mock. Pages import authApi from here and don't know which one they
 * use.
 */
import { env } from '@/config/env'
import { httpApi } from './http'
import { createMockApi } from './mock'
import type { AuthApi } from './types'

export const authApi: AuthApi = env.useMock ? createMockApi() : httpApi

export * from './types'
