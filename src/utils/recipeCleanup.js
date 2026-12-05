import Review from '../models/Review.js'
import MealPlanEntry from '../models/MealPlanEntry.js'

// Deletes everything in this module that points at a recipe.

//
//   await removeRecipeInteractions(recipe._id)
//
export const removeRecipeInteractions = async recipeId => {
  await Promise.all([
    Review.deleteMany({ recipeId }),
    MealPlanEntry.deleteMany({ recipeId })
  ])
}
