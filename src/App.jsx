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
      <header className="app-header">
        <p className="brand">GeoInformatik</p>
        <h1>Problem melden</h1>
        <p className="intro">
          Bitte fülle das Formular in einem Schritt aus.
        </p>
      </header>

      <HealthStatus />

      <CategoryForm onSubmit={handleCategorySubmit} />
    </main>
  )
}

export default App