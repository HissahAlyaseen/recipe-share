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

async function request(path, method, token, payload) {
  if (!token) {
    throw new Error('Please log in first')
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    ...(payload !== undefined && {
      body: JSON.stringify(payload)
    })
  })

  const data = await response.json()

  if (response.status === 404 && method === "GET" && path.endsWith("/customizations")) return null

  if (!response.ok) {
    throw new Error(data.message || 'Request failed')
  }

  return data
}

recipeApi.create = async (payload, token) => {
  const recipe = await request('/recipes', 'POST', token, payload)
  return { ...recipe, id: recipe._id }
}

recipeApi.update = async (id, payload, token) => {
  const recipe = await request(`/recipes/${encodeURIComponent(id)}`, 'PUT', token, payload)
  return { ...recipe, id: recipe._id }
}

recipeApi.delete = (id, token) =>
  request(`/recipes/${encodeURIComponent(id)}`, 'DELETE', token)

recipeApi.getCustomization = (id, token) =>
  request(`/recipes/${id}/customizations`, 'GET', token)

recipeApi.saveCustomization = (id, payload, token) =>
  request(`/recipes/${id}/customizations`, 'POST', token, payload)

recipeApi.resetCustomization = (id, token) =>
  request(`/recipes/${id}/customizations`, 'DELETE', token)

recipeApi.getAdminRecipes = async (token) => {
  const recipes = await request('/admin/recipes', 'GET', token)
  return recipes.map(recipe => ({ ...recipe, id: recipe._id }))
}

recipeApi.updateStatus = (id, status, token) =>
  request(`/admin/recipes/${id}/status`, 'PATCH', token, { status })

recipeApi.adminDelete = (id, token) =>
  request(`/admin/recipes/${id}`, 'DELETE', token)
