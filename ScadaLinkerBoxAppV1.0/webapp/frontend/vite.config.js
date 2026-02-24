import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Resolve certificate paths
const certPath = path.resolve(__dirname, './certs/scada-linker.app.pem')
const keyPath = path.resolve(__dirname, './certs/scada-linker.app-key.pem')

// Check if certificates exist
const hasSSL = fs.existsSync(certPath) && fs.existsSync(keyPath)

if (!hasSSL) {
  console.warn('SSL certificates not found. Run: mkcert -cert-file certs/scada-linker.app.pem -key-file certs/scada-linker.app-key.pem scada-linker.app api.scada-linker.app localhost 127.0.0.1')
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 8081,
    host: '0.0.0.0', // accept localhost and scada-linker.app
    strictPort: false, // if 8081 in use, use next free port (e.g. 8082)
    // Enable HTTPS with mkcert certificates
    https: hasSSL ? {
      cert: fs.readFileSync(certPath),
      key: fs.readFileSync(keyPath)
    } : false,
    hmr: {
      host: 'localhost',
      protocol: 'ws',
      port: 8081
    },
    // Local dev: proxy API to port 5000
    proxy: {
      '/auth': { target: 'http://localhost:5000', changeOrigin: true, secure: false, ws: true },
      '/users': { target: 'http://localhost:5000', changeOrigin: true, secure: false, ws: true },
      '/roles': { target: 'http://localhost:5000', changeOrigin: true, secure: false, ws: true },
      '/permissions': { target: 'http://localhost:5000', changeOrigin: true, secure: false, ws: true },
      '/settings': { target: 'http://localhost:5000', changeOrigin: true, secure: false, ws: true },
      '/status': { target: 'http://localhost:5000', changeOrigin: true, secure: false, ws: true },
      '/tags': { target: 'http://localhost:5000', changeOrigin: true, secure: false, ws: true },
      '/network': { target: 'http://localhost:5000', changeOrigin: true, secure: false, ws: true },
      '/generate-otp': { target: 'http://localhost:5000', changeOrigin: true, secure: false, ws: true },
      '/activate-license': { target: 'http://localhost:5000', changeOrigin: true, secure: false, ws: true },
      '/insert-data': { target: 'http://localhost:5000', changeOrigin: true, secure: false, ws: true },
      '/mode': { target: 'http://localhost:5000', changeOrigin: true, secure: false, ws: true }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})
