import User from '../models/User.js'
import { signToken } from '../utils/token.js'

const authResponse = user => ({
  token: signToken(user),
  user
})

// Register a new account (always a normal user, never an admin)
// POST /api/auth/register
export const register = async (req, res) => {
  try {
    const email = req.body.email.trim().toLowerCase()

    if (await User.exists({ email })) {
      return res.status(409).json({
        message: 'An account with this email already exists'
      })
    }

    const user = await User.create({
      name: req.body.name.trim(),
      email,
      password: req.body.password
    })

    res.status(201).json(authResponse(user))
  } catch (error) {
    // Two sign-ups with the same email at the same moment.
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'An account with this email already exists'
      })
    }

    res.status(500).json({ message: 'Failed to create account' })
  }
}

// Log in with email and password
// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const email = req.body.email.trim().toLowerCase()
    const user = await User.findOne({ email }).select('+password')

    // Same message for unknown email and wrong password, so the API does
    // not reveal which emails are registered.
    if (!user || !(await user.matchesPassword(req.body.password))) {
      return res.status(401).json({ message: 'Incorrect email or password' })
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        message: 'Your account has been suspended'
      })
    }

    res.status(200).json(authResponse(user))
  } catch (error) {
    res.status(500).json({ message: 'Failed to log in' })
  }
}

// Get the logged-in user
// GET /api/auth/me
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.status(200).json(user)
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve user' })
  }
}
