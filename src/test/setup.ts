/**
 * Runs before every test file. Adds the browser features jsdom doesn't have,
 * so the real pages can render, and cleans up after each test.
 */
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

const nothing = () => {}

class NoObserver {
  observe = nothing
  unobserve = nothing
  disconnect = nothing
  takeRecords = () => []
}

// Build tests run without a page, so there is nothing to add.
if (typeof window !== 'undefined') {
  window.scrollTo = nothing
  window.matchMedia = (query) =>
    ({ matches: true, media: query, addEventListener: nothing, removeEventListener: nothing }) as unknown as MediaQueryList
  Element.prototype.scrollIntoView = nothing
  Element.prototype.animate = () => ({ cancel: nothing, finished: Promise.resolve() }) as unknown as Animation
  // No WebGL: the panel falls back to its plain background.
  HTMLCanvasElement.prototype.getContext = () => null
  Object.assign(globalThis, { IntersectionObserver: NoObserver, ResizeObserver: NoObserver })

  afterEach(cleanup)
}
