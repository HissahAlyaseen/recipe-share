import express from 'express'
import { requireAuth } from '../../../middleware/auth.js'
import { validateIdParam } from '../validators/idValidator.js'
import {
  getBookmarks,
  addBookmark,
  removeBookmark
} from '../controllers/bookmarkController.js'

// Mounted at /api/bookmarks in app.js. Always scoped to the logged-in user.
const router = express.Router()

router.use(requireAuth)

router.get('/', getBookmarks)
router.post('/', addBookmark)
router.delete('/:recipeId', validateIdParam('recipeId'), removeBookmark)

export default router
