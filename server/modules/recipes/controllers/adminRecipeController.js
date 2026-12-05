import { removeRecipeFromUserData } from '../../auth-users/utils/recipeCleanup.js'
import { removeRecipeInteractions } from '../../interactions/recipeCleanup.js'
import Recipe from '../models/Recipe.js'
import RecipeCustomization from '../models/RecipeCustomization.js'
// Get all recipes for admin
export const getAdminRecipes = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        message: 'Authentication required'
      })
    }

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Admin access required'
      })
    }

    const recipes = await Recipe.find()
      .sort({ createdAt: -1 })

    res.status(200).json(recipes)

  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve recipes'
    })
  }
}
// Update recipe publication status
export const updateRecipeStatus = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        message: 'Authentication required'
      })
    }

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Admin access required'
      })
    }

    const { status } = req.body

    if (!['Published', 'Hidden'].includes(status)) {
      return res.status(400).json({
        message: 'Invalid recipe status'
      })
    }

    const recipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )

    if (!recipe) {
      return res.status(404).json({
        message: 'Recipe not found'
      })
    }

    res.status(200).json(recipe)

  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        message: 'Invalid recipe ID'
      })
    }

    res.status(500).json({
      message: 'Failed to update recipe status'
    })
  }
}
// Delete any recipe as admin
export const adminDeleteRecipe = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        message: 'Authentication required'
      })
    }

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Admin access required'
      })
    }

    const recipe = await Recipe.findByIdAndDelete(
      req.params.id
    )

    if (!recipe) {
      return res.status(404).json({
        message: 'Recipe not found'
      })
    }

    await RecipeCustomization.deleteMany({ recipeId: recipe._id })
    await removeRecipeInteractions(recipe._id)
    await removeRecipeFromUserData(recipe._id)

    res.status(200).json({
      message: 'Recipe deleted successfully'
    })

  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        message: 'Invalid recipe ID'
      })
    }

    res.status(500).json({
      message: 'Failed to delete recipe'
    })
  }
}