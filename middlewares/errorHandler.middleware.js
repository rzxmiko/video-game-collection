
const ERROR_NAMES = {
    400: 'Bad Request',
    404: 'Not Found',
    405: 'Method Not Allowed',
    409: 'Conflict',
    500: 'Internal Server Error',
    502: 'Bad Gateway'
};

export function errorHandler(err, req, res, next) {

    if (
        err instanceof SyntaxError &&
        err.status === 400 &&
        'body' in err
    ) {
        return res.status(400).json({
            error: 'Bad Request',
            message: 'Invalid JSON'
        });
    }

    let status;

    if (err.code === '23505') {
        status = 409;
    } else if (err.code === '23503') {
        status = 400;
    } else {
        status = err.statusCode || err.status || 500;
    }

    const safeStatus = [400, 404, 405, 409, 500, 502]
        .includes(status) ? status : 500;

    const isServerError = safeStatus >= 500;

    if (isServerError || err.code === '23505' || err.code === '23503') {
        console.error('Server error:', err);
    }

    let message = err.message || 'Request error';

    if (err.code === '23505') {
        message = 'This record already exists.';
    }

    if (err.code === '23503') {
        message = 'Selected genre does not exist.';
    }

    if (isServerError) {
        message = safeStatus === 502
            ? 'External API is unavailable.'
            : 'Unexpected server error.';
    }

    res.status(safeStatus).json({
        error: ERROR_NAMES[safeStatus],
        message
    });
}
