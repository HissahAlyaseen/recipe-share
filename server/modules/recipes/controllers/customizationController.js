import Recipe from '../models/Recipe.js'
import RecipeCustomization from '../models/RecipeCustomization.js'

// Save or update a private recipe customization
export const saveCustomization = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        message: 'Authentication required'
      })
    }

    const recipe = await Recipe.findOne({
      _id: req.params.id,
      status: 'Published'
    })

    if (!recipe) {
      return res.status(404).json({
        message: 'Recipe not found'
      })
    }

    const data = req.body

    const customization = await RecipeCustomization.findOneAndUpdate(
      {
        userId: req.user.id,
        recipeId: recipe._id
      },
      {
        originalTitle: recipe.title,
        customTitle: data.customTitle?.trim() || `${recipe.title} · My version`,
        ingredientReplaced: data.ingredientReplaced || '',
        replacementIngredient: data.replacementIngredient || '',
        substitutions: data.substitutions || [],
        personalNotes: data.personalNotes || '',
        modifiedIngredients: data.modifiedIngredients || [],
        modifiedInstructions: data.modifiedInstructions || [],
        personalTags: data.personalTags || [],
        collectionId: data.collectionId || null,
        collectionName: data.collectionName || '',
        allergenNotes: data.allergenNotes || '',
        customCookTime: data.customCookTime ?? null,
        customServings: data.customServings ?? null,
        personalRating: data.personalRating ?? 5
      },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    )

    res.status(200).json(customization)

  } catch (error) {
    if (
      error.name === 'ValidationError' ||
      error.name === 'CastError'
    ) {
      return res.status(400).json({
        message: error.message
      })
    }

    res.status(500).json({
      message: 'Failed to save customization'
    })
  }
}
export const getCustomization = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        message: 'Authentication required'
      })
    }

    const customization = await RecipeCustomization.findOne({
      userId: req.user.id,
      recipeId: req.params.id
    })

    if (!customization) {
      return res.status(404).json({
        message: 'Customization not found'
      })
    }

    res.status(200).json(customization)

  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        message: 'Invalid ID'
      })
    }

    res.status(500).json({
      message: 'Failed to retrieve customization'
    })
  }
}
export const deleteCustomization = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        message: 'Authentication required'
      })
    }

    await RecipeCustomization.deleteOne({
      userId: req.user.id,
      recipeId: req.params.id
    })

    res.status(200).json({
      message: 'Customization removed successfully'
    })

  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        message: 'Invalid ID'
      })
    }

    res.status(500).json({
      message: 'Failed to remove customization'
    })
  }
}