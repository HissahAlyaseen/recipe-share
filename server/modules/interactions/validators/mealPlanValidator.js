import { isObjectId } from './idValidator.js'
import { MEAL_TYPES } from '../models/MealPlanEntry.js'

const MAX_RANGE_DAYS = 31

// True only for a real calendar date in "YYYY-MM-DD" form
// ("2026-02-30" is rejected)
export const isDateKey = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
}

// POST /api/meal-plans    -> date, mealType and recipeId required
// PUT  /api/meal-plans/:id -> recipeId required, date/mealType optional
export const validateMealPlanEntry = (req, res, next) => {
  const data = req.body
  const errors = []
  const isCreate = req.method === 'POST'

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return res.status(400).json({
      message: 'Invalid meal plan data'
    })
  }

  if (isCreate || Object.hasOwn(data, 'date')) {
    if (!isDateKey(data.date)) {
      errors.push('date must be a valid date in YYYY-MM-DD format')
    }
  }

  if (isCreate || Object.hasOwn(data, 'mealType')) {
    if (!MEAL_TYPES.includes(data.mealType)) {
      errors.push(`mealType must be one of: ${MEAL_TYPES.join(', ')}`)
    }
  }

  if (!isObjectId(data.recipeId)) {
    errors.push('A valid recipeId is required')
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Validation failed',
      errors
    })
  }

  next()
}

// GET /api/meal-plans?start=YYYY-MM-DD&end=YYYY-MM-DD
// Both are optional; if only start is given, the week starting there is used.
export const validateMealPlanQuery = (req, res, next) => {
  const { start, end } = req.query
  const errors = []

  if (start !== undefined && !isDateKey(start)) {
    errors.push('start must be a valid date in YYYY-MM-DD format')
  }

  if (end !== undefined && !isDateKey(end)) {
    errors.push('end must be a valid date in YYYY-MM-DD format')
  }

  if (end !== undefined && start === undefined) {
    errors.push('start is required when end is given')
  }

  if (errors.length === 0 && start && end) {
    const days = (Date.parse(end) - Date.parse(start)) / 86400000

    if (days < 0) {
      errors.push('end must be on or after start')
    } else if (days > MAX_RANGE_DAYS) {
      errors.push(`The date range can be at most ${MAX_RANGE_DAYS} days`)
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
