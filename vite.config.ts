/**
 * Settings for the development server, the build and the tests. It exists to join the plugins that
 * check the build and to pass API requests on to the backend during development.
 */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { secureBuild } from './scripts/secureBuild'
import { previewWithSecurityHeaders } from './scripts/securityHeaders'

export default defineConfig({
  plugins: [react(), secureBuild(), previewWithSecurityHeaders()],
  // Keep in step with "paths" in tsconfig.json.
  resolve: { alias: { '@': '/src' } },
  build: { sourcemap: false },
  test: {
    environment: 'jsdom',
    setupFiles: 'src/test/setup.ts',
    restoreMocks: true,
    unstubGlobals: true,
  },
  server: {
    proxy: {
      // The backend. Requests keep the /v1 prefix.
      '/v1': { target: 'http://localhost:8001', changeOrigin: true },
    },
  },
})
