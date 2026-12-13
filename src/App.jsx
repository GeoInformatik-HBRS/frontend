
import HealthStatus from "./components/HealthStatus"
import CategoryForm from './components/CategoryForm'
import { submitReport } from './api/reports'
import { useState } from "react"

function App() {
  const [status, setStatus] = useState('idle')
  const [errorMessage, setErrorMessage] = useState('')
  async function handleCategorySubmit(report) {
    try {
      setErrorMessage('')
      setStatus('submitting')
      await submitReport(report)
      console.log('Meldung erfolgreich gesendet')
      setStatus('success')
    } catch (error) {
      console.error('Fehler beim Senden:', error)
      setStatus('error')
      setErrorMessage(error.message)
    }
  }

  function handleNewReport(){
    setStatus('idle')
    setErrorMessage('')
  }

  return (
    <main className="app">
      <h1>GeoInformatik - Meldeplattform</h1>
      <HealthStatus />
      <p>Das Frontend läuft. Hier entsteht die Anwendung.</p>

      <CategoryForm
        onSubmit={handleCategorySubmit}
        status = {status}
        errorMessage = {errorMessage}
        onNewReport = {handleNewReport}
      />
    </main>
  )
}

export default App
