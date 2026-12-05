import express from 'express'
import cors from 'cors'
import recipeRoutes from '../modules/recipes/routes/recipeRoutes.js'

const app = express()
app.disable('x-powered-by')
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173'
}))

app.use(express.json({ limit: '10mb' }))

app.get('/api/health', (req, res) => {
    res.json({ message: 'API is running' })
})

app.use('/api/recipes', recipeRoutes)

// Interaction routes - pending authentication integration
// app.use('/api/recipes/:recipeId', recipeInteractionRoutes)
// app.use('/api/reviews', reviewRoutes)
// app.use('/api/meal-plans', mealPlanRoutes)
// app.use('/api/admin/reviews', adminReviewRoutes)

export default app