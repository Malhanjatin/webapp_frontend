import { USE_MOCK } from '@/shared/api'
import { httpApi } from './http'
import { createMockApi } from './mock'
import type { AuthApi } from './types'

export const authApi: AuthApi = USE_MOCK ? createMockApi() : httpApi

export * from './types'
