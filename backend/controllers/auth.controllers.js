
import User from '../models/user.model.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

// REGISTER: Create a new user
export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body

        //checking whether all fields are provided
        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !name.trim() ||
            !email.trim() ||
            !password.trim()
        ) {
            return res.status(400).json({
                message: 'All fields are required'
            })
        }

        //checking minimum password length
        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters'
            })
        }

        //checking whether email already exists
        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        })

        if (existingUser) {
            return res.status(409).json({
                message: 'Email is already registered'
            })
        }

        //creating new user
        const newUser = new User({
            name,
            email,
            password
        })

        //saving user in MongoDB
        //password will be hashed by user.model.js before saving
        await newUser.save()

        res.status(201).json({
            message: 'User registered successfully'
        })

    } catch (error) {

        //handling duplicate email index errors
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Email is already registered'
            })
        }

        res.status(500).json({
            message: error.message
        })
    }
}


// LOGIN: Authenticate an existing user
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body

        //checking whether email and password are provided
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: 'Email and password are required'
            })
        }

        //finding user using email
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        })

        //checking whether user exists
        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }

        //comparing entered password with hashed password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        )

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }

        //checking whether JWT secret is configured
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is missing in .env file')
        }

        //generating JWT token
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        )

        //sending token to frontend
        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}
