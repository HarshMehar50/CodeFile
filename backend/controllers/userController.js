const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72; // bcrypt ignores everything after 72 bytes

const fail = (res, code, msg) => res.status(code).json({ status: 'error', msg });

const serverError = (res, error) => {
    console.error(error);
    return fail(res, 500, 'Something went wrong');
};

const publicUser = (user) => ({
    id: user._id,
    fullName: user.fullName,
    email: user.email
});

// Anything that isn't a string becomes '', so objects like {"$ne": null}
// can never reach a database query.
const asText = (value) => (typeof value === 'string' ? value : '');

exports.signup = async (req, res) => {
    try {
        const body = req.body || {};
        const fullName = asText(body.fullName).trim();
        const email = asText(body.email).trim().toLowerCase();
        const password = asText(body.password);

        if (!fullName || !email || !password) {
            return fail(res, 400, 'Full name, email and password are required');
        }
        if (!EMAIL_PATTERN.test(email)) {
            return fail(res, 400, 'Enter a valid email address');
        }
        if (password.length < MIN_PASSWORD_LENGTH) {
            return fail(res, 400, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
        }
        if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
            return fail(res, 400, 'Password is too long');
        }
        if (await userModel.exists({ email })) {
            return fail(res, 409, 'Email is already registered');
        }

        const hash = await bcrypt.hash(password, 12);
        const user = await userModel.create({ fullName, email, password: hash });

        return res.status(201).json({
            status: 'success',
            msg: 'Account created successfully',
            user: publicUser(user)
        });
    } catch (error) {
        // Two signups with the same email at the same moment: the unique index rejects one
        if (error.code === 11000) {
            return fail(res, 409, 'Email is already registered');
        }
        return serverError(res, error);
    }
};

exports.login = async (req, res) => {
    try {
        const body = req.body || {};
        const email = asText(body.email).trim().toLowerCase();
        const password = asText(body.password);

        if (!email || !password) {
            return fail(res, 400, 'Email and password are required');
        }

        // Same message for both cases, so nobody can find out which emails are registered
        const user = await userModel.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return fail(res, 401, 'Invalid email or password');
        }

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        return res.status(200).json({
            status: 'success',
            msg: 'Logged in successfully',
            token,
            user: publicUser(user)
        });
    } catch (error) {
        return serverError(res, error);
    }
};

// Runs after the auth middleware, which sets req.user
exports.getMe = (req, res) => {
    res.status(200).json({ status: 'success', user: publicUser(req.user) });
};
