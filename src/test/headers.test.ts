// @vitest-environment node
/** The headers hosting must send. How pages behave with them was checked in a browser. */
import { expect, it } from 'vitest'
import securityDoc from '../../docs/SECURITY.md?raw'
import { securityHeaders } from '../../scripts/securityHeaders'

/** The Content-Security-Policy for an API address. */
const policy = (api?: string) => securityHeaders(api)['Content-Security-Policy']

it('blocks inline scripts, eval and framing', () => {
  expect(policy()).toContain("script-src 'self';")
  expect(policy()).toContain("frame-ancestors 'none'")
  expect(policy()).not.toMatch(/unsafe|\*/)
})

it('allows requests only to our own API', () => {
  expect(policy('/v1')).toContain("connect-src 'self';")
  expect(policy('https://api.example.com/v1')).toContain("connect-src 'self' https://api.example.com;")
})

it('matches the values that docs/SECURITY.md tells hosts to send', () => {
  for (const [name, value] of Object.entries(securityHeaders())) expect(securityDoc).toContain(`${name}: ${value}`)
})
