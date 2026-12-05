import express from 'express'
import { validateIdParam } from '../validators/idValidator.js'
import {
  getAdminReviews,
  adminDeleteReview,
  dismissReviewFlag
} from '../controllers/adminReviewController.js'

// Mounted at /api/admin/reviews in app.js.
const router = express.Router()

router.get('/', getAdminReviews)
router.delete('/:id', validateIdParam('id'), adminDeleteReview)
router.patch('/:id/dismiss-flag', validateIdParam('id'), dismissReviewFlag)

export default router
