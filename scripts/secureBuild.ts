/**
 * Vite plugin that stops an unsafe production build. It exists so a wrong setting
 * is caught here, not after the site is public. It does nothing in development.
 */
import type { Plugin } from 'vite'

const MOCK_FILE = /\/mock\.tsx?$/

/**
 * Whether requests to this address are encrypted. A path such as "/v1" is on the
 * site's own address, so it uses the site's https. "//host" is another site, not a path.
 *
 * @param address - The value of VITE_API_BASE_URL.
 */
function isSafeApiAddress(address: string): boolean {
  if (/^\/(?![/\\])/.test(address)) return true
  return URL.canParse(address) && new URL(address).protocol === 'https:'
}

/**
 * Creates the plugin. Add it to `plugins` in vite.config.ts.
 *
 * @returns A plugin that makes `vite build` fail, with the reason, when a rule is broken.
 */
export function secureBuild(): Plugin {
  return {
    name: 'secure-build',
    apply: 'build',
    enforce: 'post',

    configResolved({ env }) {
      // Attack: a public site with the mock on accepts almost any password.
      if (env.VITE_USE_MOCK === 'true') {
        throw new Error('VITE_USE_MOCK is on. The mock must never be in a production build: remove it or set it to false.')
      }

      // Attack: over plain http, others on the network can read passwords and tokens.
      const address: string = env.VITE_API_BASE_URL || '/v1'
      if (!isSafeApiAddress(address)) {
        throw new Error(`VITE_API_BASE_URL is "${address}". It must start with https://, or be a path such as /v1.`)
      }
    },

    // Checks the result, so a problem is found however it got in.
    generateBundle(_, bundle) {
      for (const file of Object.values(bundle)) {
        // Attack: a source map gives anyone our full source, with comments, to look for weak spots.
        if (file.fileName.endsWith('.map') || (file.type === 'chunk' && file.map)) {
          throw new Error(`${file.fileName} would publish a source map. Remove build.sourcemap.`)
        }
        if (file.type !== 'chunk') continue
        const mock = Object.entries(file.modules).find(([id, code]) => MOCK_FILE.test(id) && code.renderedLength > 0)
        if (mock) throw new Error(`${file.fileName} contains mock code from ${mock[0]}.`)
      }
    },
  }
}
