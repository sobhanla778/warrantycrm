const { verifyToken } = require("../utils/jwt");
const { ApiError } = require("../utils/asyncHandler");
const prisma = require("../config/prisma");

/**
 * Verifies the JWT on every protected request and attaches
 * req.user = { id, tenantId, role, email }.
 *
 * This is the single choke point that makes multi-tenancy safe:
 * every downstream controller reads req.user.tenantId instead of
 * ever trusting a tenantId supplied by the client in params/body.
 */
async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      throw new ApiError(401, "Missing or invalid Authorization header");
    }

    const payload = verifyToken(token);

    // Re-check the user is still active/exists — handles revoked
    // accounts without waiting for token expiry.
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || !user.isActive) {
      throw new ApiError(401, "User is no longer active");
    }

    req.user = {
      id: user.id,
      tenantId: user.tenantId,
      role: user.role,
      email: user.email,
      name: user.name,
    };

    next();
  } catch (err) {
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
      return next(new ApiError(401, "Invalid or expired token"));
    }
    next(err);
  }
}

module.exports = { requireAuth };
