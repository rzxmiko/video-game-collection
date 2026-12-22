const ALLOWED_PLATFORMS = ["PC", "PS5", "Xbox", "Switch", "Mobile", "Other"];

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

  // Защита id: запрещаем передавать/менять id в теле запроса
  if (Object.prototype.hasOwnProperty.call(body, "id")) {
    details.push({
      field: "id",
      message: "Field 'id' is read-only and cannot be set or modified",
    });
  }

  const requireAll = method === "POST" || method === "PUT";
  const hasTitle = Object.prototype.hasOwnProperty.call(body, "title");
  const hasPlatform = Object.prototype.hasOwnProperty.call(body, "platform");
  const hasGenre = Object.prototype.hasOwnProperty.call(body, "genre");
  const hasYear = Object.prototype.hasOwnProperty.call(body, "releaseYear");
  const hasRating = Object.prototype.hasOwnProperty.call(body, "rating");

  if (method === "PATCH" && !hasTitle && !hasPlatform && !hasGenre && !hasYear && !hasRating) {
    details.push({
      field: "body",
      message: "At least one updatable field must be provided for PATCH",
    });
  }

  if (requireAll || hasTitle) {
    if (!isNonEmptyString(body.title) || body.title.trim().length > 120) {
      details.push({
        field: "title",
        message: "title must be a non-empty string up to 120 characters",
      });
    }
  }

  if (requireAll || hasPlatform) {
    if (!isNonEmptyString(body.platform) || !ALLOWED_PLATFORMS.includes(body.platform.trim())) {
      details.push({
        field: "platform",
        message: `platform must be one of: ${ALLOWED_PLATFORMS.join(", ")}`,
      });
    }
  }

  if (requireAll || hasGenre) {
    if (!isNonEmptyString(body.genre) || body.genre.trim().length > 60) {
      details.push({
        field: "genre",
        message: "genre must be a non-empty string up to 60 characters",
      });
    }
  }

  if (hasYear) {
    const year = Number(body.releaseYear);
    const maxYear = new Date().getFullYear() + 1;
    if (!Number.isInteger(year) || year < 1970 || year > maxYear) {
      details.push({
        field: "releaseYear",
        message: `releaseYear must be an integer between 1970 and ${maxYear}`,
      });
    }
  }

  if (hasRating) {
    const rating = Number(body.rating);
    if (Number.isNaN(rating) || rating < 0 || rating > 10) {
      details.push({
        field: "rating",
        message: "rating must be a number between 0 and 10",
      });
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