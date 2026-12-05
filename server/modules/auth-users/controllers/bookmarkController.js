import Bookmark from '../models/Bookmark.js'
import Recipe from '../../recipes/models/Recipe.js'
import { isObjectId } from '../validators/idValidator.js'
import { RECIPE_CARD_FIELDS, PUBLISHED_ONLY } from '../utils/recipeSummary.js'

const populateRecipe = query =>
  query.populate({
    path: 'recipeId',
    select: RECIPE_CARD_FIELDS,
    match: PUBLISHED_ONLY
  })

// Get the logged-in user's bookmarks, newest first
// GET /api/bookmarks
export const getBookmarks = async (req, res) => {
  try {
    const bookmarks = await populateRecipe(
      Bookmark.find({ userId: req.user.id }).sort({ createdAt: -1 })
    )

    // Recipes hidden by an admin or deleted come back as null
    const visible = bookmarks.filter(bookmark => bookmark.recipeId)

    res.status(200).json(visible)
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve bookmarks' })
  }
}

// Bookmark a recipe
// POST /api/bookmarks   body: { "recipeId": "..." }
export const addBookmark = async (req, res) => {
  try {
    const { recipeId } = req.body ?? {}

    if (!isObjectId(recipeId)) {
      return res.status(400).json({ message: 'A valid recipeId is required' })
    }

    const recipe = await Recipe.exists({ _id: recipeId, ...PUBLISHED_ONLY })
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' })
    }

    const bookmark = await Bookmark.create({ userId: req.user.id, recipeId })
    await populateRecipe(bookmark)

    res.status(201).json(bookmark)
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Recipe is already bookmarked' })
    }

    res.status(500).json({ message: 'Failed to bookmark recipe' })
  }
}

// Remove a bookmark
// DELETE /api/bookmarks/:recipeId
export const removeBookmark = async (req, res) => {
  try {
    const { recipeId } = req.params
    const { deletedCount } = await Bookmark.deleteOne({
      userId: req.user.id,
      recipeId
    })

    if (deletedCount === 0) {
      return res.status(404).json({ message: 'Bookmark not found' })
    }

    res.status(200).json({ message: 'Bookmark removed' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to remove bookmark' })
  }
}
