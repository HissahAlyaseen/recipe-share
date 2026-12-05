import mongoose from 'mongoose'

export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner']

// One document = one filled meal slot in a user's weekly planner,
// e.g. "Leen, 2026-12-07, lunch -> recipe X".
// An empty slot simply has no document.
const mealPlanEntrySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Stored as a "YYYY-MM-DD" string (same key the front-end uses), not a
  // Date, so time zones can never move a meal to the previous day.
  date: {
    type: String,
    required: true,
    match: /^\d{4}-\d{2}-\d{2}$/
  },
  mealType: {
    type: String,
    required: true,
    enum: MEAL_TYPES
  },
  recipeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recipe',
    required: true
  }
}, { timestamps: true })

// Each slot (user + date + meal) can hold only one recipe.
// This index also makes "get my plan for this week" queries fast.
mealPlanEntrySchema.index(
  { userId: 1, date: 1, mealType: 1 },
  { unique: true }
)

export default mongoose.model('MealPlanEntry', mealPlanEntrySchema)
