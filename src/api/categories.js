import { API_BASE_URL } from '../config/settings'

export async function fetchCategories({ signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/categories`, {
    headers: {
      Accept: 'application/json',
    },
    signal,
  })

  if (!response.ok) {
    throw new Error('Kategorien konnten nicht geladen werden.')
  }

  const data = await response.json()

  if (
    !Array.isArray(data) ||
    data.some(
      (category) =>
        typeof category?.id !== 'string' ||
        typeof category?.label !== 'string'
    )
  ) {
    throw new Error('Ungültige Antwort der Kategorien-API.')
  }

  return data
}