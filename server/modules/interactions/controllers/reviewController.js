import Review from '../models/Review.js'
import Recipe from '../../recipes/models/Recipe.js'

// Sends 401 and returns false when nobody is logged in.
// req.user is set by Member 1's authentication middleware.
const requireUser = (req, res) => {
  if (!req.user?.id) {
    res.status(401).json({ message: 'Authentication required' })
    return false
  }
  return true
}

// Reviews can only be read or written on recipes that are published.
const findPublishedRecipe = recipeId =>
  Recipe.findOne({ _id: recipeId, status: 'Published' }).select('_id')

// Get all reviews of one recipe, newest first
// GET /api/recipes/:recipeId/reviews
export const getRecipeReviews = async (req, res) => {
  try {
    const recipe = await findPublishedRecipe(req.params.recipeId)

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' })
    }

    const reviews = await Review.find({ recipeId: recipe._id })
      .select('-flaggedBy')
      .sort({ createdAt: -1 })

    res.status(200).json(reviews)
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve reviews' })
  }
}

// Add a review and rating to a recipe
// POST /api/recipes/:recipeId/reviews
export const createReview = async (req, res) => {
  try {
    if (!requireUser(req, res)) return

    const recipe = await findPublishedRecipe(req.params.recipeId)

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' })
    }

    // Only fields we expect are copied from the body, so a user
    // cannot set "flagged" or "userId" themselves.
    const review = await Review.create({
      recipeId: recipe._id,
      userId: req.user.id,
      userName: req.user.name,
      rating: req.body.rating,
      comment: req.body.comment
    })

    res.status(201).json(review)
  } catch (error) {
    // 11000 = duplicate key: the unique index (recipeId + userId) was hit
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'You have already reviewed this recipe. Edit your review instead.'
      })
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message })
    }

    res.status(500).json({ message: 'Failed to add review' })
  }
}

// Update your own review
// PUT /api/reviews/:id
export const updateReview = async (req, res) => {
  try {
    if (!requireUser(req, res)) return

    const review = await Review.findById(req.params.id)

    if (!review) {
      return res.status(404).json({ message: 'Review not found' })
    }

    if (String(review.userId) !== String(req.user.id)) {
      return res.status(403).json({
        message: 'You can only edit your own reviews'
      })
    }

    if (Object.hasOwn(req.body, 'rating')) review.rating = req.body.rating
    if (Object.hasOwn(req.body, 'comment')) review.comment = req.body.comment

    await review.save()

    res.status(200).json(review)
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message })
    }

    res.status(500).json({ message: 'Failed to update review' })
  }
}

// Delete your own review
// DELETE /api/reviews/:id
export const deleteReview = async (req, res) => {
  try {
    if (!requireUser(req, res)) return

    const review = await Review.findById(req.params.id)

    if (!review) {
      return res.status(404).json({ message: 'Review not found' })
    }

    if (String(review.userId) !== String(req.user.id)) {
      return res.status(403).json({
        message: 'You can only delete your own reviews'
      })
    }

    await review.deleteOne()

    res.status(200).json({ message: 'Review deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete review' })
  }
}

// Report a review as inappropriate (sends it to the admin "Flagged" tab)
// POST /api/reviews/:id/flag
export const flagReview = async (req, res) => {
  try {
    if (!requireUser(req, res)) return

    const review = await Review.findById(req.params.id)

    if (!review) {
      return res.status(404).json({ message: 'Review not found' })
    }

    if (String(review.userId) === String(req.user.id)) {
      return res.status(400).json({
        message: 'You cannot report your own review'
      })
    }

    // $addToSet adds the user only if they are not already in the list
    await Review.updateOne(
      { _id: review._id },
      { $set: { flagged: true }, $addToSet: { flaggedBy: req.user.id } }
    )

    res.status(200).json({ message: 'Review reported to moderators' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to report review' })
  }
}

// Average rating, number of reviews and how many of each star
// GET /api/recipes/:recipeId/ratings
export const getRecipeRatings = async (req, res) => {
  try {
    const recipe = await findPublishedRecipe(req.params.recipeId)

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' })
    }

    // MongoDB counts reviews per star value, e.g. [{ _id: 5, count: 3 }, ...]
    const groups = await Review.aggregate([
      { $match: { recipeId: recipe._id } },
      { $group: { _id: '$rating', count: { $sum: 1 } } }
    ])

    const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    let totalReviews = 0
    let totalStars = 0

    groups.forEach(({ _id: stars, count }) => {
      breakdown[stars] = count
      totalReviews += count
      totalStars += stars * count
    })

    const averageRating = totalReviews > 0
      ? Math.round((totalStars / totalReviews) * 10) / 10
      : 0

    res.status(200).json({
      recipeId: recipe._id,
      averageRating,
      totalReviews,
      breakdown
    })
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve ratings' })
  }
}
