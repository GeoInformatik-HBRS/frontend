import { useState } from 'react'
import MapPicker from './MapPicker'
import PhotoPicker from './PhotoPicker'
import { categories } from '../data/categories'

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
  const [submitMessage, setSubmitMessage] = useState('')
  const [resetKey, setResetKey] = useState(0)

  function resetForm() {
    setCategory('')
    setDescription('')
    setLocation(null)
    setPhotos([])
    setCategoryError('')
    setError('')
    setLocationError('')
    setSubmitMessage('')
    setResetKey((previous) => previous + 1)
  }

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationError(
        'Standortermittlung wird von diesem Browser nicht unterstützt.'
      )
      return
    }

    setIsLocating(true)
    setLocationError('')

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        })

        setIsLocating(false)
      },
      () => {
        setLocationError(
          'Standort konnte nicht ermittelt werden. Bitte wähle den Standort manuell auf der Karte.'
        )

        setIsLocating(false)
      }
    )
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmitting || isLocating) {
      return
    }

    setSubmitMessage('')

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

    setIsSubmitting(true)

    const hasPhotos = photos.length > 0

    try {
      const success = await onSubmit({
        category,
        description: description.trim(),
        location,
      })

      if (success) {
        resetForm()

        if (hasPhotos) {
          setSubmitMessage(
            'Meldung erfolgreich gesendet. Die ausgewählten Fotos wurden nicht übertragen.'
          )
        } else {
          setSubmitMessage(
            'Meldung erfolgreich gesendet.'
          )
        }
      } else {
        setSubmitMessage(
          'Die Meldung konnte nicht gesendet werden. Bitte versuche es erneut.'
        )
      }
    } catch {
      setSubmitMessage(
        'Die Meldung konnte nicht gesendet werden. Bitte versuche es erneut.'
      )
    } finally {
      setIsSubmitting(false)
    }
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
              if (!isSubmitting) {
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

      {submitMessage && (
        <p role="status" className="submit-message">
          {submitMessage}
        </p>
      )}
    </form>
  )
}

export default CategoryForm