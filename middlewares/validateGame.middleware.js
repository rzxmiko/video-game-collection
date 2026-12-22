import { platforms, genres, normalizeChoice } from "../modules/validate.js";

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function toFiniteNumber(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : NaN;
  if (typeof value === "string" && value.trim() !== "") {
    const num = Number(value);
    return Number.isFinite(num) ? num : NaN;
  }
  return NaN;
}

export function validateGame(req, res, next) {
  const method = req.method.toUpperCase();
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      error: "Validation failed",
      requestId: req.requestId ?? null,
      details: [{ field: "body", message: "Request body must be a JSON object" }],
    });
  }

  const details = [];
  const has = (key) => Object.prototype.hasOwnProperty.call(body, key);

  if (has("id")) {
    details.push({
      field: "id",
      message: "Field 'id' is read-only and cannot be set or modified",
    });
  }

  const requireAll = method === "POST" || method === "PUT";
  const updatableKeys = ["title", "platform", "genre", "releaseYear", "rating", "completed", "tags"];

  if (method === "PATCH" && !updatableKeys.some(has)) {
    details.push({
      field: "body",
      message: "At least one updatable field must be provided for PATCH",
    });
  }

  if (requireAll || has("title")) {
    if (!isNonEmptyString(body.title) || body.title.trim().length > 120) {
      details.push({
        field: "title",
        message: "title must be a non-empty string up to 120 characters",
      });
    }
  }

  if (requireAll || has("platform")) {
    if (!isNonEmptyString(body.platform) || !normalizeChoice(body.platform, platforms)) {
      details.push({
        field: "platform",
        message: `platform must be one of: ${platforms.join(", ")}`,
      });
    }
  }

  if (requireAll || has("genre")) {
    if (!isNonEmptyString(body.genre) || !normalizeChoice(body.genre, genres)) {
      details.push({
        field: "genre",
        message: `genre must be one of: ${genres.join(", ")}`,
      });
    }
  }

  if (has("releaseYear")) {
    const year = toFiniteNumber(body.releaseYear);
    const maxYear = new Date().getFullYear() + 1;
    if (!Number.isInteger(year) || year < 1970 || year > maxYear) {
      details.push({
        field: "releaseYear",
        message: `releaseYear must be an integer between 1970 and ${maxYear}`,
      });
    }
  }

  if (has("rating")) {
    const rating = toFiniteNumber(body.rating);
    if (Number.isNaN(rating) || rating < 0 || rating > 10) {
      details.push({
        field: "rating",
        message: "rating must be a number between 0 and 10",
      });
    }
  }

  if (has("completed") && typeof body.completed !== "boolean") {
    details.push({
      field: "completed",
      message: "completed must be a boolean",
    });
  }

  if (has("tags") && (!Array.isArray(body.tags) || !body.tags.every(isNonEmptyString))) {
    details.push({
      field: "tags",
      message: "tags must be an array of non-empty strings",
    });
  }

  if (details.length > 0) {
    return res.status(400).json({
      error: "Validation failed",
      requestId: req.requestId ?? null,
      details,
    });
  }

  return next();
}