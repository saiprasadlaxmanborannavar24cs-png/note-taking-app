
import express from 'express'

//importing register and login controllers
import {
    registerUser,
    loginUser
} from '../controllers/auth.controllers.js'

const router = express.Router()

//REGISTER API
router.post('/register', registerUser)

//LOGIN API
router.post('/login', loginUser)

export default router
