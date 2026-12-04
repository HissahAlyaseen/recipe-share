import Recipe from '../models/Recipe.js'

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