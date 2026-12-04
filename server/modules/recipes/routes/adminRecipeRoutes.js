import express from 'express'

import {
  getAdminRecipes,
  updateRecipeStatus,
  adminDeleteRecipe
} from '../controllers/adminRecipeController.js'

const router = express.Router()

router.get('/', getAdminRecipes)
router.patch('/:id/status', updateRecipeStatus)
router.delete('/:id', adminDeleteRecipe)

export default router