// Creates the first admin account, since /api/auth/register only ever
// creates normal users. Reads ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD
// from .env. If the email already has an account, that account is
// promoted to admin and reactivated (its password is left unchanged).
//
//   npm run seed:admin
import '../config/env.js'
import { connectDatabase, disconnectDatabase } from '../config/database.js'
import User from '../modules/auth-users/models/User.js'
import {
  EMAIL_PATTERN,
  MIN_PASSWORD_LENGTH
} from '../modules/auth-users/validators/authValidator.js'

const name = process.env.ADMIN_NAME?.trim() || 'Admin'
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
const password = process.env.ADMIN_PASSWORD

if (!email || !EMAIL_PATTERN.test(email)) {
  console.error('Set a valid ADMIN_EMAIL in .env first.')
  process.exit(1)
}

try {
  await connectDatabase()

  const existing = await User.findOne({ email })

  if (existing) {
    existing.role = 'admin'
    existing.status = 'active'
    await existing.save()
    console.log(`${email} is now an admin.`)
  } else {
    if (!password || password.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`ADMIN_PASSWORD must be at least ${MIN_PASSWORD_LENGTH} characters.`)
    }
    await User.create({ name, email, password, role: 'admin' })
    console.log(`Admin account created for ${email}.`)
  }
} catch (error) {
  console.error(`Could not create admin: ${error.message}`)
  process.exitCode = 1
} finally {
  await disconnectDatabase()
}
