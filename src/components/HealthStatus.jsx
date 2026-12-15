import { useState } from 'react'
import { API_BASE_URL } from '../config/settings'

function HealthStatus() {
  const [status, setStatus] = useState('Noch nicht geprüft')

  async function checkBackend() {
    setStatus('Verbindung wird geprüft ...')

    try {
      const response = await fetch(API_BASE_URL + '/health')

      if (!response.ok) {
        throw new Error('HTTP-Anfrage fehlgeschlagen')
      }

      const data = await response.json()

      if (data.status !== 'ok') {
        throw new Error('Unerwartete Antwort')
      }

      setStatus('Backend erreichbar')
    } catch (error) {
      setStatus('Backend nicht erreichbar')
      console.error(error)
    }
  }

  return (
    <div className="health-status">
      <button
        type="button"
        className="health-status__button"
        onClick={checkBackend}
      >
        Backend prüfen
      </button>

      <p className="health-status__text">
        {status}
      </p>
    </div>
  )
}

export default HealthStatus