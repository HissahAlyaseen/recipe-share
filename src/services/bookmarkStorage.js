import { STORAGE_KEYS } from './storageKeys.js'
import { findSavedRecipe } from './savedRecipeCards.js'
import { toRecipeId, isSameRecipeId } from '../utils/recipeIds.js'

/**
 * Default Bookmarks Dataset
 * Conforms to Bookmark Data Model:
 * - id: unique bookmark ID
 * - userId: owner user ID
 * - recipeId: original recipe ID (number for sample recipes, ObjectId string for API recipes)
 * - createdAt: ISO timestamp
 * - collectionIds: optional array of assigned cookbook collections
 */
export const DEFAULT_BOOKMARKS = [
  {
    id: 'bm_user-1_1',
    userId: 'user-1',
    recipeId: 1,
    createdAt: '2026-10-16T10:00:00.000Z',
    collectionIds: ['col-1', 'col-3']
  },
  {
    id: 'bm_user-1_2',
    userId: 'user-1',
    recipeId: 2,
    createdAt: '2026-10-18T14:00:00.000Z',
    collectionIds: ['col-2', 'col-3']
  },
  {
    id: 'bm_user-1_4',
    userId: 'user-1',
    recipeId: 4,
    createdAt: '2026-10-20T09:30:00.000Z',
    collectionIds: ['col-1']
  },
  {
    id: 'bm_user-1_5',
    userId: 'user-1',
    recipeId: 5,
    createdAt: '2026-10-22T11:15:00.000Z',
    collectionIds: ['col-1']
  }
]

// --- Helper Functions ---

function cloneBookmarks(list) {
  return list.map((b) => ({
    ...b,
    collectionIds: Array.isArray(b.collectionIds) ? [...b.collectionIds] : []
  }))
}

function getStoredBookmarks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BOOKMARKS)
    if (!raw) {
      const defaults = cloneBookmarks(DEFAULT_BOOKMARKS)
      localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(defaults))
      return defaults
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? cloneBookmarks(parsed) : cloneBookmarks(DEFAULT_BOOKMARKS)
  } catch (err) {
    console.error('Failed to read bookmarks from localStorage:', err)
    return cloneBookmarks(DEFAULT_BOOKMARKS)
  }
}

export const BOOKMARKS_UPDATED_EVENT = 'recipe-share:bookmarks-updated'

function persistBookmarks(list) {
  try {
    localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(list))
    if (
      typeof window !== 'undefined' &&
      typeof window.dispatchEvent === 'function' &&
      typeof CustomEvent !== 'undefined'
    ) {
      window.dispatchEvent(new CustomEvent(BOOKMARKS_UPDATED_EVENT))
    }
  } catch (err) {
    console.error('Failed to persist bookmarks to localStorage:', err)
  }
}

// --- Bookmark Service API ---

export const bookmarkStorage = {
  /**
   * Get all bookmarks across all users (internal/admin use).
   */
  getAllBookmarks() {
    return getStoredBookmarks()
  },

  /**
   * Get all bookmarks for a specific user (User Isolation).
   */
  getUserBookmarks(userId) {
    if (!userId) return []
    const all = getStoredBookmarks()
    return all.filter((b) => String(b.userId) === String(userId))
  },

  /**
   * Get array of recipe IDs bookmarked by the user.
   * Cleans up orphaned recipe IDs if a recipe was deleted.
   */
  getUserBookmarkedRecipeIds(userId) {
    if (!userId) return []
    const bookmarks = this.getUserBookmarks(userId)
    return bookmarks
      .map((b) => toRecipeId(b.recipeId))
      .filter((id) => id !== null && findSavedRecipe(id) !== null)
  },

  /**
   * Check whether a specific recipe is bookmarked by the user.
   */
  isBookmarked(userId, recipeId) {
    if (!userId || recipeId === undefined || recipeId === null) return false
    const bookmarks = this.getUserBookmarks(userId)
    return bookmarks.some((b) => isSameRecipeId(b.recipeId, recipeId))
  },

  /**
   * Get specific bookmark record for (userId, recipeId).
   */
  getBookmark(userId, recipeId) {
    if (!userId || recipeId === undefined || recipeId === null) return null
    const bookmarks = this.getUserBookmarks(userId)
    return bookmarks.find((b) => isSameRecipeId(b.recipeId, recipeId)) || null
  },

  /**
   * Add a recipe bookmark.
   * Business Rules:
   * 1. Does not duplicate or modify original recipe.
   * 2. Prevents duplicate bookmarks for the same user and recipe.
   * 3. Attaches optional collection IDs.
   */
  addBookmark(userId, recipeId, collectionIds = []) {
    if (!userId) throw new Error('User ID is required to bookmark a recipe.')
    if (recipeId === undefined || recipeId === null) {
      throw new Error('Recipe ID is required.')
    }

    const numId = toRecipeId(recipeId)
    if (numId === null) throw new Error('Invalid recipe ID.')

    const all = getStoredBookmarks()
    const existingIndex = all.findIndex(
      (b) => String(b.userId) === String(userId) && isSameRecipeId(b.recipeId, numId)
    )

    // Prevent duplicate bookmarks: return existing if already saved
    if (existingIndex >= 0) {
      const existing = all[existingIndex]
      // Merge any newly specified collection IDs without duplicating
      if (Array.isArray(collectionIds) && collectionIds.length > 0) {
        const mergedCols = Array.from(new Set([...(existing.collectionIds || []), ...collectionIds]))
        existing.collectionIds = mergedCols
        all[existingIndex] = existing
        persistBookmarks(all)
      }
      return { bookmark: existing, isNew: false }
    }

    // Create new bookmark entry
    const newBookmark = {
      id: `bm_${userId}_${numId}_${Date.now()}`,
      userId: String(userId),
      recipeId: numId,
      createdAt: new Date().toISOString(),
      collectionIds: Array.isArray(collectionIds) ? Array.from(new Set(collectionIds)) : []
    }

    all.push(newBookmark)
    persistBookmarks(all)
    return { bookmark: newBookmark, isNew: true }
  },

  /**
   * Remove a bookmark for a specific recipe and user.
   */
  removeBookmark(userId, recipeId) {
    if (!userId || recipeId === undefined || recipeId === null) return false

    const all = getStoredBookmarks()
    const initialLen = all.length
    const filtered = all.filter(
      (b) => !(String(b.userId) === String(userId) && isSameRecipeId(b.recipeId, recipeId))
    )

    if (filtered.length !== initialLen) {
      persistBookmarks(filtered)
      return true
    }
    return false
  },

  /**
   * Toggle bookmark status.
   * Returns: { isBookmarked: boolean, bookmark: object | null, message: string }
   */
  toggleBookmark(userId, recipeId, collectionIds = []) {
    const isCurrentlySaved = this.isBookmarked(userId, recipeId)
    const recipe = findSavedRecipe(recipeId)
    const title = recipe?.title ? `"${recipe.title}"` : 'Recipe'

    if (isCurrentlySaved) {
      this.removeBookmark(userId, recipeId)
      return {
        isBookmarked: false,
        bookmark: null,
        message: `Removed ${title} from your saved recipes.`
      }
    } else {
      const { bookmark } = this.addBookmark(userId, recipeId, collectionIds)
      return {
        isBookmarked: true,
        bookmark,
        message: `Saved ${title} to your Personal Cookbook!`
      }
    }
  },

  /**
   * Update collection assignments for an existing bookmark.
   */
  updateBookmarkCollections(userId, recipeId, collectionIds = []) {
    const all = getStoredBookmarks()
    const index = all.findIndex(
      (b) => String(b.userId) === String(userId) && isSameRecipeId(b.recipeId, recipeId)
    )

    if (index === -1) {
      return this.addBookmark(userId, recipeId, collectionIds).bookmark
    }

    all[index].collectionIds = Array.from(new Set(collectionIds))
    persistBookmarks(all)
    return all[index]
  },

  /**
   * Remove all bookmark records referencing a deleted recipe across all users.
   */
  removeAllForRecipe(recipeId) {
    if (recipeId === undefined || recipeId === null) return 0
    const strId = String(recipeId).trim()
    if (!strId) return 0
    const numId = Number(strId)

    const all = getStoredBookmarks()
    const filtered = all.filter((b) => {
      const bStr = String(b.recipeId ?? '').trim()
      if (!bStr) return true
      const bNum = Number(bStr)
      if (!Number.isNaN(numId) && !Number.isNaN(bNum)) {
        return bNum !== numId
      }
      return bStr !== strId
    })

    const removedCount = all.length - filtered.length
    if (removedCount > 0) {
      persistBookmarks(filtered)
    }
    return removedCount
  },

  /**
   * Replace a user's bookmarks of API recipes with the list from GET /api/bookmarks.
   * Bookmarks of sample recipes (number ids) are kept as they are.
   * serverBookmarks: [{ recipeId, createdAt }]
   */
  replaceServerBookmarks(userId, serverBookmarks = []) {
    if (!userId) return
    const all = getStoredBookmarks()
    const others = all.filter(
      (b) => String(b.userId) !== String(userId) || typeof toRecipeId(b.recipeId) === 'number'
    )
    const previous = new Map(
      all
        .filter((b) => String(b.userId) === String(userId))
        .map((b) => [toRecipeId(b.recipeId), b])
    )
    const fromServer = serverBookmarks.map(({ recipeId, createdAt }) => {
      const id = toRecipeId(recipeId)
      const old = previous.get(id)
      return {
        id: old?.id || `bm_${userId}_${id}`,
        userId: String(userId),
        recipeId: id,
        createdAt: createdAt || old?.createdAt || new Date().toISOString(),
        collectionIds: old?.collectionIds || []
      }
    })
    persistBookmarks([...others, ...fromServer])
  },

  /**
   * Reset to default bookmarks dataset.
   */
  resetDefaults() {
    const defaults = cloneBookmarks(DEFAULT_BOOKMARKS)
    persistBookmarks(defaults)
    return defaults
  }
}

