import express from 'express'

import {
  getAllRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  searchRecipes,
  getRecipeSubstitutions
} from '../controllers/recipeController.js'

const router = express.Router()

router.get('/', getAllRecipes)
router.get('/search', searchRecipes)
router.get('/:id/substitutions', getRecipeSubstitutions)
router.get('/:id', getRecipeById)
router.post('/', createRecipe)
router.put('/:id', updateRecipe)
router.delete('/:id', deleteRecipe)

export default router