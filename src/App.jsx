
import HealthStatus from "./components/HealthStatus"
import CategoryForm from './components/CategoryForm'
import { submitReport } from './api/reports'

function App() {
  async function handleCategorySubmit(category) {
    try {
      await submitReport(category)
      console.log('Meldung erfolgreich gesendet')
    } catch (error) {
      console.error('Fehler beim Senden:', error)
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
