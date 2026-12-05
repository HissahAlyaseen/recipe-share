const MAX_COMMENT_LENGTH = 1000

// POST /api/recipes/:recipeId/reviews  -> rating and comment required
// PUT  /api/reviews/:id                -> at least one of them
export const validateReview = (req, res, next) => {
  const data = req.body
  const errors = []
  const isCreate = req.method === 'POST'

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return res.status(400).json({
      message: 'Invalid review data'
    })
  }

  if (!isCreate &&
    !Object.hasOwn(data, 'rating') &&
    !Object.hasOwn(data, 'comment')) {
    return res.status(400).json({
      message: 'Provide a rating or a comment to update'
    })
  }

  if (isCreate || Object.hasOwn(data, 'rating')) {
    if (!Number.isInteger(data.rating) ||
      data.rating < 1 || data.rating > 5) {
      errors.push('rating must be a whole number from 1 to 5')
    }
  }

  if (isCreate || Object.hasOwn(data, 'comment')) {
    if (typeof data.comment !== 'string' || !data.comment.trim()) {
      errors.push('comment is required')
    } else if (data.comment.trim().length > MAX_COMMENT_LENGTH) {
      errors.push(`comment must be at most ${MAX_COMMENT_LENGTH} characters`)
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