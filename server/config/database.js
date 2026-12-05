import mongoose from 'mongoose'

export const connectDatabase = async (uri = process.env.MONGODB_URI) => {
  if (!uri) {
    throw new Error('MONGODB_URI is missing. Copy .env.example to .env and fill it in.')
  }

  await mongoose.connect(uri)
  console.log(`MongoDB connected (${mongoose.connection.name})`)
}

export const disconnectDatabase = () => mongoose.disconnect()

// server/middleware/server.js imports the default export
export default connectDatabase
