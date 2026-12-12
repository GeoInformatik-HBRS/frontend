import { useState } from 'react'
import MapPicker from './MapPicker'
import { categories } from '../data/categories'

function CategoryForm({ onSubmit }) {
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState(null)
  const [error, setError] = useState('')
  const [locationError, setLocationError] = useState('')
  const [isLocating, setIsLocating] = useState(false)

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

  function handleSubmit(event) {
    event.preventDefault()

    if (description.trim() === '') {
      setError('Bitte gib eine Problembeschreibung ein.')
      return
    }

    if (category === '') {
      return
    }

    if (location === null) {
      setLocationError('Bitte wähle einen Standort auf der Karte aus.')
      return
    }

    setError('')
    setLocationError('')

    onSubmit({
      category: category,
      description: description.trim(),
      location: location,
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Problem melden</h2>

      <label htmlFor="category">
        Problemkategorie:
      </label>

      <select
        id="category"
        value={category}
        onChange={(event) => setCategory(event.target.value)}
      >
        <option value="">Bitte auswählen</option>

        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.label}
          </option>
        ))}
      </select>

      <label htmlFor="description">
        Problembeschreibung:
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
        placeholder="Bitte beschreibe das Problem."
        rows={5}
      />

      {error && <p role="alert">{error}</p>}

      <button
        type="button"
        onClick={handleUseCurrentLocation}
        disabled={isLocating}
      >
        {isLocating ? 'Standort wird ermittelt...' : 'Meinen Standort verwenden'}
      </button>

      {isLocating && <p>Standort wird ermittelt...</p>}

      <MapPicker
        value={location}
        onChange={(newLocation) => {
          setLocation(newLocation)
          setLocationError('')
        }}
      />

      {locationError && <p role="alert">{locationError}</p>}

      <button type="submit">
        Meldung senden
      </button>
    </form>
  )
}

export default CategoryForm