const ApiError = require("../utils/apiError");

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const statusCode = error.statusCode || 500;
  const isOperational = error instanceof ApiError;

  if (!isOperational) {
    console.error("Unhandled error:", error);
  }

  return res.status(statusCode).json({
    message: error.message || "Internal server error",
    details: error.details || null,
  });
}

module.exports = errorHandler;
