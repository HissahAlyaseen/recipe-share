import MealPlanEntry from '../models/MealPlanEntry.js'
import Recipe from '../../recipes/models/Recipe.js'

// Recipe fields the planner needs to draw a meal card.
const RECIPE_FIELDS = 'title image category cookingTime servings dietaryTags status'

const requireUser = (req, res) => {
  if (!req.user?.id) {
    res.status(401).json({ message: 'Authentication required' })
    return false
  }
  return true
}

// "2026-12-07" + 6 days -> "2026-12-13"
const addDays = (dateKey, days) => {
  const date = new Date(`${dateKey}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

const recipeIsPublished = recipeId =>
  Recipe.exists({ _id: recipeId, status: 'Published' })

// Get the logged-in user's meal plan
// GET /api/meal-plans                         -> all entries
// GET /api/meal-plans?start=2026-12-07        -> that week (7 days)
// GET /api/meal-plans?start=...&end=...       -> a custom range
export const getMealPlan = async (req, res) => {
  try {
    if (!requireUser(req, res)) return

    // Ownership: users only ever see entries with their own userId.
    const filter = { userId: req.user.id }
    const { start } = req.query

    if (start) {
      const end = req.query.end || addDays(start, 6)
      // "YYYY-MM-DD" strings sort like dates, so $gte/$lte work on them.
      filter.date = { $gte: start, $lte: end }
    }

    const entries = await MealPlanEntry.find(filter)
      .populate('recipeId', RECIPE_FIELDS)
      .sort({ date: 1 })

    // Skip meals whose recipe was deleted (populate gives null)
    // or hidden by an admin, so the planner shows those slots as empty.
    const visible = entries.filter(
      entry => entry.recipeId && entry.recipeId.status === 'Published'
    )

    res.status(200).json(visible)
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve meal plan' })
  }
}

// Add a recipe to an empty meal slot
// POST /api/meal-plans
export const createMealPlanEntry = async (req, res) => {
  try {
    if (!requireUser(req, res)) return

    const { date, mealType, recipeId } = req.body

    if (!await recipeIsPublished(recipeId)) {
      return res.status(404).json({ message: 'Recipe not found' })
    }

    const entry = await MealPlanEntry.create({
      userId: req.user.id,
      date,
      mealType,
      recipeId
    })

    await entry.populate('recipeId', RECIPE_FIELDS)

    res.status(201).json(entry)
  } catch (error) {
    // Unique index (userId + date + mealType): slot already has a recipe
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'This meal slot already has a recipe. Use PUT /api/meal-plans/:id to replace it.'
      })
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message })
    }

    res.status(500).json({ message: 'Failed to add meal' })
  }
}

// Replace the recipe in a slot (and optionally move it to another slot)
// PUT /api/meal-plans/:id
export const updateMealPlanEntry = async (req, res) => {
  try {
    if (!requireUser(req, res)) return

    // Searching by _id AND userId means another user's entry is
    // simply "not found", so ids of other users' plans are not exposed.
    const entry = await MealPlanEntry.findOne({
      _id: req.params.id,
      userId: req.user.id
    })

    if (!entry) {
      return res.status(404).json({ message: 'Meal plan entry not found' })
    }

    if (!await recipeIsPublished(req.body.recipeId)) {
      return res.status(404).json({ message: 'Recipe not found' })
    }

    entry.recipeId = req.body.recipeId
    if (Object.hasOwn(req.body, 'date')) entry.date = req.body.date
    if (Object.hasOwn(req.body, 'mealType')) entry.mealType = req.body.mealType

    await entry.save()
    await entry.populate('recipeId', RECIPE_FIELDS)

    res.status(200).json(entry)
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'The target meal slot already has a recipe'
      })
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message })
    }

    res.status(500).json({ message: 'Failed to update meal' })
  }
}

// Remove a recipe from a meal slot
// DELETE /api/meal-plans/:id
export const deleteMealPlanEntry = async (req, res) => {
  try {
    if (!requireUser(req, res)) return

    const entry = await MealPlanEntry.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    })

    if (!entry) {
      return res.status(404).json({ message: 'Meal plan entry not found' })
    }

    res.status(200).json({ message: 'Meal removed from plan' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to remove meal' })
  }
}
