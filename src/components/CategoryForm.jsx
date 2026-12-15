import { useRef, useState } from 'react'
import MapPicker from './MapPicker'
import PhotoPicker from './PhotoPicker'
import { categories } from '../data/categories'
import { SubmitReportError } from '../api/reports'

function CategoryForm({ onSubmit }) {
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState(null)
  const [photos, setPhotos] = useState([])

  const [categoryError, setCategoryError] = useState('')
  const [error, setError] = useState('')
  const [locationError, setLocationError] = useState('')
  const [isLocating, setIsLocating] = useState(false)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [hasFailedBefore, setHasFailedBefore] = useState(false)
  const [sentReport, setSentReport] = useState(null)
  const [resetKey, setResetKey] = useState(0)

  // Refs update synchronously, so fast double clicks and stale
  // geolocation callbacks are caught before React re-renders.
  const submittingRef = useRef(false)
  const locateRequestRef = useRef(0)

  function resetForm() {
    if (submittingRef.current) {
      return
    }

    locateRequestRef.current += 1
    setIsLocating(false)

    setCategory('')
    setDescription('')
    setLocation(null)
    setPhotos([])
    setCategoryError('')
    setError('')
    setLocationError('')
    setSubmitError('')
    setHasFailedBefore(false)
    setSentReport(null)
    setResetKey((previous) => previous + 1)
  }

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationError(
        'Standortermittlung wird von diesem Browser nicht unterstützt.'
      )
      return
    }

    const requestId = locateRequestRef.current + 1
    locateRequestRef.current = requestId

    setIsLocating(true)
    setLocationError('')

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (requestId !== locateRequestRef.current) {
          return
        }

        setLocation({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        })

        setIsLocating(false)
      },
      () => {
        if (requestId !== locateRequestRef.current) {
          return
        }

        setLocationError(
          'Standort konnte nicht ermittelt werden. Bitte wähle den Standort manuell auf der Karte.'
        )

        setIsLocating(false)
      }
    )
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (submittingRef.current || isLocating || sentReport) {
      return
    }

    let hasError = false

    if (category === '') {
      setCategoryError('Bitte wähle eine Kategorie aus.')
      hasError = true
    } else {
      setCategoryError('')
    }

    if (description.trim() === '') {
      setError('Bitte gib eine Problembeschreibung ein.')
      hasError = true
    } else {
      setError('')
    }

    if (location === null) {
      setLocationError(
        'Bitte wähle einen Standort auf der Karte aus.'
      )
      hasError = true
    } else {
      setLocationError('')
    }

    if (hasError) {
      return
    }

    submittingRef.current = true
    setIsSubmitting(true)
    setSubmitError('')

    try {
      await onSubmit({
        category,
        description: description.trim(),
        location,
      })

      setSentReport({ hasPhotos: photos.length > 0 })
    } catch (submitFailure) {
      // entered data, location and photos stay for a manual retry
      // only our own German messages are shown, never raw error details
      setSubmitError(
        submitFailure instanceof SubmitReportError
          ? submitFailure.message
          : 'Die Meldung konnte nicht gesendet werden. Bitte versuche es erneut.'
      )
      setHasFailedBefore(true)
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  if (sentReport) {
    return (
      <section className="report-form">
        <div role="status" className="submit-message">
          <p>Vielen Dank! Deine Meldung wurde erfolgreich gesendet.</p>

          {sentReport.hasPhotos && (
            <p>Die ausgewählten Fotos wurden nicht übertragen.</p>
          )}
        </div>

        <div className="form-actions">
          <button type="button" onClick={resetForm}>
            Neue Meldung erstellen
          </button>
        </div>
      </section>
    )
  }

  return (
    <form className="report-form" onSubmit={handleSubmit}>
      <fieldset
        className="report-form__fieldset"
        disabled={isSubmitting}
      >
        <div className="form-group">
          <label htmlFor="category">
            Kategorie (Pflicht)
          </label>

          <select
            id="category"
            value={category}
            aria-required="true"
            aria-invalid={Boolean(categoryError)}
            onChange={(event) => {
              setCategory(event.target.value)
              setCategoryError('')
            }}
          >
            <option value="">Kategorie auswählen</option>

            {categories.map((category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.label}
              </option>
            ))}
          </select>

          {categoryError && (
            <p role="alert">
              {categoryError}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="description">
            Beschreibung
          </label>

          <textarea
            id="description"
            value={description}
            maxLength={1000}
            aria-required="true"
            aria-invalid={Boolean(error)}
            onChange={(event) => {
              setDescription(event.target.value)
              setError('')
            }}
            placeholder="Was ist passiert?"
            rows={5}
          />

          {error && <p role="alert">{error}</p>}
        </div>

        <div className="form-group">
          <p className="form-label">Ort (Pflicht)</p>

          <MapPicker
            key={`map-${resetKey}`}
            value={location}
            onChange={(newLocation) => {
              if (!submittingRef.current) {
                setLocation(newLocation)
                setLocationError('')
              }
            }}
          />

          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={isLocating}
          >
            {isLocating
              ? 'Standort wird ermittelt...'
              : 'Meinen Standort verwenden'}
          </button>

          {isLocating && (
            <p className="form-hint">
              Standort wird ermittelt...
            </p>
          )}

          {locationError && (
            <p role="alert">{locationError}</p>
          )}
        </div>

        <div className="form-group">
          <PhotoPicker
            key={`photos-${resetKey}`}
            photos={photos}
            onChange={setPhotos}
          />
        </div>

        <div className="form-actions">
          <button
            type="submit"
            disabled={isLocating || isSubmitting}
          >
            {isSubmitting
              ? 'Meldung wird gesendet...'
              : hasFailedBefore
                ? 'Erneut senden'
                : 'Meldung senden'}
          </button>

          <button
            type="button"
            onClick={resetForm}
            disabled={isLocating || isSubmitting}
          >
            Formular zurücksetzen
          </button>
        </div>
      </fieldset>

      {isSubmitting && (
        <p role="status" className="form-hint">
          Meldung wird gesendet, bitte warten...
        </p>
      )}

      {submitError && !isSubmitting && (
        <p role="alert">{submitError}</p>
      )}
    </form>
  )
}

export default CategoryForm