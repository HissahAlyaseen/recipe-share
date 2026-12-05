import mongoose from 'mongoose'

export const connectDatabase = async (uri = process.env.MONGO_URI) => {
  if (!uri) {
    throw new Error('MONGO_URI is not set. Copy .env.example to .env and fill it in.')
  }

  await mongoose.connect(uri)
  console.log(`MongoDB connected (${mongoose.connection.name})`)
}

export const disconnectDatabase = () => mongoose.disconnect()
