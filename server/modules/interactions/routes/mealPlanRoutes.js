import express from 'express'
import { validateIdParam } from '../validators/idValidator.js'
import {
  validateMealPlanEntry,
  validateMealPlanQuery
} from '../validators/mealPlanValidator.js'
import {
  getMealPlan,
  createMealPlanEntry,
  updateMealPlanEntry,
  deleteMealPlanEntry
} from '../controllers/mealPlanController.js'

// Mounted at /api/meal-plans in app.js.
const router = express.Router()

router.get('/', validateMealPlanQuery, getMealPlan)
router.post('/', validateMealPlanEntry, createMealPlanEntry)
router.put('/:id', validateIdParam('id'), validateMealPlanEntry, updateMealPlanEntry)
router.delete('/:id', validateIdParam('id'), deleteMealPlanEntry)

export default router
