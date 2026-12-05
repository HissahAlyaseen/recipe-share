import { STORAGE_KEYS } from './storageKeys.js'

const API_URL = import.meta.env.VITE_API_URL || '/api'

export class ApiError extends Error {
  constructor(message, status, details = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

// Sends a JSON request to the back end. Pass the login token to call a
// protected route. Throws an ApiError with the server's message on failure.
export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    })
  } catch {
    throw new ApiError('Could not reach the server. Please try again.', 0)
  }

  const data = await response.json().catch(() => null)

  // The Vite dev proxy answers 502-504 with no JSON body when the API is down.
  if (!data && response.status >= 502 && response.status <= 504) {
    throw new ApiError('Could not reach the server. Please try again.', 0)
  }

  if (!response.ok) {
    const details = Array.isArray(data?.errors) ? data.errors : []
    const message = details.length > 0
      ? details.join('. ')
      : data?.message || `Request failed (${response.status})`
    throw new ApiError(message, response.status, details)
  }

  return data
}

// Header for fetch calls made outside apiRequest, e.g.
// fetch(url, { headers: { ...authHeader(token) } })
export const authHeader = (token) =>
  token ? { Authorization: `Bearer ${token}` } : {}

export const tokenStorage = {
  get() {
    try {
      return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)
    } catch {
      return null
    }
  },

  set(token) {
    try {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token)
    } catch (err) {
      console.error('Failed to save the login token:', err)
    }
  },

  clear() {
    try {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN)
    } catch {
      // ignore storage errors
    }
  }
}

export const authApi = {
  // Returns { token, user }
  register({ name, email, password }) {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: { name, email, password }
    })
  },

  // Returns { token, user }
  login({ email, password }) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password }
    })
  },

  // Returns the user the token belongs to
  me(token) {
    return apiRequest('/auth/me', { token })
  }
}
