import HealthStatus from './components/HealthStatus'
import CategoryForm from './components/CategoryForm'
import { submitReport } from './api/reports'

function App() {
  async function handleCategorySubmit(report) {
    try {
      await submitReport(report)

      console.log('Meldung erfolgreich gesendet')

      return true
    } catch (error) {
      console.error('Fehler beim Senden:', error)

      return false
    }
  }

  return (
    <main className="app">
      <h1>GeoInformatik - Meldeplattform</h1>

      <HealthStatus />

      <p>Das Frontend läuft. Hier entsteht die Anwendung.</p>

      <CategoryForm onSubmit={handleCategorySubmit} />
    </main>
  )
}

export default App