import express from 'express'
import { requireAuth } from '../../../middleware/auth.js'
import {
  validateProfileUpdate,
  validatePreferences
} from '../validators/userValidator.js'
import {
  getProfile,
  updateProfile,
  updatePreferences
} from '../controllers/userController.js'

// Mounted at /api/users in app.js. Every route acts on the logged-in user.
const router = express.Router()

router.use(requireAuth)

router.get('/profile', getProfile)
router.put('/profile', validateProfileUpdate, updateProfile)
router.put('/preferences', validatePreferences, updatePreferences)

export default router
