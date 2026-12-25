/** Every feature picks its mock or real API with this one switch. */
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export * from './client'
export * from './errors'
