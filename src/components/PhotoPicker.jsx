import { useState, useEffect } from 'react'

const MAX_PHOTOS = 3
const MAX_FILE_SIZE = 5 * 1024 * 1024
const MAX_TOTAL_SIZE = 15 * 1024 * 1024

const ALLOWED_TYPES = ['image/jpeg', 'image/png']

function validatePhoto(photo, existingPhotos) {
  if (!ALLOWED_TYPES.includes(photo.type)) {
    return `${photo.name}: Nur JPEG und PNG sind erlaubt.`
  }

  if (photo.size === 0) {
    return `${photo.name}: Die Datei ist leer.`
  }

  if (photo.size > MAX_FILE_SIZE) {
    return `${photo.name}: Das Foto darf maximal 5 MiB groß sein.`
  }

  const totalSize = existingPhotos.reduce(
    (sum, file) => sum + file.size,
    0
  )

  if (totalSize + photo.size > MAX_TOTAL_SIZE) {
    return 'Alle Fotos zusammen dürfen maximal 15 MiB groß sein.'
  }

  return null
}

function PhotoPreview({ photo }) {
  const [preview, setPreview] = useState('')

  useEffect(() => {
    const url = URL.createObjectURL(photo)
    setPreview(url)

    return () => URL.revokeObjectURL(url)
  }, [photo])

  return (
    <img
      src={preview || undefined}
      alt={photo.name}
      className="photo-preview"
    />
  )
}

function PhotoPicker({ photos, onChange }) {
  const [errors, setErrors] = useState([])

  function handleAddPhotos(event) {
    const selectedFiles = Array.from(event.target.files)
    const updatedPhotos = [...photos]
    const newErrors = []

    for (const photo of selectedFiles) {
      if (updatedPhotos.length >= MAX_PHOTOS) {
        newErrors.push(
          `Es sind maximal ${MAX_PHOTOS} Fotos erlaubt.`
        )
        break
      }

      const validationError = validatePhoto(
        photo,
        updatedPhotos
      )

      if (validationError) {
        newErrors.push(validationError)
        continue
      }

      updatedPhotos.push(photo)
    }

    onChange(updatedPhotos)
    setErrors(newErrors)

    event.target.value = ''
  }

  function handleRemovePhoto(index) {
    const updatedPhotos = photos.filter(
      (_, i) => i !== index
    )

    onChange(updatedPhotos)
    setErrors([])
  }

  function handleReplacePhoto(event, index) {
    const newPhoto = event.target.files[0]

    event.target.value = ''

    if (!newPhoto) {
      return
    }

    const remainingPhotos = photos.filter(
      (_, i) => i !== index
    )

    const validationError = validatePhoto(
      newPhoto,
      remainingPhotos
    )

    if (validationError) {
      setErrors([validationError])
      return
    }

    const updatedPhotos = [...photos]

    updatedPhotos[index] = newPhoto

    onChange(updatedPhotos)
    setErrors([])
  }

  return (
    <div className="photo-picker">
      <div className="photo-picker__header">
        <p className="form-label">Foto (optional)</p>

        <p className="photo-picker__count">
          {photos.length} / {MAX_PHOTOS}
        </p>
      </div>

      <label className="photo-upload">
        <span>+ Foto hinzufügen</span>

        <input
          type="file"
          accept="image/jpeg,image/png"
          multiple
          aria-label="Fotos hinzufügen"
          onChange={handleAddPhotos}
          disabled={photos.length >= MAX_PHOTOS}
        />
      </label>

      <p className="photo-picker__hint">
        JPEG oder PNG, maximal 5 MiB pro Foto und 15 MiB insgesamt.
      </p>

      {errors.length > 0 && (
        <div role="alert">
          {errors.map((error, index) => (
            <p key={index}>{error}</p>
          ))}
        </div>
      )}

      {photos.length > 0 && (
        <div className="photo-list">
          {photos.map((photo, index) => (
            <article
              key={index}
              className="photo-card"
            >
              <PhotoPreview photo={photo} />

              <div className="photo-card__info">
                <p
                  className="photo-card__name"
                  title={photo.name}
                >
                  {photo.name}
                </p>

                <p className="photo-card__size">
                  {(photo.size / 1024 / 1024).toFixed(2)} MiB
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleRemovePhoto(index)}
              >
                Entfernen
              </button>

              <label className="photo-replace">
                Foto ersetzen

                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  aria-label={`Foto ${index + 1} ersetzen`}
                  onChange={(event) =>
                    handleReplacePhoto(event, index)
                  }
                />
              </label>
            </article>
          ))}
        </div>
      )}

      <p className="photo-picker__note">
        Fotos werden momentan nur lokal gehalten und noch nicht an das Backend übertragen.
      </p>
    </div>
  )
}

export default PhotoPicker