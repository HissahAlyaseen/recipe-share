import Cookbook from '../models/Cookbook.js'
import Recipe from '../../recipes/models/Recipe.js'
import { RECIPE_CARD_FIELDS, PUBLISHED_ONLY } from '../utils/recipeSummary.js'
import { ensureBookmarked } from '../utils/savedRecipes.js'

const CASE_INSENSITIVE = { locale: 'en', strength: 2 }
const DUPLICATE_NAME = 'You already have a cookbook with this name'

// Replaces recipeIds with recipe cards. Hidden or deleted recipes drop
// out of the array but stay stored, so they return if republished.
const withRecipes = query =>
  query.populate({
    path: 'recipeIds',
    select: RECIPE_CARD_FIELDS,
    match: PUBLISHED_ONLY
  })

// Cookbooks are private: another user's cookbook answers 404, the same
// as one that does not exist, so ids can not be probed.
const findOwnCookbook = (req, res) =>
  Cookbook.findOne({ _id: req.params.id, userId: req.user.id })
    .then(cookbook => {
      if (!cookbook) res.status(404).json({ message: 'Cookbook not found' })
      return cookbook
    })

const nameTaken = (userId, name, exceptId = null) => {
  const filter = { userId, name }
  if (exceptId) filter._id = { $ne: exceptId }
  return Cookbook.exists(filter).collation(CASE_INSENSITIVE)
}

// Get the logged-in user's cookbooks, oldest first
// GET /api/cookbooks
export const getCookbooks = async (req, res) => {
  try {
    const cookbooks = await withRecipes(
      Cookbook.find({ userId: req.user.id }).sort({ createdAt: 1 })
    )

    res.status(200).json(cookbooks)
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve cookbooks' })
  }
}

// Get one cookbook with its recipes
// GET /api/cookbooks/:id
export const getCookbook = async (req, res) => {
  try {
    const cookbook = await withRecipes(
      Cookbook.findOne({ _id: req.params.id, userId: req.user.id })
    )

    if (!cookbook) {
      return res.status(404).json({ message: 'Cookbook not found' })
    }

    res.status(200).json(cookbook)
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve cookbook' })
  }
}

// Create a cookbook
// POST /api/cookbooks   body: { name, description?, icon? }
export const createCookbook = async (req, res) => {
  try {
    const name = req.body.name.trim()

    if (await nameTaken(req.user.id, name)) {
      return res.status(409).json({ message: DUPLICATE_NAME })
    }

    const cookbook = await Cookbook.create({
      userId: req.user.id,
      name,
      description: req.body.description?.trim() ?? '',
      icon: req.body.icon?.trim() || undefined
    })

    res.status(201).json(cookbook)
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: DUPLICATE_NAME })
    }

    res.status(500).json({ message: 'Failed to create cookbook' })
  }
}

// Rename a cookbook or change its description or icon
// PUT /api/cookbooks/:id
export const updateCookbook = async (req, res) => {
  try {
    const cookbook = await findOwnCookbook(req, res)
    if (!cookbook) return

    for (const field of ['name', 'description', 'icon']) {
      if (Object.hasOwn(req.body, field)) {
        cookbook[field] = req.body[field].trim()
      }
    }

    if (cookbook.isModified('name') &&
      await nameTaken(req.user.id, cookbook.name, cookbook._id)) {
      return res.status(409).json({ message: DUPLICATE_NAME })
    }

    await cookbook.save()
    await withRecipes(cookbook)

    res.status(200).json(cookbook)
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: DUPLICATE_NAME })
    }

    res.status(500).json({ message: 'Failed to update cookbook' })
  }
}

// Delete a cookbook (its recipes and bookmarks are not touched)
// DELETE /api/cookbooks/:id
export const deleteCookbook = async (req, res) => {
  try {
    const { deletedCount } = await Cookbook.deleteOne({
      _id: req.params.id,
      userId: req.user.id
    })

    if (deletedCount === 0) {
      return res.status(404).json({ message: 'Cookbook not found' })
    }

    res.status(200).json({ message: 'Cookbook deleted' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete cookbook' })
  }
}

// Add a recipe to a cookbook (adding it twice changes nothing).
// The recipe is bookmarked too if it was not already.
// POST /api/cookbooks/:id/recipes/:recipeId
export const addRecipeToCookbook = async (req, res) => {
  try {
    const cookbook = await findOwnCookbook(req, res)
    if (!cookbook) return

    const { recipeId } = req.params
    const recipe = await Recipe.exists({ _id: recipeId, ...PUBLISHED_ONLY })
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' })
    }

    cookbook.recipeIds.addToSet(recipeId)
    await cookbook.save()
    await ensureBookmarked(req.user.id, recipeId)
    await withRecipes(cookbook)

    res.status(200).json(cookbook)
  } catch (error) {
    res.status(500).json({ message: 'Failed to add recipe to cookbook' })
  }
}

// Remove a recipe from a cookbook
// DELETE /api/cookbooks/:id/recipes/:recipeId
export const removeRecipeFromCookbook = async (req, res) => {
  try {
    const cookbook = await findOwnCookbook(req, res)
    if (!cookbook) return

    const { recipeId } = req.params
    if (!cookbook.recipeIds.some(id => id.equals(recipeId))) {
      return res.status(404).json({ message: 'Recipe is not in this cookbook' })
    }

    cookbook.recipeIds.pull(recipeId)
    await cookbook.save()
    await withRecipes(cookbook)

    res.status(200).json(cookbook)
  } catch (error) {
    res.status(500).json({ message: 'Failed to remove recipe from cookbook' })
  }
}
