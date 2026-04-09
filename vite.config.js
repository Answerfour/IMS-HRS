import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/api': {  // 1. INTERCEPTOR: Catch any request that starts with '/api'
        target: 'http://192.168.137.2:8896',  // 2. DESTINATION: Where to send it
        changeOrigin: true,  // 3. HEADER TRICK: Pretend request comes from target
        rewrite: (path) => path  // 4. NO CHANGE: Keep the path exactly as is
      },
      '/live': {
        target: 'http://192.168.137.2:8080',
        changeOrigin: true,
        rewrite: (path) => path
      }
    }
  }
})
