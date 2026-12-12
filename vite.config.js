import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const apiTarget = process.env.VITE_API_TARGET || 'https://project-drf-production.up.railway.app'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: apiTarget, changeOrigin: true, secure: true },
      '/token': { target: apiTarget, changeOrigin: true, secure: true },
      '/refresh-token': { target: apiTarget, changeOrigin: true, secure: true },
      '/verify-token': { target: apiTarget, changeOrigin: true, secure: true },
      '/media': { target: apiTarget, changeOrigin: true, secure: true },
    },
  },
})
