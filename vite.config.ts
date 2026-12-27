import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Keep in step with "paths" in tsconfig.json.
  resolve: { alias: { '@': '/src' } },
  server: {
    proxy: {
      // The backend. Requests keep the /v1 prefix.
      '/v1': { target: 'http://localhost:8001', changeOrigin: true },
    },
  },
})
