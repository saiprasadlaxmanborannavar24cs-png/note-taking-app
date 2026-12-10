
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

//creating schema for user
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
        minlength: 6
    }
}, {
    timestamps: true
})

//hashing password before saving user in MongoDB
userSchema.pre('save', async function () {

    //only hash password when it is newly created or modified
    if (!this.isModified('password')) {
        return
    }

    //hashing password with 10 salt rounds
    this.password = await bcrypt.hash(this.password, 10)
})

//creating User model
const User = mongoose.model('User', userSchema)

export default User
