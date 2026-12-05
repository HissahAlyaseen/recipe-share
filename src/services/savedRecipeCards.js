import { STORAGE_KEYS } from './storageKeys.js'
import { recipeStorage } from './recipeStorage.js'
import { isServerRecipeId, toRecipeId } from '../utils/recipeIds.js'

// Card data (title, image, times, tags...) of saved recipes that come from
// the API. The Personal Cookbook draws its cards from here, because those
// recipes are not in the local recipe list.

const CARD_FIELDS = [
  'title', 'description', 'image', 'category', 'cuisine', 'cookingTime',
  'prepTime', 'servings', 'difficulty', 'dietaryTags', 'authorId',
  'authorName', 'createdAt'
]

function readCards() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.SAVED_RECIPE_CARDS) || '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function writeCards(cards) {
  try {
    localStorage.setItem(STORAGE_KEYS.SAVED_RECIPE_CARDS, JSON.stringify(cards))
  } catch (err) {
    console.error('Failed to save recipe cards:', err)
  }
}

function toCard(recipe) {
  const id = toRecipeId(recipe?.id ?? recipe?._id)
  if (!isServerRecipeId(id) || typeof recipe.title !== 'string') return null
  const card = { id }
  for (const field of CARD_FIELDS) {
    if (recipe[field] !== undefined) card[field] = recipe[field]
  }
  if (!Array.isArray(card.dietaryTags)) card.dietaryTags = []
  return card
}

export const savedRecipeCards = {
  // Keeps the card of an API recipe; sample recipes are ignored.
  remember(...recipes) {
    const cards = readCards()
    let changed = false
    for (const recipe of recipes) {
      const card = toCard(recipe)
      if (card) {
        cards[card.id] = card
        changed = true
      }
    }
    if (changed) writeCards(cards)
  },

  get(recipeId) {
    const id = toRecipeId(recipeId)
    return isServerRecipeId(id) ? readCards()[id] || null : null
  }
}

// A saved recipe from either place: the local recipe list or the API cards.
export function findSavedRecipe(recipeId) {
  return recipeStorage.getById(recipeId) || savedRecipeCards.get(recipeId)
}
