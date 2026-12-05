import { savedRecipesApi as api } from './savedRecipesApi.js'
import { tokenStorage } from './authApi.js'
import { bookmarkStorage, BOOKMARKS_UPDATED_EVENT } from './bookmarkStorage.js'
import { cookbookStorage, COOKBOOK_UPDATED_EVENT } from './cookbookStorage.js'
import { savedRecipeCards } from './savedRecipeCards.js'
import { isServerRecipeId, toRecipeId } from '../utils/recipeIds.js'

/*
 * Keeps the logged-in user's bookmarks and cookbooks in MongoDB in step with
 * the Personal Cookbook pages.
 *
 * The pages keep using bookmarkStorage and cookbookStorage (localStorage)
 * exactly as before. This module:
 * 1. at login loads GET /api/bookmarks and GET /api/cookbooks into them;
 * 2. after every local change compares them with the last known server state
 *    and sends only the differences (POST/PUT/DELETE);
 * 3. if a request fails, loads the server state again so the page shows what
 *    is really saved.
 *
 * Only recipes from the API (ObjectId ids) are sent; the sample recipes with
 * number ids stay local, since the server does not know them.
 */

const DEFAULT_ICON = '📁'
const DEBOUNCE_MS = 250

let session = null
let applyingServerState = false
let timer = null
let running = false
let runAgain = false

const recipeIdOf = (recipe) => toRecipeId(recipe?._id ?? recipe?.id ?? recipe)
const text = (value) => String(value ?? '').trim()

// The session is still the one that started the work and the user did not
// log out or reset the browser storage in the meantime.
const isCurrent = (s) => session === s && tokenStorage.get() === s.token

const ignoreStatus = (...statuses) => (err) => {
  if (!statuses.includes(err.status)) throw err
}

// Local writes made from server data must not be sent back to the server.
function quietly(write) {
  applyingServerState = true
  try {
    write()
  } finally {
    applyingServerState = false
  }
}

function rememberCookbook(s, cookbook) {
  s.cookbooks.set(String(cookbook._id), {
    name: text(cookbook.name),
    description: text(cookbook.description),
    icon: text(cookbook.icon) || DEFAULT_ICON,
    recipeIds: new Set((cookbook.recipeIds || []).map(recipeIdOf).filter(Boolean))
  })
  savedRecipeCards.remember(...(cookbook.recipeIds || []).filter((r) => r && typeof r === 'object'))
}

async function pull(s) {
  const [bookmarks, cookbooks] = await Promise.all([
    api.getBookmarks(s.token),
    api.getCookbooks(s.token)
  ])
  if (!isCurrent(s)) return

  savedRecipeCards.remember(...bookmarks.map((b) => b.recipeId).filter(Boolean))
  s.bookmarks = new Set(bookmarks.map((b) => recipeIdOf(b.recipeId)))
  s.cookbooks = new Map()
  cookbooks.forEach((cookbook) => rememberCookbook(s, cookbook))
  s.pulled = true

  quietly(() => {
    bookmarkStorage.replaceServerBookmarks(
      s.userId,
      bookmarks.map((b) => ({ recipeId: recipeIdOf(b.recipeId), createdAt: b.createdAt }))
    )
    cookbookStorage.replaceServerCollections(s.userId, cookbooks)
  })
}

async function push(s) {
  const { token, userId } = s
  const collections = cookbookStorage.getRawUserCollections(userId)
  const localBookmarks = new Set(
    bookmarkStorage
      .getUserBookmarks(userId)
      .map((b) => toRecipeId(b.recipeId))
      .filter(isServerRecipeId)
  )

  // 1. Cookbooks created on this page
  for (const col of collections.filter((c) => !c.serverId)) {
    try {
      const created = await api.createCookbook(token, {
        name: text(col.name),
        description: text(col.description),
        icon: text(col.icon) || DEFAULT_ICON
      })
      if (!isCurrent(s)) return
      rememberCookbook(s, created)
      col.serverId = String(created._id)
      quietly(() => cookbookStorage.setCollectionServerId(userId, col.id, col.serverId))
    } catch (err) {
      // The server refused this cookbook (e.g. name already used): drop it
      // locally, otherwise it would be retried on every change.
      if (err.status !== 400 && err.status !== 409) throw err
      console.warn(`Cookbook "${col.name}" was not saved: ${err.message}`)
      quietly(() => cookbookStorage.deleteCollection(userId, col.id))
      col.removed = true
    }
  }

  // 2. New bookmarks
  for (const recipeId of localBookmarks) {
    if (s.bookmarks.has(recipeId)) continue
    const bookmark = await api.addBookmark(token, recipeId).catch(ignoreStatus(409))
    if (!isCurrent(s)) return
    if (bookmark?.recipeId) savedRecipeCards.remember(bookmark.recipeId)
    s.bookmarks.add(recipeId)
  }

  // 3. Removed bookmarks (the server also takes them out of every cookbook)
  for (const recipeId of [...s.bookmarks]) {
    if (localBookmarks.has(recipeId)) continue
    await api.removeBookmark(token, recipeId).catch(ignoreStatus(404))
    if (!isCurrent(s)) return
    s.bookmarks.delete(recipeId)
    s.cookbooks.forEach((cookbook) => cookbook.recipeIds.delete(recipeId))
  }

  // 4. Renamed cookbooks and recipes added to or removed from a cookbook
  for (const col of collections) {
    const server = col.serverId && !col.removed ? s.cookbooks.get(col.serverId) : null
    if (!server) continue

    const changes = {}
    if (text(col.name) !== server.name) changes.name = text(col.name)
    if (text(col.description) !== server.description) changes.description = text(col.description)
    if ((text(col.icon) || DEFAULT_ICON) !== server.icon) changes.icon = text(col.icon) || DEFAULT_ICON
    if (Object.keys(changes).length > 0) {
      const updated = await api.updateCookbook(token, col.serverId, changes)
      if (!isCurrent(s)) return
      rememberCookbook(s, updated)
    }

    const wanted = new Set((col.recipeIds || []).map(toRecipeId).filter(isServerRecipeId))
    for (const recipeId of wanted) {
      if (s.cookbooks.get(col.serverId).recipeIds.has(recipeId)) continue
      const updated = await api.addRecipeToCookbook(token, col.serverId, recipeId)
      if (!isCurrent(s)) return
      rememberCookbook(s, updated)
      s.bookmarks.add(recipeId)
    }
    for (const recipeId of [...s.cookbooks.get(col.serverId).recipeIds]) {
      if (wanted.has(recipeId)) continue
      await api.removeRecipeFromCookbook(token, col.serverId, recipeId).catch(ignoreStatus(404))
      if (!isCurrent(s)) return
      s.cookbooks.get(col.serverId).recipeIds.delete(recipeId)
    }
  }

  // 5. Deleted cookbooks
  const kept = new Set(collections.filter((c) => !c.removed).map((c) => c.serverId).filter(Boolean))
  for (const serverId of [...s.cookbooks.keys()]) {
    if (kept.has(serverId)) continue
    await api.deleteCookbook(token, serverId).catch(ignoreStatus(404))
    if (!isCurrent(s)) return
    s.cookbooks.delete(serverId)
  }
}

async function syncOnce(s) {
  try {
    if (!s.pulled) {
      await pull(s)
      return
    }
    await push(s)
  } catch (err) {
    if (!isCurrent(s)) return
    console.warn('Could not save cookbook changes to the server:', err.message)
    // 401/403: the token is no longer valid; AuthContext logs out on the next load.
    if (err.status === 401 || err.status === 403) return
    try {
      await pull(s)
    } catch (pullErr) {
      console.warn('Could not reload saved recipes from the server:', pullErr.message)
    }
  }
}

async function drain() {
  if (running) {
    runAgain = true
    return
  }
  running = true
  try {
    do {
      runAgain = false
      const s = session
      if (!s || !isCurrent(s)) break
      await syncOnce(s)
    } while (runAgain)
  } finally {
    running = false
  }
}

function scheduleSync() {
  if (!session || applyingServerState) return
  clearTimeout(timer)
  timer = setTimeout(drain, DEBOUNCE_MS)
}

export function startSavedRecipesSync(token, userId) {
  stopSavedRecipesSync()
  if (!token || !userId) return Promise.resolve()
  const s = {
    token,
    userId: String(userId),
    pulled: false,
    bookmarks: new Set(),
    cookbooks: new Map()
  }
  session = s
  window.addEventListener(BOOKMARKS_UPDATED_EVENT, scheduleSync)
  window.addEventListener(COOKBOOK_UPDATED_EVENT, scheduleSync)
  return drain()
}

export function stopSavedRecipesSync() {
  session = null
  clearTimeout(timer)
  window.removeEventListener(BOOKMARKS_UPDATED_EVENT, scheduleSync)
  window.removeEventListener(COOKBOOK_UPDATED_EVENT, scheduleSync)
}
