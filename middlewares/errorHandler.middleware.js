export function errorHandler(err, req, res, _next) {
  // Битый JSON от express.json()
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      error: "Invalid JSON",
      requestId: req.requestId,
      details: [{ field: "body", message: "Malformed JSON payload" }],
    });
  }

  const statusMap = {
    BAD_REQUEST: 400,
    NOT_FOUND: 404,
    METHOD_NOT_ALLOWED: 405,
    CONFLICT: 409,
  };

  const status =
    err.statusCode ||
    err.status ||
    statusMap[err.code] ||
    500;

  const safeStatus = [400, 404, 405, 409, 500].includes(status) ? status : 500;
  const isServerError = safeStatus >= 500;

  if (isServerError) {
    console.error(`[${req.requestId}] Unhandled error:`, err);
  }

  res.status(safeStatus).json({
    error: isServerError ? "Internal Server Error" : err.message || "Request Error",
    requestId: req.requestId,
    details: Array.isArray(err.details) ? err.details : [],
  });
}