import { env } from '@/config/env'
import { httpApi } from './http'
import { createMockApi } from './mock'
import type { AuthApi } from './types'

export const authApi: AuthApi = env.useMock ? createMockApi() : httpApi

export * from './types'
