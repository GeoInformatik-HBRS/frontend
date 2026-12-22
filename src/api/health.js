import { API_BASE_URL } from '../config/settings'

const HEALTH_TIMEOUT_MS = 5000

export async function checkBackendHealth() {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => {
    controller.abort()
  }, HEALTH_TIMEOUT_MS)

  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
    })

    if (!response.ok) {
      return false
    }

    const data = await response.json()

    return data?.status === 'ok'
  } catch {
    return false
  } finally {
    clearTimeout(timeoutId)
  }
}