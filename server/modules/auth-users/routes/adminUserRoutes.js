import express from 'express'
import { requireAdmin } from '../../../middleware/auth.js'
import { validateIdParam } from '../validators/idValidator.js'
import { getUsers, updateUserStatus } from '../controllers/adminUserController.js'

// Mounted at /api/admin/users in app.js. Admins only.
const router = express.Router()

router.use(requireAdmin)

router.get('/', getUsers)
router.patch('/:id/status', validateIdParam('id'), updateUserStatus)

export default router
