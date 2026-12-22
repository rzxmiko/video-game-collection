const ALLOWED_PLATFORMS = [
  "PC",
  "PlayStation 5",
  "PS5",
  "PlayStation 4",
  "PS4",
  "Xbox Series X/S",
  "Xbox",
  "Nintendo Switch",
  "Switch",
  "Mobile",
];

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateGame(req, res, next) {
  const method = req.method.toUpperCase();
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      error: "Validation failed",
      requestId: req.requestId,
      details: [{ field: "body", message: "Request body must be a JSON object" }],
    });
  }

  const details = [];

  if (Object.prototype.hasOwnProperty.call(body, "id")) {
    details.push({
      field: "id",
      message: "Field 'id' is read-only and cannot be sent in request body",
    });
  }

  const requireAll = method === "POST" || method === "PUT";
  const fields = ["title", "platform", "genre", "releaseYear", "rating"];
  const present = Object.fromEntries(
    fields.map((f) => [f, Object.prototype.hasOwnProperty.call(body, f)])
  );

  if (method === "PATCH" && !fields.some((f) => present[f])) {
    details.push({
      field: "body",
      message: "Provide at least one updatable field for PATCH",
    });
  }

  if (requireAll || present.title) {
    if (!isNonEmptyString(body.title) || body.title.trim().length > 120) {
      details.push({ field: "title", message: "title is required (1..120 chars)" });
    }
  }

  if (requireAll || present.platform) {
    if (!isNonEmptyString(body.platform) || !ALLOWED_PLATFORMS.includes(body.platform.trim())) {
      details.push({
        field: "platform",
        message: `platform must be one of: ${ALLOWED_PLATFORMS.join(", ")}`,
      });
    }
  }

  if (requireAll || present.genre) {
    if (!isNonEmptyString(body.genre) || body.genre.trim().length > 60) {
      details.push({ field: "genre", message: "genre is required (1..60 chars)" });
    }
  }

  if (requireAll || present.releaseYear) {
    const year = Number(body.releaseYear);
    const maxYear = new Date().getFullYear() + 1;
    if (!Number.isInteger(year) || year < 1970 || year > maxYear) {
      details.push({
        field: "releaseYear",
        message: `releaseYear must be an integer between 1970 and ${maxYear}`,
      });
    }
  }

  if (requireAll || present.rating) {
    const rating = Number(body.rating);
    if (Number.isNaN(rating) || rating < 0 || rating > 10) {
      details.push({ field: "rating", message: "rating must be a number between 0 and 10" });
    }
  }

  if (details.length > 0) {
    return res.status(400).json({
      error: "Validation failed",
      requestId: req.requestId,
      details,
    });
  }

  return next();
}