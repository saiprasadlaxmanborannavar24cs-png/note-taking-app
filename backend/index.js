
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

// Allow requests from React frontend
app.use(cors({
    origin: 'http://localhost:5173'
}))

// Middleware to read JSON data
app.use(express.json())
app.use('/api/v1/auth', authRoutes)
mongoose.connect(process.env.MONGO_URL)
    .then(() => {
        console.log("Connected to MongoDB")
    })
    .catch((error) => {
        console.log("Error connecting to MongoDB", error)
    })

// Routing Middleware
app.use("/api/v1/noteapp", noteRoutes)

app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`)
})
