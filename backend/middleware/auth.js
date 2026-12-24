const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

// Protects a route: expects the header "Authorization: Bearer <token>"
// and makes the logged-in user available as req.user.
const auth = async (req, res, next) => {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ status: 'error', msg: 'Please log in' });
    }

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({ status: 'error', msg: 'Session is invalid or expired, please log in again' });
    }

    try {
        const user = await userModel.findById(payload.userId).select('-password');
        if (!user) {
            return res.status(401).json({ status: 'error', msg: 'Please log in' });
        }
        req.user = user;
    } catch (error) {
        console.error(error);
        return res.status(500).json({ status: 'error', msg: 'Something went wrong' });
    }

    next();
};

module.exports = auth;
