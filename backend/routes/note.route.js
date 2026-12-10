
import express from 'express'

//importing note controllers
import {
    createNote,
    getNote,
    updateNote,
    deleteNote
} from '../controllers/note.controllers.js'

//importing authentication middleware
import { authenticateUser } from '../middleware/auth.middleware.js'

const router = express.Router()

//protecting all note APIs with authentication
router.use(authenticateUser)

//CREATE NOTE
router.post('/create-note', createNote)

//GET ALL NOTES
router.get('/get-note', getNote)

//UPDATE NOTE
router.put('/update-note/:id', updateNote)

//DELETE NOTE
router.delete('/delete-note/:id', deleteNote)

export default router
