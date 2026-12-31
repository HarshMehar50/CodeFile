const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const { fail } = require('../utils/respond');

const MINUTE = 60 * 1000;

const tooMany = (req, res) => {
    const minutes = Math.max(1, Math.ceil((req.rateLimit.resetTime - Date.now()) / MINUTE));
    return fail(res, 429, `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`);
};

// Only wrong passwords count
const countFailedLogins = {
    windowMs: 15 * MINUTE,
    skipSuccessfulRequests: true,
    requestWasSuccessful: (req, res) => res.statusCode !== 401,
    handler: tooMany
};

// Guessing one account's password: 5 wrong tries
const perAccount = rateLimit({
    ...countFailedLogins,
    limit: 5,
    keyGenerator: (req) => {
        const email = req.body && typeof req.body.email === 'string' ? req.body.email : '';
        return `${ipKeyGenerator(req.ip)}|${email.trim().toLowerCase()}`;
    }
});


const perAddress = rateLimit({ ...countFailedLogins, limit: 30 });

exports.loginLimit = [perAddress, perAccount];

exports.signupLimit = rateLimit({ windowMs: 60 * MINUTE, limit: 20, handler: tooMany });
