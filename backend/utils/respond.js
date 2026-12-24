const fail = (res, code, msg) => res.status(code).json({ status: 'error', msg });

// Logs the real error but doesn't show its details to the user
const serverError = (res, error) => {
    console.error(error);
    return fail(res, 500, 'Something went wrong');
};

module.exports = { fail, serverError };
