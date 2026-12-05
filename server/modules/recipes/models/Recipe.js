import mongoose from 'mongoose'

const ingredientSchema = new mongoose.Schema({
  id: String,
  quantity: String,
  unit: String,
  name: String
}, { _id: false })

const recipeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true
  },
  cuisine: {
    type: String,
    default: ''
  },
  ingredients: {
    type: [String],
    validate: {
      validator: items => items.some(item => item.trim().length > 0),
      message: 'At least one ingredient is required'
    }
  },
  ingredientItems: [ingredientSchema],
  instructions: {
    type: [String],
    validate: {
      validator: steps => steps.some(step => step.trim().length > 0),
      message: 'At least one instruction is required'
    }
  },
  dietaryTags: [String],
  cookingTime: {
    type: Number,
    required: true,
    min: 1
  },
  prepTime: {
    type: Number,
    default: 0,
    min: 0
  },
  servings: {
    type: Number,
    required: true,
    min: 1
  },
  difficulty: {
    type: String,
    default: 'Easy'
  },
  image: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    default: 'Published'
  },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  authorName: {
    type: String,
    default: ''
  }
}, { timestamps: true })

export default mongoose.model('Recipe', recipeSchema)