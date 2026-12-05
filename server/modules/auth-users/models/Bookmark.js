import mongoose from 'mongoose'

// One saved recipe for one user.
const bookmarkSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  recipeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recipe',
    required: true,
    index: true
  }
}, { timestamps: true, toJSON: { versionKey: false } })

// A recipe can be bookmarked once per user. The index also serves the
// "my bookmarks" query, which always filters by userId.
bookmarkSchema.index({ userId: 1, recipeId: 1 }, { unique: true })

export default mongoose.model('Bookmark', bookmarkSchema)
