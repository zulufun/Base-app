import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    watch: {
      usePolling: true, // required for hot-reload inside Docker on Windows/Mac
    },
    proxy: {
      '/api': {
        // Set BE_URL=http://be:8000 when running in Docker Compose
        target: process.env.BE_URL ?? 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
