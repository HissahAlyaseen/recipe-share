import express from 'express'
import { validateIdParam } from '../validators/idValidator.js'
import { validateReview } from '../validators/reviewValidator.js'
import {
  updateReview,
  deleteReview,
  flagReview
} from '../controllers/reviewController.js'

// Mounted at /api/reviews in app.js.
const router = express.Router()

router.put('/:id', validateIdParam('id'), validateReview, updateReview)
router.delete('/:id', validateIdParam('id'), deleteReview)
router.post('/:id/flag', validateIdParam('id'), flagReview)

export default router
