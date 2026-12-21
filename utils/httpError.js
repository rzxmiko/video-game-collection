// Creates an Error with an HTTP status.
// Services throw it, the central errorHandler (Task 5) turns it into a JSON response.
export function httpError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}
