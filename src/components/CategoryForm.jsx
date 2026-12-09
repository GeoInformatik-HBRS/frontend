
import { useState } from 'react'
import { categories } from '../data/categories'

function CategoryForm({ onSubmit }) {
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')


  function handleSubmit(event) {
    event.preventDefault()

    if (description.trim() === '') {
      setError('Bitte gib eine Problembeschreibung ein.')
      return
    }

    if (category === '') {
      return
    }

    setError('')
    onSubmit({
      category: category, 
      description: description.trim()})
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

      <button type="submit">
        Meldung senden
      </button>
    </form>
  )
}

export default CategoryForm
