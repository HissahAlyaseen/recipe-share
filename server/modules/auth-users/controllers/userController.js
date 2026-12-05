import User from '../models/User.js'
import Recipe from '../../recipes/models/Recipe.js'
import Review from '../../interactions/models/Review.js'
import { DIET_OPTIONS, ALLERGEN_OPTIONS } from '../data/dietaryOptions.js'
import { PROFILE_FIELDS } from '../validators/userValidator.js'

const CASE_INSENSITIVE = { locale: 'en', strength: 2 }

// Trims, collapses spaces and drops case-insensitive duplicates.
// With options, each item is replaced by its official spelling
// ("gluten-FREE" -> "Gluten-free"), like the Profile page does.
const cleanList = (list, options = null) => {
  const seen = new Set()
  const result = []

  for (const item of list) {
    const cleaned = item.trim().replace(/\s+/g, ' ')
    const key = cleaned.toLowerCase()
    if (!cleaned || seen.has(key)) continue
    seen.add(key)
    result.push(options
      ? options.find(option => option.toLowerCase() === key)
      : cleaned)
  }

  return result
}

const findCurrentUser = async (req, res) => {
  const user = await User.findById(req.user.id)
  if (!user) {
    res.status(404).json({ message: 'User not found' })
    return null
  }
  return user
}

// Get the logged-in user's profile and preferences
// GET /api/users/profile
export const getProfile = async (req, res) => {
  try {
    const user = await findCurrentUser(req, res)
    if (!user) return

    res.status(200).json(user)
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve profile' })
  }
}

// Update name, email, username or avatar
// PUT /api/users/profile
export const updateProfile = async (req, res) => {
  try {
    const user = await findCurrentUser(req, res)
    if (!user) return

    for (const field of PROFILE_FIELDS) {
      if (Object.hasOwn(req.body, field)) {
        user[field] = req.body[field].trim()
      }
    }

    if (user.isModified('email')) {
      const taken = await User.exists({
        email: user.email,
        _id: { $ne: user._id }
      })
      if (taken) {
        return res.status(409).json({ message: 'This email is already in use' })
      }
    }

    if (user.isModified('username') && user.username) {
      const taken = await User.findOne({
        username: user.username,
        _id: { $ne: user._id }
      }).collation(CASE_INSENSITIVE)
      if (taken) {
        return res.status(409).json({ message: 'This username is already taken' })
      }
    }

    const nameChanged = user.isModified('name')
    await user.save()

    // Recipes and reviews keep a copy of the author's name, so update
    // them too ("Created by" should show the new name, as it does in
    // the front end).
    if (nameChanged) {
      await Promise.all([
        Recipe.updateMany({ authorId: user._id }, { authorName: user.name }),
        Review.updateMany({ userId: user._id }, { userName: user.name })
      ])
    }

    res.status(200).json(user)
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'This email or username is already in use'
      })
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message })
    }

    res.status(500).json({ message: 'Failed to update profile' })
  }
}

// Replace any of the three dietary preference lists
// PUT /api/users/preferences
export const updatePreferences = async (req, res) => {
  try {
    const user = await findCurrentUser(req, res)
    if (!user) return

    const { dietPreferences, allergensToAvoid, customDietaryRestrictions } = req.body

    if (dietPreferences) {
      user.dietPreferences = cleanList(dietPreferences, DIET_OPTIONS)
    }
    if (allergensToAvoid) {
      user.allergensToAvoid = cleanList(allergensToAvoid, ALLERGEN_OPTIONS)
    }
    if (customDietaryRestrictions) {
      user.customDietaryRestrictions = cleanList(customDietaryRestrictions)
    }

    await user.save()

    res.status(200).json(user)
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message })
    }

    res.status(500).json({ message: 'Failed to update preferences' })
  }
}
