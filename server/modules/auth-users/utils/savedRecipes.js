import Bookmark from '../models/Bookmark.js'
import Cookbook from '../models/Cookbook.js'

// Bookmarks and cookbooks describe the same "saved recipes", so they are
// kept in step the way the Personal Cookbook page expects:
// - putting a recipe in a cookbook also bookmarks it
// - removing a bookmark also takes the recipe out of the user's cookbooks
// - removing a recipe from one cookbook, or deleting a cookbook, keeps
//   the bookmark

// Creates the bookmark only if it is missing. Timestamps are set by hand
// because automatic ones would also bump updatedAt on an existing bookmark.
export const ensureBookmarked = (userId, recipeId) => {
  const now = new Date()
  return Bookmark.updateOne(
    { userId, recipeId },
    { $setOnInsert: { userId, recipeId, createdAt: now, updatedAt: now } },
    { upsert: true, timestamps: false }
  )
}

export const removeFromUserCookbooks = (userId, recipeId) =>
  Cookbook.updateMany(
    { userId, recipeIds: recipeId },
    { $pull: { recipeIds: recipeId } }
  )

// recipeId -> ids of the user's cookbooks that contain it, for the
// collectionIds field the front end keeps on each bookmark.
export const getCookbookIdsByRecipe = async userId => {
  const cookbooks = await Cookbook.find({ userId }, 'recipeIds').lean()
  const byRecipe = new Map()

  for (const cookbook of cookbooks) {
    for (const recipeId of cookbook.recipeIds) {
      const key = String(recipeId)
      if (!byRecipe.has(key)) byRecipe.set(key, [])
      byRecipe.get(key).push(String(cookbook._id))
    }
  }

  return byRecipe
}
