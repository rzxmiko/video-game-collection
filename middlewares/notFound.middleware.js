export function notFound(req, res) {
  res.status(404).json({
    error: "Not Found",
    message: `Route ${req.method} ${req.originalUrl} not found`,
    requestId: req.requestId,
    details: [{ field: "url", message: `Route ${req.method} ${req.originalUrl} not found` }],
  });
}