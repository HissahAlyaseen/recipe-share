import { removeRecipeFromUserData } from '../../auth-users/utils/recipeCleanup.js'
import { removeRecipeInteractions } from '../../interactions/recipeCleanup.js'
import Recipe from '../models/Recipe.js'
import { ingredientSubstitutions } from '../data/ingredientSubstitutions.js'
import RecipeCustomization from '../models/RecipeCustomization.js'
// Get all published recipes
export const getAllRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find({
      status: 'Published'
    }).sort({ createdAt: -1 })

    res.status(200).json(recipes)
  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve recipes'
    })
  }
}
// Get a single published recipe by ID
export const getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findOne({
      _id: req.params.id,
      status: 'Published'
    })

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
      message: 'Failed to retrieve recipe'
    })
  }
}
// Create a new recipe
export const createRecipe = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        message: 'Authentication required'
      })
    }

    const recipe = await Recipe.create({
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      cuisine: req.body.cuisine,
      ingredients: req.body.ingredients,
      ingredientItems: req.body.ingredientItems,
      instructions: req.body.instructions,
      dietaryTags: req.body.dietaryTags,
      cookingTime: req.body.cookingTime,
      prepTime: req.body.prepTime,
      servings: req.body.servings,
      difficulty: req.body.difficulty,
      image: req.body.image,
      status: 'Published',
      authorId: req.user.id,
      authorName: req.user.name
    })

    res.status(201).json(recipe)
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: error.message
      })
    }

    res.status(500).json({
      message: 'Failed to create recipe'
    })
  }
}
// Update an existing recipe
export const updateRecipe = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        message: 'Authentication required'
      })
    }

    const recipe = await Recipe.findById(req.params.id)

    if (!recipe) {
      return res.status(404).json({
        message: 'Recipe not found'
      })
    }

    if (String(recipe.authorId) !== String(req.user.id)) {
      return res.status(403).json({
        message: 'You can only edit your own recipes'
      })
    }

    const allowedFields = [
      'title', 'description', 'category', 'cuisine',
      'ingredients', 'ingredientItems', 'instructions',
      'dietaryTags', 'cookingTime', 'prepTime',
      'servings', 'difficulty', 'image'
    ]

    allowedFields.forEach(field => {
      if (Object.hasOwn(req.body, field)) {
        recipe[field] = req.body[field]
      }
    })

    await recipe.save()

    res.status(200).json(recipe)
  } catch (error) {
    if (error.name === 'ValidationError' ||
      error.name === 'CastError') {
      return res.status(400).json({
        message: error.message
      })
    }

    res.status(500).json({
      message: 'Failed to update recipe'
    })
  }
}
// Delete a recipe
export const deleteRecipe = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        message: 'Authentication required'
      })
    }

    const recipe = await Recipe.findById(req.params.id)

    if (!recipe) {
      return res.status(404).json({
        message: 'Recipe not found'
      })
    }

    if (String(recipe.authorId) !== String(req.user.id)) {
      return res.status(403).json({
        message: 'You can only delete your own recipes'
      })
    }

    await recipe.deleteOne()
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
// Search and filter published recipes
export const searchRecipes = async (req, res) => {
  try {
    const { title, category, dietaryTags } = req.query

    const filter = {
      status: 'Published'
    }

    if (typeof title === 'string' && title.trim()) {
      const safeTitle = title.trim().replace(
        /[.*+?^${}()|[\]\\]/g, '\\$&'
      )

      filter.title = {
        $regex: safeTitle,
        $options: 'i'
      }
    }

    if (typeof category === 'string' && category.trim()) {
      filter.category = category.trim()
    }

    if (typeof dietaryTags === 'string' && dietaryTags.trim()) {
      filter.dietaryTags = {
        $all: dietaryTags.split(',').map(tag => tag.trim())
      }
    }

    const recipes = await Recipe.find(filter)
      .sort({ createdAt: -1 })

    res.status(200).json(recipes)
  } catch (error) {
    res.status(500).json({
      message: 'Failed to search recipes'
    })
  }
}
// Get ingredient substitutions for a recipe
export const getRecipeSubstitutions = async (req, res) => {
  try {
    const recipe = await Recipe.findOne({
      _id: req.params.id,
      status: 'Published'
    })

    if (!recipe) {
      return res.status(404).json({
        message: 'Recipe not found'
      })
    }

    const ingredients = recipe.ingredientItems.length > 0
      ? recipe.ingredientItems.map(item => item.name)
      : recipe.ingredients

    const suggestions = ingredients.flatMap(name => {
      if (!name?.trim()) return []

      const matchedKey = Object.keys(ingredientSubstitutions)
        .find(key => key.toLowerCase() === name.trim().toLowerCase())

      if (!matchedKey) return []

      return [{
        ingredient: name,
        alternatives: ingredientSubstitutions[matchedKey]
      }]
    })

    res.status(200).json(suggestions)
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        message: 'Invalid recipe ID'
      })
    }

    res.status(500).json({
      message: 'Failed to retrieve substitutions'
    })
  }
}