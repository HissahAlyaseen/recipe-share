const API_URL = import.meta.env.VITE_API_URL || '/api'

export const recipeApi = {
  async getAll() {
    const response = await fetch(`${API_URL}/recipes`)

    if (!response.ok) {
      throw new Error('Failed to load recipes')
    }

    const recipes = await response.json()

    return recipes.map((recipe) => ({
      ...recipe,
      id: recipe._id
    }))
  },

  async getById(id) {
    const response = await fetch(
      `${API_URL}/recipes/${encodeURIComponent(id)}`
    )

    if (response.status === 404) return null

    if (!response.ok) {
      throw new Error('Failed to load recipe')
    }

    const recipe = await response.json()

    return {
      ...recipe,
      id: recipe._id
    }
  }
}