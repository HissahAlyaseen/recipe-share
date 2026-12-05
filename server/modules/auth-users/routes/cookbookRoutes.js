import express from 'express'
import { requireAuth } from '../../../middleware/auth.js'
import { validateIdParam } from '../validators/idValidator.js'
import { validateCookbook } from '../validators/cookbookValidator.js'
import {
  getCookbooks,
  getCookbook,
  createCookbook,
  updateCookbook,
  deleteCookbook,
  addRecipeToCookbook,
  removeRecipeFromCookbook
} from '../controllers/cookbookController.js'

// Mounted at /api/cookbooks in app.js. Always scoped to the logged-in user.
const router = express.Router()

router.use(requireAuth)
router.param('id', validateIdParam('id'))
router.param('recipeId', validateIdParam('recipeId'))

router.get('/', getCookbooks)
router.post('/', validateCookbook, createCookbook)
router.get('/:id', getCookbook)
router.put('/:id', validateCookbook, updateCookbook)
router.delete('/:id', deleteCookbook)
router.post('/:id/recipes/:recipeId', addRecipeToCookbook)
router.delete('/:id/recipes/:recipeId', removeRecipeFromCookbook)

export default router
