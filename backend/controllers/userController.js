const userModel = require('../models/userModel');

exports.signup = async (req, res) => {
    try {
        // TODO (step 2): validate input, hash the password and create the user
        res.status(501).json({
            status: 'error',
            msg: 'Signup is not implemented yet'
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            msg: error.message
        });
    }
}
