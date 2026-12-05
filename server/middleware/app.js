app.use('/api/recipes/:recipeId', recipeInteractionRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/meal-plans', mealPlanRoutes)
app.use('/api/admin/reviews', adminReviewRoutes)