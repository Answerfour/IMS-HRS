import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/api': {
        target: 'http://192.168.137.2:8896',
        changeOrigin: true,
        rewrite: (path) => path
      },
      '/live': {
        target: 'http://192.168.137.2:8080',
        changeOrigin: true,
        rewrite: (path) => path
      }
    }
  }
})
