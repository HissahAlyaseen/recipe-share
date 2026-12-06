// Entry point for the API on Vercel. Vercel runs this file as a serverless
// function for every /api request (see vercel.json), so the Express app is
// reused as is. Locally the API still starts with `npm run server`.
import '../server/config/env.js'
import mongoose from 'mongoose'
import app from '../server/app.js'
import { connectDatabase } from '../server/config/database.js'

// A warm function keeps its MongoDB connection between requests, so only
// the first request after a cold start has to wait for the connection.
let connecting = null

const ensureDatabase = () => {
  if (mongoose.connection.readyState === 1) return Promise.resolve()
  if (!connecting) {
    connecting = connectDatabase().catch((error) => {
      connecting = null
      throw error
    })
  }
  return connecting
}

// Plain Node response, so the error replies do not depend on Express or
// on the helpers Vercel adds to res.
const sendJson = (res, status, body) => {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

export default async function handler(req, res) {
  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not set in the Vercel environment variables.')
    return sendJson(res, 500, { message: 'Something went wrong on the server' })
  }

  try {
    await ensureDatabase()
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`)
    return sendJson(res, 503, { message: 'The database is not reachable. Please try again.' })
  }

  return app(req, res)
}
