import { apiRequest } from './authApi.js'

// Profile and dietary preferences of the logged-in user (/api/users).
// Every call needs the login token and returns the updated user.
export const userApi = {
  getProfile(token) {
    return apiRequest('/users/profile', { token })
  },

  // fields: any of name, email, username, avatar
  updateProfile(token, fields) {
    return apiRequest('/users/profile', { method: 'PUT', body: fields, token })
  },

  // preferences: any of dietPreferences, allergensToAvoid, customDietaryRestrictions
  updatePreferences(token, preferences) {
    return apiRequest('/users/preferences', { method: 'PUT', body: preferences, token })
  }
}
