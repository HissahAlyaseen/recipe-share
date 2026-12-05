import express from 'express'
import cors from 'cors'
import { notFound, errorHandler } from './middleware/errorHandler.js'
import { authenticate } from './middleware/auth.js'

// Member 1: authentication and users
import authRoutes from './modules/auth-users/routes/authRoutes.js'
import userRoutes from './modules/auth-users/routes/userRoutes.js'
import adminUserRoutes from './modules/auth-users/routes/adminUserRoutes.js'
import bookmarkRoutes from './modules/auth-users/routes/bookmarkRoutes.js'
import cookbookRoutes from './modules/auth-users/routes/cookbookRoutes.js'

// Member 2: recipes
import recipeRoutes from './modules/recipes/routes/recipeRoutes.js'
import adminRecipeRoutes from './modules/recipes/routes/adminRecipeRoutes.js'

// Member 3: reviews, ratings and meal plans
import recipeInteractionRoutes from './modules/interactions/routes/recipeInteractionRoutes.js'
import reviewRoutes from './modules/interactions/routes/reviewRoutes.js'
import mealPlanRoutes from './modules/interactions/routes/mealPlanRoutes.js'
import adminReviewRoutes from './modules/interactions/routes/adminReviewRoutes.js'

const app = express()
app.disable('x-powered-by')

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
// Recipe images are sent as compressed data URLs, so allow a few MB.
app.use(express.json({ limit: '5mb' }))

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' })
})

// Sets req.user when a valid Bearer token is sent (guests pass through).
app.use('/api', authenticate)

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/bookmarks', bookmarkRoutes)
app.use('/api/cookbooks', cookbookRoutes)

// The recipe router has to come before the interaction router:
// /api/recipes/:recipeId would otherwise also catch /api/recipes/search.
app.use('/api/recipes', recipeRoutes)
app.use('/api/recipes/:recipeId', recipeInteractionRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/meal-plans', mealPlanRoutes)
app.use('/api/admin/users', adminUserRoutes)
app.use('/api/admin/recipes', adminRecipeRoutes)
app.use('/api/admin/reviews', adminReviewRoutes)

app.use('/api', notFound)
app.use(errorHandler)

export default app
