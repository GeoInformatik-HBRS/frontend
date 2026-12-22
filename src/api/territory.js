import { API_BASE_URL } from '../config/settings'

export async function getTerritory(signal) {
  const response = await fetch(API_BASE_URL + '/territory', {
    method: 'GET',
    signal,
  })

  if (!response.ok) {
    throw new Error(
      'Die Grenzen von Sankt Augustin konnten nicht geladen werden.'
    )
  }

  return response.json()
}