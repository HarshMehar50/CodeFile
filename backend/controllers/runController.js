const languages = require('../config/languages');
const { fail, serverError } = require('../utils/respond');

const MAX_CODE_LENGTH = 100000;
const MAX_INPUT_LENGTH = 50000;
const REQUEST_TIMEOUT = 45000; // ms, longer than Piston's own compile + run limits

const STATUS_MESSAGES = {
    TO: 'Time limit exceeded',
    OL: 'Too much output',
    EL: 'Too much output',
    SG: 'Program was stopped (it may have crashed or used too much memory)',
    XX: 'The code runner had an internal error'
};

const failed = (stage) => Boolean(stage) && (stage.code !== 0 || Boolean(stage.status));

exports.runCode = async (req, res) => {
    const { language, code, input = '' } = req.body || {};

    if (typeof language !== 'string' || !Object.hasOwn(languages, language)) {
        return fail(res, 400, 'Choose a supported language');
    }
    if (typeof code !== 'string' || !code.trim()) return fail(res, 400, 'There is no code to run');
    if (code.length > MAX_CODE_LENGTH) return fail(res, 400, `Code can be at most ${MAX_CODE_LENGTH} characters`);
    if (typeof input !== 'string') return fail(res, 400, 'Input must be text');
    if (input.length > MAX_INPUT_LENGTH) return fail(res, 400, `Input can be at most ${MAX_INPUT_LENGTH} characters`);

    const { label, runtime, fileName } = languages[language];
    let response;
    let result;
    try {
        response = await fetch(`${process.env.PISTON_URL || 'http://127.0.0.1:2000'}/api/v2/execute`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                language: runtime,
                version: '*', // whichever version is installed
                files: [{ name: fileName, content: code }],
                stdin: input
            }),
            signal: AbortSignal.timeout(REQUEST_TIMEOUT)
        });
        result = await response.json();
    } catch (error) {
        console.error('Piston request failed:', error.message);
        return fail(res, 503, 'The code runner is not available right now');
    }
    if (response.status === 400 && /runtime is unknown/.test(result.message)) {
        return fail(res, 503, `${label} is not installed on the code runner yet`);
    }
    if (!response.ok || !result.run) {
        return serverError(res, new Error(`Piston returned ${response.status}: ${result.message}`));
    }

    // When compiling fails, its errors are what the user needs to see
    const compileFailed = failed(result.compile);
    const stage = compileFailed ? result.compile : result.run;

    return res.status(200).json({
        status: 'success',
        result: {
            success: !failed(stage),
            stage: compileFailed ? 'compile' : 'run',
            output: stage.output,
            stdout: stage.stdout,
            stderr: stage.stderr,
            exitCode: stage.code,
            message: STATUS_MESSAGES[stage.status] || null
        }
    });
};
