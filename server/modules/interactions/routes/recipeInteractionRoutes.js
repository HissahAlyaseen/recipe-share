import express from 'express'
import { validateIdParam } from '../validators/idValidator.js'
import { validateReview } from '../validators/reviewValidator.js'
import {
  getRecipeReviews,
  createReview,
  getRecipeRatings
} from '../controllers/reviewController.js'

// Mounted at /api/recipes/:recipeId in app.js.
// mergeParams lets this router read :recipeId from the mount path.
const router = express.Router({ mergeParams: true })

router.use(validateIdParam('recipeId'))

router.get('/reviews', getRecipeReviews)
router.post('/reviews', validateReview, createReview)
router.get('/ratings', getRecipeRatings)

export default router
