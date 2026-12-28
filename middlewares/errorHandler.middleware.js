const ERROR_NAMES = {
    400: 'Bad Request',
    404: 'Not Found',
    405: 'Method Not Allowed',
    409: 'Conflict',
    500: 'Internal Server Error',
    502: 'Bad Gateway'
};

export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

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

    const pgCode = err?.code || err?.cause?.code;

    let status;
    let pgMessage = null;

    if (pgCode === '23505') {
        status = 409;
        pgMessage = 'This record already exists.';
    } else if (pgCode === '22P02') {
        status = 400;
        pgMessage = 'Invalid input syntax or ID format.';
    } else if (pgCode === '23502') {
        status = 400;
        pgMessage = 'Missing required field.';
    } else if (pgCode === '23503') {
        // Если при удалении жанра у вас RESTRICT и нужен 409 — поменяйте статус на 409
        status = 400;
        pgMessage = 'Selected genre does not exist.';
    } else {
        status = err?.statusCode || err?.status || 500;
    }

    const safeStatus = [400, 404, 405, 409, 500, 502].includes(status)
        ? status
        : 500;

    const isServerError = safeStatus >= 500;

    if (isServerError || pgCode) {
        console.error('Server error:', err);
    }

    let message = pgMessage || err?.message || 'Request error';

    if (isServerError) {
        message = safeStatus === 502
            ? 'External API is unavailable.'
            : 'Unexpected server error.';
    }

    return res.status(safeStatus).json({
        error: ERROR_NAMES[safeStatus],
        message
    });
}