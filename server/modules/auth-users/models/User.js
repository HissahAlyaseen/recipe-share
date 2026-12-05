import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import {
  DIET_OPTIONS,
  ALLERGEN_OPTIONS,
  MAX_CUSTOM_RESTRICTION_LENGTH
} from '../data/dietaryOptions.js'

const SALT_ROUNDS = 10

export const ROLES = ['user', 'admin']
export const ACCOUNT_STATUSES = ['active', 'suspended']

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 60
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true
  },
  // Optional display handle (e.g. "Amal_cooks"); sign-up does not ask for it.
  username: {
    type: String,
    trim: true,
    maxlength: 30
  },
  // Always a bcrypt hash (see the pre-save hook). Never returned by
  // queries unless asked for with .select('+password').
  password: {
    type: String,
    required: true,
    select: false
  },
  role: {
    type: String,
    enum: ROLES,
    default: 'user'
  },
  status: {
    type: String,
    enum: ACCOUNT_STATUSES,
    default: 'active'
  },
  avatar: {
    type: String,
    default: ''
  },
  dietPreferences: [{
    type: String,
    enum: DIET_OPTIONS
  }],
  allergensToAvoid: [{
    type: String,
    enum: ALLERGEN_OPTIONS
  }],
  customDietaryRestrictions: [{
    type: String,
    trim: true,
    maxlength: MAX_CUSTOM_RESTRICTION_LENGTH
  }]
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform: (doc, ret) => {
      delete ret.password
      return ret
    }
  }
})

// Usernames are unique ignoring case, but only once someone sets one.
userSchema.index(
  { username: 1 },
  {
    unique: true,
    collation: { locale: 'en', strength: 2 },
    partialFilterExpression: { username: { $type: 'string', $gt: '' } }
  }
)

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS)
})

// Needs a document loaded with .select('+password').
userSchema.methods.matchesPassword = function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

export default mongoose.model('User', userSchema)
