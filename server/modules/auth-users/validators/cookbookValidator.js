import {
  MAX_COOKBOOK_NAME_LENGTH,
  MAX_COOKBOOK_DESCRIPTION_LENGTH
} from '../models/Cookbook.js'

const FIELDS = ['name', 'description', 'icon']
// Long enough for any single emoji, including ones joined from several
// code points such as a family or a flag.
const MAX_ICON_LENGTH = 16

// POST /api/cookbooks -> name required, description and icon optional
// PUT  /api/cookbooks/:id -> at least one of them
export const validateCookbook = (req, res, next) => {
  const data = req.body
  const isCreate = req.method === 'POST'

  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    return res.status(400).json({ message: 'Invalid cookbook data' })
  }

  if (!isCreate && !FIELDS.some(field => Object.hasOwn(data, field))) {
    return res.status(400).json({
      message: `Provide at least one of: ${FIELDS.join(', ')}`
    })
  }

  const errors = []

  if (isCreate || Object.hasOwn(data, 'name')) {
    if (typeof data.name !== 'string' || !data.name.trim()) {
      errors.push('Cookbook name is required')
    } else if (data.name.trim().length > MAX_COOKBOOK_NAME_LENGTH) {
      errors.push(`Cookbook name must be at most ${MAX_COOKBOOK_NAME_LENGTH} characters`)
    }
  }

  if (Object.hasOwn(data, 'description')) {
    if (typeof data.description !== 'string') {
      errors.push('description must be a string')
    } else if (data.description.trim().length > MAX_COOKBOOK_DESCRIPTION_LENGTH) {
      errors.push(`description must be at most ${MAX_COOKBOOK_DESCRIPTION_LENGTH} characters`)
    }
  }

  if (Object.hasOwn(data, 'icon')) {
    if (typeof data.icon !== 'string' ||
      !data.icon.trim() ||
      data.icon.trim().length > MAX_ICON_LENGTH) {
      errors.push('icon must be a single emoji')
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors })
  }

  next()
}
