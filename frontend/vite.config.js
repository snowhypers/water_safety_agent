import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // This forwards any request starting with /api to your backend
      '/api': {
        target: 'http://localhost:5000', // 👈 Replace with your actual backend URL
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
