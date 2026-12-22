import { useCallback, useEffect, useRef, useState } from 'react'
import HealthStatus from './components/HealthStatus'
import CategoryForm from './components/CategoryForm'
import { submitReport } from './api/reports'
import { fetchCategories } from './api/categories'
import { checkBackendHealth } from './api/health'

const HEALTH_INTERVAL_MS = 30000

function App() {
  const [isBackendAvailable, setIsBackendAvailable] = useState(null)
  const [isCheckingBackend, setIsCheckingBackend] = useState(true)

  const [categories, setCategories] = useState([])
  const [isLoadingCategories, setIsLoadingCategories] = useState(true)
  const [categoriesError, setCategoriesError] = useState('')

  const healthCheckRunningRef = useRef(false)

  const loadCategories = useCallback(async () => {
    setIsLoadingCategories(true)
    setCategoriesError('')

    try {
      const loadedCategories = await fetchCategories()
      setCategories(loadedCategories)
    } catch (error) {
      console.error('Kategorien konnten nicht geladen werden:', error)
      setCategories([])
      setCategoriesError(
        'Kategorien konnten nicht geladen werden.'
      )
    } finally {
      setIsLoadingCategories(false)
    }
  }, [])

  const checkHealth = useCallback(async () => {
    // Prevent parallel health checks.
    if (healthCheckRunningRef.current) {
      return
    }

    healthCheckRunningRef.current = true
    setIsCheckingBackend(true)

    try {
      const available = await checkBackendHealth()

      setIsBackendAvailable((previousAvailability) => {
        // If the backend comes back after an outage and the
        // categories are missing, App will reload them below.
        return available
      })

      return available
    } finally {
      healthCheckRunningRef.current = false
      setIsCheckingBackend(false)
    }
  }, [])

  const retryBackend = useCallback(async () => {
    const available = await checkHealth()

    if (available && categories.length === 0) {
      await loadCategories()
    }
  }, [checkHealth, categories.length, loadCategories])

  useEffect(() => {
    let active = true

    async function initialize() {
      const [, available] = await Promise.all([
        loadCategories(),
        checkHealth(),
      ])

      if (!active) {
        return
      }

      if (available === false) {
        setIsBackendAvailable(false)
      }
    }

    initialize()

    const intervalId = setInterval(() => {
      checkHealth()
    }, HEALTH_INTERVAL_MS)

    return () => {
      active = false
      clearInterval(intervalId)
    }
  }, [checkHealth, loadCategories])

  async function handleCategorySubmit(report) {
    if (isBackendAvailable !== true) {
      throw new Error('Backend nicht erreichbar')
    }

    await submitReport(report)

    console.info('Meldung gesendet (HTTP 204)')
  }

  return (
    <main className="app">
      <header className="app-header">
        <p className="brand">GeoInformatik</p>
        <h1>Problem melden</h1>
        <p className="intro">
          Bitte fülle das Formular in einem Schritt aus.
        </p>

        <HealthStatus
          isBackendAvailable={isBackendAvailable}
          isChecking={isCheckingBackend}
          onRetry={retryBackend}
        />
      </header>

      <CategoryForm
        onSubmit={handleCategorySubmit}
        categories={categories}
        isLoadingCategories={isLoadingCategories}
        categoriesError={categoriesError}
        isBackendAvailable={isBackendAvailable}
      />
    </main>
  )
}

export default App