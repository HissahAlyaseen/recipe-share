import mongoose from 'mongoose'

// One review = one user's star rating + written comment on one recipe.
// Ratings are stored inside reviews, so the average rating is always
// calculated from real reviews (see getRecipeRatings).
const reviewSchema = new mongoose.Schema({
  recipeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recipe',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Copied from the logged-in user so the review list does not need
  // an extra query to show who wrote each review.
  userName: {
    type: String,
    trim: true,
    default: 'Community member'
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
    validate: {
      validator: Number.isInteger,
      message: 'Rating must be a whole number from 1 to 5'
    }
  },
  comment: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  // Set when a user reports the review; shown in the admin "Flagged" tab.
  flagged: {
    type: Boolean,
    default: false
  },
  // Users who reported this review, so one user cannot report it twice.
  flaggedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, { timestamps: true })

// A user can write only one review per recipe (they edit it instead).
reviewSchema.index({ recipeId: 1, userId: 1 }, { unique: true })

export default mongoose.model('Review', reviewSchema)
