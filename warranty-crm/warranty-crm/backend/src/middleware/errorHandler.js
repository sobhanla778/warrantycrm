function notFoundHandler(req, res, next) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    console.error(err);
  }

  // Prisma unique-constraint violation
  if (err.code === "P2002") {
    return res.status(409).json({
      error: `A record with this ${err.meta?.target?.join(", ") || "value"} already exists.`,
    });
  }

  res.status(statusCode).json({
    error: err.message || "Internal server error",
    details: err.details,
  });
}

module.exports = { notFoundHandler, errorHandler };
