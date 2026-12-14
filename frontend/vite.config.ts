import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    server: env.DEV_API_TARGET ? { proxy: { '/api': { target: env.DEV_API_TARGET, changeOrigin: true } } } : undefined,
  }
})
