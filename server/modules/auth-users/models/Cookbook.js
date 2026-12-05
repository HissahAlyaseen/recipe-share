import mongoose from 'mongoose'

export const MAX_COOKBOOK_NAME_LENGTH = 40
export const MAX_COOKBOOK_DESCRIPTION_LENGTH = 200
export const DEFAULT_COOKBOOK_ICON = '📁'

// A named collection of recipes in a user's Personal Cookbook.
const cookbookSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: MAX_COOKBOOK_NAME_LENGTH
  },
  description: {
    type: String,
    trim: true,
    maxlength: MAX_COOKBOOK_DESCRIPTION_LENGTH,
    default: ''
  },
  // An emoji, shown on the cookbook card.
  icon: {
    type: String,
    trim: true,
    default: DEFAULT_COOKBOOK_ICON
  },
  recipeIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recipe'
  }]
}, { timestamps: true, toJSON: { versionKey: false } })

// Cookbook names are unique per user, ignoring case
// ("Dinners" and "dinners" can not both exist for the same user).
cookbookSchema.index(
  { userId: 1, name: 1 },
  { unique: true, collation: { locale: 'en', strength: 2 } }
)

// Used when a recipe is deleted and has to be pulled from every cookbook.
cookbookSchema.index({ recipeIds: 1 })

export default mongoose.model('Cookbook', cookbookSchema)
