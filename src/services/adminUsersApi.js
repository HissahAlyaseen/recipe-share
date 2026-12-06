import { STORAGE_KEYS } from './storageKeys.js'
import { ApiError, apiRequest, authApi } from './authApi.js'

// Admin login and user management (/api/admin/users) for the admin pages.
// The admin token is kept apart from the normal user's token, so logging in
// to the admin pages does not change who is logged in on the main site.

export const adminTokenStorage = {
  get() {
    try {
      return localStorage.getItem(STORAGE_KEYS.ADMIN_TOKEN)
    } catch {
      return null
    }
  },

  set(token) {
    try {
      localStorage.setItem(STORAGE_KEYS.ADMIN_TOKEN, token)
    } catch (err) {
      console.error('Failed to save the admin token:', err)
    }
  },

  clear() {
    try {
      localStorage.removeItem(STORAGE_KEYS.ADMIN_TOKEN)
    } catch {
      // ignore storage errors
    }
  }
}

export const adminUsersApi = {
  // POST /api/auth/login, accepted only for accounts with the admin role.
  async login(email, password) {
    const result = await authApi.login({ email: email.trim(), password })
    if (result.user?.role !== 'admin') {
      throw new ApiError('This account does not have admin access.', 403)
    }
    return result
  },

  // Rows for the Manage Users table: id, name, email, joined, status, role
  async listUsers(token) {
    const users = await apiRequest('/admin/users', { token })
    return users.map(toUserRow)
  },

  // status: 'active' or 'suspended'
  async setUserStatus(token, userId, status) {
    const user = await apiRequest(`/admin/users/${encodeURIComponent(userId)}/status`, {
      method: 'PATCH',
      body: { status },
      token
    })
    return toUserRow(user)
  }
}

function toUserRow(user) {
  return {
    id: String(user.id || user._id),
    name: user.name,
    email: user.email,
    joined: user.joined || String(user.createdAt || '').slice(0, 10),
    status: user.status,
    role: user.role
  }
}
