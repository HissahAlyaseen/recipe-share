import Bookmark from '../models/Bookmark.js'
import Cookbook from '../models/Cookbook.js'

// Removes a deleted recipe from every user's bookmarks and cookbooks.
// Call it after a recipe is deleted (by its author or by an admin):
//
//   await removeRecipeFromUserData(recipe._id)
//
// Lists already skip recipes that no longer exist, so this keeps the
// database clean rather than fixing something visible.
export const removeRecipeFromUserData = async recipeId => {
  await Promise.all([
    Bookmark.deleteMany({ recipeId }),
    Cookbook.updateMany(
      { recipeIds: recipeId },
      { $pull: { recipeIds: recipeId } }
    )
  ])
}
