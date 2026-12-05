import dotenv from 'dotenv'

// Loaded first by server.js so every other module can read process.env.
dotenv.config({ quiet: true })
