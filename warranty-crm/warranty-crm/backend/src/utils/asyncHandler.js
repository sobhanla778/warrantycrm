// Wraps async route handlers so thrown errors / rejected promises
// are forwarded to Express's error-handling middleware instead of
// crashing the process or hanging the request.
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

module.exports = { asyncHandler, ApiError };
