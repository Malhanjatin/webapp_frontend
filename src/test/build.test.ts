// @vitest-environment node
/** Runs real production builds, without writing files, to check that unsafe ones fail. */
import { build, type Rollup } from 'vite'
import { describe, expect, it, vi } from 'vitest'

/**
 * Builds the app with the given VITE_ settings.
 *
 * @param settings - Environment variables for this build.
 * @returns The files the build would publish.
 */
async function buildWith(settings: Record<string, string>) {
  vi.unstubAllEnvs()
  vi.stubEnv('NODE_ENV', 'production')
  for (const [name, value] of Object.entries(settings)) vi.stubEnv(name, value)
  const result = (await build({ logLevel: 'silent', build: { write: false } })) as Rollup.RollupOutput
  return result.output
}

const codeOf = (files: Rollup.RollupOutput['output']) =>
  files.map((file) => (file.type === 'chunk' ? file.code : String(file.source))).join('\n')

describe('production build', { timeout: 30_000 }, () => {
  it('fails when the mock is on', async () => {
    await expect(buildWith({ VITE_USE_MOCK: 'true' })).rejects.toThrow('VITE_USE_MOCK is on')
  })

  it('contains no mock code', async () => {
    const code = codeOf(await buildWith({}))
    expect(code).toContain('/auth/login')
    for (const trace of ['wrongpass', 'otp@x.com', 'mock-challenge']) expect(code).not.toContain(trace)
  })
})
