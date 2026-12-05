import User, { ACCOUNT_STATUSES } from '../models/User.js'

const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// The Manage Users table shows a "Joined" date (YYYY-MM-DD).
const toAdminRow = user => ({
  ...user.toJSON(),
  joined: user.createdAt.toISOString().slice(0, 10)
})

// List users, newest first
// GET /api/admin/users
// Optional query: ?status=active|suspended  ?q=text (name or email)
export const getUsers = async (req, res) => {
  try {
    const { status, q } = req.query
    const filter = {}

    if (status !== undefined) {
      if (!ACCOUNT_STATUSES.includes(status)) {
        return res.status(400).json({
          message: `status must be one of: ${ACCOUNT_STATUSES.join(', ')}`
        })
      }
      filter.status = status
    }

    if (typeof q === 'string' && q.trim()) {
      const pattern = new RegExp(escapeRegex(q.trim()), 'i')
      filter.$or = [{ name: pattern }, { email: pattern }]
    }

    const users = await User.find(filter).sort({ createdAt: -1 })

    res.status(200).json(users.map(toAdminRow))
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve users' })
  }
}

// Suspend or reactivate a user account
// PATCH /api/admin/users/:id/status   body: { "status": "suspended" }
export const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body ?? {}

    if (!ACCOUNT_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `status must be one of: ${ACCOUNT_STATUSES.join(', ')}`
      })
    }

    if (req.params.id === req.user.id) {
      return res.status(400).json({
        message: 'You can not change the status of your own account'
      })
    }

    const user = await User.findById(req.params.id)

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        message: 'Admin accounts can not be suspended'
      })
    }

    user.status = status
    await user.save()

    res.status(200).json(toAdminRow(user))
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user status' })
  }
}
