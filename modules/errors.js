export function sendJson(res, status, data, headers = {}) {
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        ...headers
    });

    res.end(JSON.stringify(data));
}

export function sendError(res, status, message, headers = {}) {
    sendJson(res, status, { error: message }, headers);
}

export function methodNotAllowed(res, allowed) {
    sendError(res, 405, 'Method Not Allowed', {
        Allow: allowed.join(', ')
    });
}

export function handleError(error, res) {
    if (error.status === 400) {
        return sendError(res, 400, error.message);
    }

    console.error(error);

    if (res.headersSent) {
        return res.destroy();
    }

    sendError(res, 500, 'Internal Server Error');
}
