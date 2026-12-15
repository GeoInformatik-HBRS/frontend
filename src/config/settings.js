// Frontend application settings.
//
// The browser always calls the backend on the same origin under /api. The Vite
// dev server (vite.config.js) and the Nginx container (nginx/default.conf.template)
// forward /api/... to the backend set by BACKEND_URL, so no backend address is
// built into the JavaScript bundle.
export const API_BASE_URL = '/api'
