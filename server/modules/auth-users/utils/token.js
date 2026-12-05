import jwt from 'jsonwebtoken'

// The token only carries the user id. Role and status are read from the
// database on every request, so a suspension or role change applies
// immediately instead of when the token expires.
export const signToken = user =>
  jwt.sign(
    { id: String(user._id) },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )

export const verifyToken = token => jwt.verify(token, process.env.JWT_SECRET)
