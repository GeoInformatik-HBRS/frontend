import { useState } from 'react'
import { categories } from '../data/categories'

function CategoryForm({ onSubmit }) {
  const [category, setCategory] = useState('')


  function handleSubmit(event) {
    event.preventDefault()

    if (category === '') {
      return
    }

    onSubmit({
      category: category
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

      <button type="submit">
        Meldung senden
      </button>
    </form>
  )
}

export default CategoryForm