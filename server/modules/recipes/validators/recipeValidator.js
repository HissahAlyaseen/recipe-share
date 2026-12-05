const CATEGORIES = [
  'Breakfast', 'Lunch', 'Dinner',
  'Dessert', 'Snacks', 'Beverage'
]

const DIFFICULTIES = ['Easy', 'Medium', 'Hard']

const AVAILABLE_TAGS = [
  'Halal', 'Vegetarian', 'Vegan', 'Keto',
  'Low-Carb', 'Gluten-free', 'Dairy-free',
  'Pescatarian', 'Nut-free', 'High-Protein'
]

export const validateRecipe = (req, res, next) => {
  const data = req.body
  const errors = []
  const isCreate = req.method === 'POST'

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return res.status(400).json({
      message: 'Invalid recipe data'
    })
  }

  for (const field of ['title', 'description']) {
    if (isCreate || Object.hasOwn(data, field)) {
      if (typeof data[field] !== 'string' || !data[field].trim()) {
        errors.push(`${field} is required`)
      }
    }
  }

  if (isCreate || Object.hasOwn(data, 'category')) {
    if (!CATEGORIES.includes(data.category)) {
      errors.push('Invalid category')
    }
  }

  if (Object.hasOwn(data, 'difficulty')) {
    if (!DIFFICULTIES.includes(data.difficulty)) {
      errors.push('Invalid difficulty level')
    }
  }

  for (const field of ['ingredients', 'instructions']) {
    if (isCreate || Object.hasOwn(data, field)) {
      if (
        !Array.isArray(data[field]) ||
        data[field].length === 0 ||
        !data[field].every(item =>
          typeof item === 'string' && item.trim()
        )
      ) {
        errors.push(`Valid ${field} are required`)
      }
    }
  }

  for (const field of ['cookingTime', 'servings']) {
    if (isCreate || Object.hasOwn(data, field)) {
      if (!Number.isInteger(data[field]) || data[field] < 1) {
        errors.push(`${field} must be a positive integer`)
      }
    }
  }

  if (Object.hasOwn(data, 'prepTime')) {
    if (!Number.isInteger(data.prepTime) || data.prepTime < 0) {
      errors.push('Invalid preparation time')
    }
  }

  if (Object.hasOwn(data, 'dietaryTags')) {
    if (
      !Array.isArray(data.dietaryTags) ||
      !data.dietaryTags.every(tag =>
        typeof tag === 'string' &&
        AVAILABLE_TAGS.some(
          allowed => allowed.toLowerCase() === tag.trim().toLowerCase()
        )
      )
    ) {
      errors.push('Invalid dietary tags')
    }
  }
for (const field of ['cuisine', 'image']) {
  if (Object.hasOwn(data, field) && typeof data[field] !== 'string') {
    errors.push(`${field} must be a string`)
  }
}

if (Object.hasOwn(data, 'ingredientItems')) {
  if (
    !Array.isArray(data.ingredientItems) ||
    !data.ingredientItems.every(item =>
      item &&
      typeof item.name === 'string' &&
      typeof item.quantity === 'string' &&
      typeof item.unit === 'string'
    )
  ) {
    errors.push('Invalid ingredient items')
  }
}
  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Validation failed',
      errors
    })
  }

  next()
}