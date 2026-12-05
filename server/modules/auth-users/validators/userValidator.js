import { checkName, checkEmail } from './authValidator.js'
import {
  DIET_OPTIONS,
  ALLERGEN_OPTIONS,
  MAX_CUSTOM_RESTRICTIONS,
  MAX_CUSTOM_RESTRICTION_LENGTH
} from '../data/dietaryOptions.js'

export const PROFILE_FIELDS = ['name', 'email', 'username', 'avatar']
export const PREFERENCE_FIELDS = [
  'dietPreferences',
  'allergensToAvoid',
  'customDietaryRestrictions'
]

const USERNAME_PATTERN = /^[A-Za-z0-9_.]{3,30}$/
// Enough for a compressed profile photo sent as a data URL.
const MAX_AVATAR_LENGTH = 1_500_000

const isObject = data =>
  data !== null && typeof data === 'object' && !Array.isArray(data)

const sendErrors = (res, errors) =>
  res.status(400).json({ message: 'Validation failed', errors })

const isStringList = value =>
  Array.isArray(value) && value.every(item => typeof item === 'string')

const isAvatar = value =>
  value === '' ||
  /^https?:\/\/\S+$/i.test(value) ||
  /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(value)

// PUT /api/users/profile -> any of name, email, username, avatar
export const validateProfileUpdate = (req, res, next) => {
  const data = req.body
  if (!isObject(data)) {
    return res.status(400).json({ message: 'Invalid profile data' })
  }

  if (!PROFILE_FIELDS.some(field => Object.hasOwn(data, field))) {
    return res.status(400).json({
      message: `Provide at least one of: ${PROFILE_FIELDS.join(', ')}`
    })
  }

  const errors = []

  if (Object.hasOwn(data, 'name')) checkName(data.name, errors)
  if (Object.hasOwn(data, 'email')) checkEmail(data.email, errors)

  // An empty string clears the username.
  if (Object.hasOwn(data, 'username')) {
    if (typeof data.username !== 'string' ||
      (data.username.trim() && !USERNAME_PATTERN.test(data.username.trim()))) {
      errors.push('username must be 3-30 letters, numbers, dots or underscores')
    }
  }

  if (Object.hasOwn(data, 'avatar')) {
    if (typeof data.avatar !== 'string' || !isAvatar(data.avatar.trim())) {
      errors.push('avatar must be an http(s) image URL or an image data URL')
    } else if (data.avatar.length > MAX_AVATAR_LENGTH) {
      errors.push('avatar image is too large')
    }
  }

  if (errors.length > 0) return sendErrors(res, errors)
  next()
}

// PUT /api/users/preferences -> any of the three lists
export const validatePreferences = (req, res, next) => {
  const data = req.body
  if (!isObject(data)) {
    return res.status(400).json({ message: 'Invalid preferences data' })
  }

  if (!PREFERENCE_FIELDS.some(field => Object.hasOwn(data, field))) {
    return res.status(400).json({
      message: `Provide at least one of: ${PREFERENCE_FIELDS.join(', ')}`
    })
  }

  const errors = []

  const checkOptions = (field, options) => {
    if (!Object.hasOwn(data, field)) return
    if (!isStringList(data[field])) {
      errors.push(`${field} must be a list of strings`)
      return
    }
    const allowed = options.map(option => option.toLowerCase())
    const unknown = data[field].filter(
      item => !allowed.includes(item.trim().toLowerCase())
    )
    if (unknown.length > 0) {
      errors.push(`Unknown ${field}: ${unknown.join(', ')}`)
    }
  }

  checkOptions('dietPreferences', DIET_OPTIONS)
  checkOptions('allergensToAvoid', ALLERGEN_OPTIONS)

  if (Object.hasOwn(data, 'customDietaryRestrictions')) {
    const custom = data.customDietaryRestrictions
    if (!isStringList(custom)) {
      errors.push('customDietaryRestrictions must be a list of strings')
    } else if (custom.length > MAX_CUSTOM_RESTRICTIONS) {
      errors.push(`At most ${MAX_CUSTOM_RESTRICTIONS} custom restrictions are allowed`)
    } else if (custom.some(item => item.trim().length > MAX_CUSTOM_RESTRICTION_LENGTH)) {
      errors.push(`Each custom restriction must be at most ${MAX_CUSTOM_RESTRICTION_LENGTH} characters`)
    }
  }

  if (errors.length > 0) return sendErrors(res, errors)
  next()
}
