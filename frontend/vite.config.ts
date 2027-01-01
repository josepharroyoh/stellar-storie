import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { mapa } from './mapa'

export default defineConfig({
  plugins: [react(), mapa()],
  server: {
    port: 5173,
    proxy: {
      // en dev, fetch('/api/...') se reenvía a tu backend local
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
