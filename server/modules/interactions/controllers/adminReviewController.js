import Review from '../models/Review.js'

// Sends 401/403 and returns false unless the user is an admin.
const requireAdmin = (req, res) => {
  if (!req.user?.id) {
    res.status(401).json({ message: 'Authentication required' })
    return false
  }

  if (req.user.role !== 'admin') {
    res.status(403).json({ message: 'Admin access required' })
    return false
  }

  return true
}

// Get reviews for moderation (flagged ones first)
// GET /api/admin/reviews          -> all reviews
// GET /api/admin/reviews?flagged=true -> only flagged reviews
export const getAdminReviews = async (req, res) => {
  try {
    if (!requireAdmin(req, res)) return

    const filter = {}

    if (req.query.flagged === 'true') filter.flagged = true
    if (req.query.flagged === 'false') filter.flagged = false

    // populate() replaces recipeId with { _id, title } so the admin page
    // can show which recipe each review belongs to.
    const reviews = await Review.find(filter)
      .populate('recipeId', 'title')
      .sort({ flagged: -1, createdAt: -1 })

    res.status(200).json(reviews)
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve reviews' })
  }
}

// Remove an inappropriate review
// DELETE /api/admin/reviews/:id
export const adminDeleteReview = async (req, res) => {
  try {
    if (!requireAdmin(req, res)) return

    const review = await Review.findByIdAndDelete(req.params.id)

    if (!review) {
      return res.status(404).json({ message: 'Review not found' })
    }

    res.status(200).json({ message: 'Review removed successfully' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to remove review' })
  }
}

// Keep a flagged review (admin decided it is fine): clears the flag
// PATCH /api/admin/reviews/:id/dismiss-flag
export const dismissReviewFlag = async (req, res) => {
  try {
    if (!requireAdmin(req, res)) return

    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { flagged: false, flaggedBy: [] },
      { new: true }
    )

    if (!review) {
      return res.status(404).json({ message: 'Review not found' })
    }

    res.status(200).json(review)
  } catch (error) {
    res.status(500).json({ message: 'Failed to update review' })
  }
}
