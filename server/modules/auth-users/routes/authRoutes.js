import express from 'express'
import { requireAuth } from '../../../middleware/auth.js'
import { validateRegister, validateLogin } from '../validators/authValidator.js'
import { register, login, getMe } from '../controllers/authController.js'

// Mounted at /api/auth in app.js.
const router = express.Router()

router.post('/register', validateRegister, register)
router.post('/login', validateLogin, login)
router.get('/me', requireAuth, getMe)

export default router
