import mongoose from 'mongoose'

const substitutionSchema = new mongoose.Schema({
  original: { type: String, trim: true, default: '' },
  replacement: { type: String, trim: true, default: '' }
}, { _id: false })

const customizationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  recipeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recipe',
    required: true
  },
  originalTitle: {
    type: String,
    required: true
  },
  customTitle: {
    type: String,
    required: true,
    trim: true
  },
  ingredientReplaced: { type: String, default: '' },
  replacementIngredient: { type: String, default: '' },
  substitutions: [substitutionSchema],
  personalNotes: { type: String, default: '' },
  modifiedIngredients: [String],
  modifiedInstructions: [String],
  personalTags: [String],
  collectionId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  },
  collectionName: { type: String, default: '' },
  allergenNotes: { type: String, default: '' },
  customCookTime: { type: Number, min: 1 },
  customServings: { type: Number, min: 1 },
  personalRating: {
    type: Number,
    min: 1,
    max: 5,
    default: 5
  }
}, { timestamps: true })

customizationSchema.index(
  { userId: 1, recipeId: 1 },
  { unique: true }
)

export default mongoose.model(
  'RecipeCustomization',
  customizationSchema
)