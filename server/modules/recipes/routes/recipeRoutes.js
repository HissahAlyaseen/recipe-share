import express from 'express'
import { validateRecipe } from '../validators/recipeValidator.js'
import { validateCustomization } from '../validators/customizationValidator.js'
import {
  getAllRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  searchRecipes,
  getRecipeSubstitutions
} from '../controllers/recipeController.js'
import {
  saveCustomization,
  getCustomization,
  deleteCustomization
} from '../controllers/customizationController.js'

const router = express.Router()

router.get('/', getAllRecipes)
router.get('/search', searchRecipes)
router.get('/:id/substitutions', getRecipeSubstitutions)
router.get('/:id', getRecipeById)
router.post('/', validateRecipe, createRecipe)
router.put('/:id', validateRecipe, updateRecipe)
router.delete('/:id', deleteRecipe)
router.post('/:id/customizations', validateCustomization, saveCustomization)
router.get('/:id/customizations', getCustomization)
router.delete('/:id/customizations', deleteCustomization)

export default router