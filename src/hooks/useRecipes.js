import { useState, useEffect } from 'react'
import { recipeApi } from '../services/recipeApi'

export function useRecipes() {
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    recipeApi.getAll()
      .then((data) => {
        if (active) setRecipes(data)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return { recipes, loading, error }
}

export function useRecipe(id) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!id) return

    let active = true

    recipeApi.getById(id)
      .then((recipe) => {
        if (active) {
          setResult({ id, recipe, error: '' })
        }
      })
      .catch((err) => {
        if (active) {
          setResult({
            id,
            recipe: null,
            error: err.message
          })
        }
      })

    return () => {
      active = false
    }
  }, [id])

  return {
    recipe: result?.id === id ? result.recipe : null,
    loading: Boolean(id && result?.id !== id),
    error: result?.id === id ? result.error : ''
  }
}