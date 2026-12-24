const { rateLimit } = require('express-rate-limit');
const { fail } = require('../utils/respond');

// Goes after the auth middleware: each user can run code 20 times a minute
module.exports = rateLimit({
    windowMs: 60 * 1000,
    limit: 20,
    keyGenerator: (req) => String(req.user._id),
    handler: (req, res) => fail(res, 429, 'Too many runs, please wait a minute')
});
