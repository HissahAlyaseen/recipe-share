import { apiRequest } from './authApi.js'

const path = (...parts) => parts.map((part) => encodeURIComponent(part)).join('/')

// Bookmarks and cookbooks of the logged-in user (/api/bookmarks, /api/cookbooks).
// Recipes in the responses come as recipe cards (title, image, times, tags...).
export const savedRecipesApi = {
  getBookmarks(token) {
    return apiRequest('/bookmarks', { token })
  },

  addBookmark(token, recipeId) {
    return apiRequest('/bookmarks', { method: 'POST', body: { recipeId }, token })
  },

  removeBookmark(token, recipeId) {
    return apiRequest(`/bookmarks/${path(recipeId)}`, { method: 'DELETE', token })
  },

  getCookbooks(token) {
    return apiRequest('/cookbooks', { token })
  },

  // data: { name, description?, icon? }
  createCookbook(token, data) {
    return apiRequest('/cookbooks', { method: 'POST', body: data, token })
  },

  updateCookbook(token, cookbookId, data) {
    return apiRequest(`/cookbooks/${path(cookbookId)}`, { method: 'PUT', body: data, token })
  },

  deleteCookbook(token, cookbookId) {
    return apiRequest(`/cookbooks/${path(cookbookId)}`, { method: 'DELETE', token })
  },

  addRecipeToCookbook(token, cookbookId, recipeId) {
    return apiRequest(`/cookbooks/${path(cookbookId, 'recipes', recipeId)}`, { method: 'POST', token })
  },

  removeRecipeFromCookbook(token, cookbookId, recipeId) {
    return apiRequest(`/cookbooks/${path(cookbookId, 'recipes', recipeId)}`, { method: 'DELETE', token })
  }
}
