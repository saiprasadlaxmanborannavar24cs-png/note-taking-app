
import express from 'express'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
//to connect frontend and backend
import cors from 'cors'

// importing from routes
import noteRoutes from './routes/note.route.js'
import authRoutes from './routes/auth.route.js'

dotenv.config()

const app = express()

// Allow requests from local and deployed React frontend
const allowedOrigins = [
    'http://localhost:5173',
    process.env.FRONTEND_URL
].filter(Boolean)

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true)
        } else {
            callback(new Error('Not allowed by CORS'))
        }
    }
}))

// Middleware to read JSON data
app.use(express.json())

// Authentication routes
app.use('/api/v1/auth', authRoutes)

// Routing Middleware
app.use('/api/v1/noteapp', noteRoutes)

// Use Render's assigned port or 4001 locally
const PORT = process.env.PORT || 4001

// Connect to MongoDB before starting the server
mongoose.connect(process.env.MONGO_URL)
    .then(() => {
        console.log('Connected to MongoDB')

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`)
        })
    })
    .catch((error) => {
        console.log('Error connecting to MongoDB:', error)
    })
