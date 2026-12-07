import '../config/env.js'
import { connectDatabase, disconnectDatabase } from '../config/database.js'
import Recipe from '../modules/recipes/models/Recipe.js'
import User from '../modules/auth-users/models/User.js'
import { recipes } from '../../src/data/recipes.js'

await connectDatabase()

try {
  const admin = await User.findOne({
    email: process.env.ADMIN_EMAIL,
    role: 'admin'
  })

  if (!admin) throw new Error('Admin not found')

  const defaults = recipes.filter(r => /^[1-9]$/.test(String(r.id)))

  if (defaults.length !== 9) throw new Error('Expected 9 recipes')

  for (const { id, ...data } of defaults) {
    const exists = await Recipe.findOne({ title: data.title })
    if (exists) continue

    await Recipe.create({
      ...data,
      _id: String(id).padStart(24, '0'),
      authorId: admin._id,
      status: 'Published'
    })

    console.log('Added:', data.title)
  }
} finally {
  await disconnectDatabase()
}