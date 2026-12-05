import './config/env.js'
import app from './app.js'
import { connectDatabase } from './config/database.js'

const PORT = Number(process.env.PORT) || 5002

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set. Copy .env.example to .env and fill it in.')
  process.exit(1)
}

try {
  await connectDatabase()

  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`)
  })
} catch (error) {
  console.error(`Server failed to start: ${error.message}`)
  process.exit(1)
}
