import { useState, useEffect, useRef } from 'react'
import { AuthContext } from './authContextDef'
import { STORAGE_KEYS } from '../services/storageKeys'
import { profileStorage, toSharedUserModel } from '../services/profileStorage'
import { authApi, tokenStorage } from '../services/authApi'
import { userApi } from '../services/userApi'
import { startSavedRecipesSync, stopSavedRecipesSync } from '../services/savedRecipesSync'

const SAMPLE_USERS = {
  'user-1': {
    id: 'user-1',
    name: 'Amal',
    email: 'amal@kfupm.edu.sa',
    username: 'Amal_cooks',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
  },
  'user-2': {
    id: 'user-2',
    name: 'Inaya',
    email: 'inaya@kfupm.edu.sa',
    username: 'Inaya_cooks',
    avatar: ''
  },
  'user-3': {
    id: 'user-3',
    name: 'Ayla',
    email: 'ayla@kfupm.edu.sa',
    username: 'Ayla_cooks',
    avatar: ''
  }
}

function getFallbackSeedForUser(userId) {
  const key = String(userId || 'user-1')
  return SAMPLE_USERS[key] || { id: key, name: '', email: '', username: '', avatar: '' }
}

function loadInitialUser() {
  try {
    const savedUserId = localStorage.getItem(STORAGE_KEYS.ACTIVE_USER_ID)
    if (savedUserId === '__guest__') {
      return null
    }
    const activeId = savedUserId || 'user-1'
    const fallbackSeed = getFallbackSeedForUser(activeId)
    const profile = profileStorage.getProfile(activeId, fallbackSeed)
    return toSharedUserModel(profile, fallbackSeed)
  } catch {
    const fallbackSeed = getFallbackSeedForUser('user-1')
    return toSharedUserModel(fallbackSeed, fallbackSeed)
  }
}

// Turns the user returned by the API into the shape the pages use, and keeps
// a local copy in profileStorage so the name shows at once after a refresh.
function fromServerUser(serverUser) {
  const id = String(serverUser.id || serverUser._id)
  const fields = {
    name: serverUser.name || '',
    email: serverUser.email || '',
    username: serverUser.username || '',
    avatar: serverUser.avatar || '',
    dietPreferences: serverUser.dietPreferences || [],
    allergensToAvoid: serverUser.allergensToAvoid || [],
    customDietaryRestrictions: serverUser.customDietaryRestrictions || []
  }
  const seed = { id, ...fields, role: serverUser.role, status: serverUser.status }
  return profileStorage.updateProfile(id, fields, seed)
}

/**
 * Auth Provider connected to the back-end API and the shared user data model.
 * Exposes { user, token, isAuthenticated, isRestoringSession, login, register,
 * logout, saveProfile, savePreferences, updateUser, switchUser }.
 * - login() stores the JWT; other features send it as "Authorization: Bearer <token>".
 * - On page load a saved token is checked with GET /api/auth/me.
 * - Without a token the sample user from profileStorage is used, as before.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadInitialUser)
  const [token, setToken] = useState(() => tokenStorage.get())
  const [isRestoringSession, setIsRestoringSession] = useState(() => Boolean(tokenStorage.get()))
  const userRef = useRef(user)
  const initialTokenRef = useRef(token)

  useEffect(() => {
    userRef.current = user
    try {
      if (user?.id) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_USER_ID, user.id)
      }
    } catch (err) {
      console.error('Failed to persist active user ID:', err)
    }
  }, [user])

  const updateUser = (updatedFields) => {
    if (!updatedFields || typeof updatedFields !== 'object') return null
    const current = userRef.current
    if (!current?.id) return null
    const persisted = profileStorage.updateProfile(current.id, updatedFields, current)
    const nextUser = toSharedUserModel(persisted, current)
    userRef.current = nextUser
    setUser(nextUser)
    return nextUser
  }

  const switchUser = (nextUserOrId) => {
    if (!nextUserOrId) {
      userRef.current = null
      setUser(null)
      try {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_USER_ID, '__guest__')
      } catch {
        // ignore storage errors
      }
      return null
    }

    const isObj = typeof nextUserOrId === 'object'
    const nextId = String(isObj ? nextUserOrId.id : nextUserOrId)
    const fallbackSeed = isObj ? nextUserOrId : getFallbackSeedForUser(nextId)
    const profile = profileStorage.getProfile(nextId, fallbackSeed)
    const nextUser = toSharedUserModel(profile, fallbackSeed)
    userRef.current = nextUser
    setUser(nextUser)
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_USER_ID, nextId)
    } catch {
      // ignore storage errors
    }
    return nextUser
  }

  const applyUser = (nextUser) => {
    userRef.current = nextUser
    setUser(nextUser)
    return nextUser
  }

  const logout = () => {
    stopSavedRecipesSync()
    tokenStorage.clear()
    setToken(null)
    switchUser(null)
  }

  const login = async (email, password) => {
    const result = await authApi.login({ email, password })
    tokenStorage.set(result.token)
    setToken(result.token)
    const loggedIn = applyUser(fromServerUser(result.user))
    // Load this user's bookmarks and cookbooks and keep them saved on the server
    startSavedRecipesSync(result.token, loggedIn.id)
    return loggedIn
  }

  // Profile and preference changes go to the API when the user logged in with
  // a token; the sample user (no token) is still saved only in localStorage.
  // On an error nothing is changed locally; the page shows the API message.
  const saveToServer = async (request, changes) => {
    if (!userRef.current?.id) throw new Error('No user is logged in.')
    if (!token) return updateUser(changes)
    return applyUser(fromServerUser(await request(token, changes)))
  }

  const saveProfile = (fields) => saveToServer(userApi.updateProfile, fields)
  const savePreferences = (preferences) => saveToServer(userApi.updatePreferences, preferences)

  // Creates the account only; the sign-up page then sends the user to log in.
  const register = ({ name, email, password }) =>
    authApi.register({ name, email, password }).then((result) => result.user)

  // Check a token saved by an earlier visit. An expired or rejected token logs
  // the user out; a network error keeps the saved user so the app still opens.
  useEffect(() => {
    const savedToken = initialTokenRef.current
    if (!savedToken) return undefined
    let cancelled = false

    authApi
      .me(savedToken)
      .then((serverUser) => {
        if (!cancelled && tokenStorage.get() === savedToken) {
          const restored = applyUser(fromServerUser(serverUser))
          startSavedRecipesSync(savedToken, restored.id)
        }
      })
      .catch((err) => {
        if (cancelled) return
        if (err.status === 401 || err.status === 403 || err.status === 404) {
          if (tokenStorage.get() === savedToken) logout()
        } else {
          console.error('Could not check the saved login:', err)
        }
      })
      .finally(() => {
        if (!cancelled) setIsRestoringSession(false)
      })

    return () => {
      cancelled = true
    }
    // Runs once on page load; applyUser and logout only use refs and setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isRestoringSession,
        login,
        register,
        logout,
        saveProfile,
        savePreferences,
        updateUser,
        switchUser
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
