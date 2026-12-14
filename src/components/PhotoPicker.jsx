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
      style={{
        width: '100%',
        height: '120px',
        objectFit: 'cover',
        borderRadius: '8px'
      }}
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
    <div>
      <h3>Fotos hinzufügen (optional)</h3>

      <input
        type="file"
        accept="image/jpeg,image/png"
        multiple
        aria-label="Fotos hinzufügen"
        onChange={handleAddPhotos}
        disabled={photos.length >= MAX_PHOTOS}
      />

      <p>
        {photos.length} / {MAX_PHOTOS} Fotos ausgewählt
      </p>

      <small>
        JPEG oder PNG, maximal 5 MiB pro Foto
        und 15 MiB insgesamt.
      </small>

      {errors.length > 0 && (
        <div role="alert" style={{ color: 'red' }}>
          {errors.map((error, index) => (
            <p key={index}>{error}</p>
          ))}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '15px',
          marginTop: '15px'
        }}
      >
        {photos.map((photo, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              width: '150px',
              maxWidth: '100%',
              padding: '10px',
              boxSizing: 'border-box',
              border: '1px solid #ccc',
              borderRadius: '8px'
            }}
          >
            <PhotoPreview photo={photo} />

            <small
              title={photo.name}
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {photo.name}
            </small>

            <small>
              {(photo.size / 1024 / 1024).toFixed(2)} MiB
            </small>

            <button
              type="button"
              onClick={() => handleRemovePhoto(index)}
            >
              Entfernen
            </button>

            <label
              style={{
                cursor: 'pointer',
                textAlign: 'center',
                padding: '5px',
                border: '1px solid #aaa',
                borderRadius: '4px'
              }}
            >
              Foto ersetzen

              <input
                type="file"
                accept="image/jpeg,image/png"
                aria-label={`Foto ${index + 1} ersetzen`}
                onChange={(event) =>
                  handleReplacePhoto(event, index)
                }
                style={{
                  width: '100%'
                }}
              />
            </label>
          </div>
        ))}
      </div>

      <p>
        Hinweis: Fotos werden momentan nur lokal gehalten
        und noch nicht an das Backend übertragen.
      </p>
    </div>
  )
}

export default PhotoPicker