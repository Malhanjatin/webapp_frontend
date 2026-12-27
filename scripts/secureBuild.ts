/**
 * Vite plugin that stops an unsafe production build. It exists so a wrong setting
 * is caught here, not after the site is public. It does nothing in development.
 */
import type { Plugin } from 'vite'

const MOCK_FILE = /\/mock\.tsx?$/

/**
 * Creates the plugin. Add it to `plugins` in vite.config.ts.
 *
 * @returns A plugin that makes `vite build` fail, with the reason, when a rule is broken.
 */
export function secureBuild(): Plugin {
  return {
    name: 'secure-build',
    apply: 'build',

    // Attack: a public site with the mock on accepts almost any password.
    configResolved({ env }) {
      if (env.VITE_USE_MOCK === 'true') {
        throw new Error('VITE_USE_MOCK is on. The mock must never be in a production build: remove it or set it to false.')
      }
    },

    // Second check, on the result: finds mock code however it got in.
    generateBundle(_, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type !== 'chunk') continue
        const mock = Object.entries(file.modules).find(([id, code]) => MOCK_FILE.test(id) && code.renderedLength > 0)
        if (mock) throw new Error(`${file.fileName} contains mock code from ${mock[0]}.`)
      }
    },
  }
}
