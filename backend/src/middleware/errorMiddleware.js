export class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    ok: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.code === 11000) {
    return res.status(409).json({
      ok: false,
      error: "A record with that unique value already exists",
    });
  }

  if (err?.name === "ValidationError") {
    return res.status(400).json({
      ok: false,
      error: "Validation failed",
      details: Object.values(err.errors).map((e) => e.message),
    });
  }

  if (err?.name === "CastError") {
    return res.status(400).json({
      ok: false,
      error: "Invalid identifier format",
    });
  }

  const status = err.statusCode || 500;
  res.status(status).json({
    ok: false,
    error: err.message || "Internal server error",
    ...(err.details ? { details: err.details } : {}),
  });
}
