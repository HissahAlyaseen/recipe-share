// Same rule as the Sign Up and Profile pages.
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const MIN_PASSWORD_LENGTH = 8
// bcrypt ignores everything after 72 bytes.
export const MAX_PASSWORD_LENGTH = 72
export const MAX_NAME_LENGTH = 60

const isObject = data =>
  data !== null && typeof data === 'object' && !Array.isArray(data)

const sendErrors = (res, errors) =>
  res.status(400).json({ message: 'Validation failed', errors })

export const checkName = (name, errors) => {
  if (typeof name !== 'string' || !name.trim()) {
    errors.push('name is required')
  } else if (name.trim().length > MAX_NAME_LENGTH) {
    errors.push(`name must be at most ${MAX_NAME_LENGTH} characters`)
  }
}

export const checkEmail = (email, errors) => {
  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim())) {
    errors.push('A valid email is required')
  }
}

// POST /api/auth/register
export const validateRegister = (req, res, next) => {
  const data = req.body
  if (!isObject(data)) {
    return res.status(400).json({ message: 'Invalid registration data' })
  }

  const errors = []
  checkName(data.name, errors)
  checkEmail(data.email, errors)

  if (typeof data.password !== 'string' ||
    data.password.length < MIN_PASSWORD_LENGTH) {
    errors.push(`password must be at least ${MIN_PASSWORD_LENGTH} characters`)
  } else if (data.password.length > MAX_PASSWORD_LENGTH) {
    errors.push(`password must be at most ${MAX_PASSWORD_LENGTH} characters`)
  }

  if (errors.length > 0) return sendErrors(res, errors)
  next()
}

// POST /api/auth/login
export const validateLogin = (req, res, next) => {
  const data = req.body
  if (!isObject(data)) {
    return res.status(400).json({ message: 'Invalid login data' })
  }

  const errors = []
  checkEmail(data.email, errors)
  if (typeof data.password !== 'string' || !data.password) {
    errors.push('password is required')
  }

  if (errors.length > 0) return sendErrors(res, errors)
  next()
}
