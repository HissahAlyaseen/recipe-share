// Recipe fields needed to draw a recipe card (bookmarks and cookbooks).
// Ingredients and instructions are left out; the details page loads them.
export const RECIPE_CARD_FIELDS = [
  'title',
  'description',
  'image',
  'category',
  'cuisine',
  'cookingTime',
  'prepTime',
  'servings',
  'difficulty',
  'dietaryTags',
  'authorId',
  'authorName',
  'status'
].join(' ')

// Only published recipes are shown to users. A recipe that was hidden by
// an admin or deleted is skipped instead of breaking the list.
export const PUBLISHED_ONLY = { status: 'Published' }
