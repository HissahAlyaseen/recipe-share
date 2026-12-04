export const validateCustomization = (req, res, next) => {
  const data = req.body
  const errors = []

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return res.status(400).json({
      message: 'Invalid customization data'
    })
  }

  const textFields = [
    'customTitle',
    'personalNotes',
    'ingredientReplaced',
    'replacementIngredient',
    'allergenNotes',
    'collectionName'
  ]

  for (const field of textFields) {
    if (Object.hasOwn(data, field) && typeof data[field] !== 'string') {
      errors.push(`${field} must be a string`)
    }
  }

  for (const field of ['customServings', 'customCookTime']) {
    if (data[field] != null) {
      if (!Number.isInteger(data[field]) || data[field] < 1) {
        errors.push(`${field} must be a positive integer`)
      }
    }
  }

  if (data.personalRating != null) {
    if (
      !Number.isInteger(data.personalRating) ||
      data.personalRating < 1 ||
      data.personalRating > 5
    ) {
      errors.push('Rating must be between 1 and 5')
    }
  }

  for (const field of [
    'modifiedIngredients',
    'modifiedInstructions',
    'personalTags'
  ]) {
    if (Object.hasOwn(data, field)) {
      if (
        !Array.isArray(data[field]) ||
        !data[field].every(item => typeof item === 'string')
      ) {
        errors.push(`Invalid ${field}`)
      }
    }
  }

  if (Object.hasOwn(data, 'substitutions')) {
    if (
      !Array.isArray(data.substitutions) ||
      !data.substitutions.every(swap =>
        swap &&
        typeof swap.original === 'string' &&
        typeof swap.replacement === 'string'
      )
    ) {
      errors.push('Invalid substitutions')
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