import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Local backend used by the dev and preview servers when BACKEND_URL is not set
const DEFAULT_BACKEND_URL = 'http://127.0.0.1:8000'

// BACKEND_URL must be http(s)://host[:port], without path, query or trailing slash
function backendUrl(value) {
  const url = value || DEFAULT_BACKEND_URL

  if (!/^https?:\/\/[A-Za-z0-9.-]+(:[0-9]{1,5})?$/.test(url)) {
    throw new Error(
      `BACKEND_URL must look like http://host:port (no path or trailing slash), got "${url}"`,
    )
  }

  return url
}

// Local dev server on the documented default port 5173.
// strictPort makes Vite fail instead of silently moving to another port.
export default defineConfig(({ mode }) => {
  // BACKEND_URL from the environment or from .env; the environment wins.
  // It has no VITE_ prefix, so it never reaches the browser bundle.
  const env = loadEnv(mode, process.cwd(), '')
  const target = backendUrl(env.BACKEND_URL)

  // Same paths as nginx/default.conf.template:
  // /api/reports -> /reports
  // /api/health -> /health
  // /api/categories -> /categories
  // /api/territory -> /territory
  const proxy = {
    '^/api/(reports|health|categories|territory)$': {
      target,
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
    },
  }

  return {
    plugins: [react()],
    server: {
      port: 5173,
      strictPort: true,
      proxy,
    },
    preview: {
      port: 5173,
      strictPort: true,
      proxy,
    },
  }
})