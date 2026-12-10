
import jwt from 'jsonwebtoken'

//AUTHENTICATION MIDDLEWARE
export const authenticateUser = (req, res, next) => {
    try {
        //getting token from request headers
        const authHeader = req.headers.authorization

        //checking whether token exists and uses Bearer format
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Access denied. Please login.'
            })
        }

        const token = authHeader.split(' ')[1]

        //verifying JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        //storing verified user ID in request
        req.userId = decoded.userId

        //allowing request to continue
        next()

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        })
    }
}
