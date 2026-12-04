function errorHandler(error, req, res, _next) {
  if (res.headersSent) return;
  let status = error.status || 500;
  let code = error.code || "INTERNAL_ERROR";
  let message = status === 500 ? "An unexpected server error occurred." : error.message;
  let details = error.details;

  if (error.type === "entity.parse.failed") {
    status = 400;
    code = "INVALID_JSON";
    message = "Request body must contain valid JSON.";
  } else if (error.name === "MongooseError" || error.name === "MongoServerSelectionError" || error.name === "MongoNetworkError") {
    status = 503;
    code = "DATABASE_UNAVAILABLE";
    message = "The database is temporarily unavailable.";
  } else if (error.name === "ValidationError") {
    status = 400;
    code = "VALIDATION_ERROR";
    message = "Request data failed validation.";
    details = Object.values(error.errors).map((item) => ({ path: item.path, message: item.message }));
  } else if (error.name === "CastError") {
    status = 400;
    code = "INVALID_ID";
    message = "The supplied identifier is invalid.";
  } else if (error.code === 11000) {
    status = 409;
    code = "DUPLICATE_RECORD";
    message = "A record with the same unique value already exists.";
  } else if (error.name === "MulterError") {
    status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    code = "UPLOAD_ERROR";
    message = status === 413 ? "The uploaded file exceeds the configured size limit." : "The uploaded file could not be accepted.";
  }

  const payload = {
    error: { code, message, ...(details ? { details } : {}) },
    requestId: req.requestId,
  };
  res.status(status).json(payload);
}

module.exports = { errorHandler };
