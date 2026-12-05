import User from '../modules/auth-users/models/User.js'
import { verifyToken } from '../modules/auth-users/utils/token.js'

// Runs before every /api route (see app.js).
// - No Authorization header: the request continues as a guest, so public
//   routes such as GET /api/recipes keep working.
// - Valid token: sets req.user = { id, name, email, role }, which every
//   module's controllers read.
// - Bad/expired token or suspended account: stopped here.
export const authenticate = async (req, res, next) => {
  const header = req.headers.authorization
  if (!header) return next()

  const [scheme, token] = header.split(' ')
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({
      message: 'Authorization header must look like "Bearer <token>"'
    })
  }

  let payload
  try {
    payload = verifyToken(token)
  } catch (error) {
    return res.status(401).json({
      message: error.name === 'TokenExpiredError'
        ? 'Your session has expired, please log in again'
        : 'Invalid token'
    })
  }

  try {
    const user = await User.findById(payload.id)

    if (!user) {
      return res.status(401).json({ message: 'This account no longer exists' })
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'Your account has been suspended' })
    }

    req.user = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role
    }
    next()
  } catch (error) {
    next(error)
  }
}

export const requireAuth = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' })
  }
  next()
}

export const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' })
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' })
  }
  next()
}
