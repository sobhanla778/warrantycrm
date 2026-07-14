const { ApiError } = require("../utils/asyncHandler");

/**
 * Usage: router.delete('/:id', requireAuth, requireRole('TENANT_ADMIN', 'MANAGER'), handler)
 * Must run after requireAuth so req.user is populated.
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Not authenticated"));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, `This action requires one of these roles: ${allowedRoles.join(", ")}`)
      );
    }
    next();
  };
}

module.exports = { requireRole };
