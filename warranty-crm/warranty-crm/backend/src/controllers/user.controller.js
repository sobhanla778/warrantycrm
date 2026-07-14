const bcrypt = require("bcryptjs");
const prisma = require("../config/prisma");
const { asyncHandler, ApiError } = require("../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({
    where: { tenantId: req.user.tenantId },
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  res.json(users);
});

// Only a TENANT_ADMIN can invite teammates (enforced via requireRole in the route).
const invite = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) throw new ApiError(400, "name, email and password are required");
  if (!["MANAGER", "AGENT"].includes(role)) throw new ApiError(400, "role must be MANAGER or AGENT");

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { tenantId: req.user.tenantId, name, email: email.toLowerCase(), passwordHash, role },
  });

  res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
});

const setActive = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  const existing = await prisma.user.findFirst({ where: { id: req.params.id, tenantId: req.user.tenantId } });
  if (!existing) throw new ApiError(404, "User not found");
  if (existing.id === req.user.id) throw new ApiError(400, "You cannot deactivate your own account");

  const user = await prisma.user.update({ where: { id: existing.id }, data: { isActive: !!isActive } });
  res.json({ id: user.id, isActive: user.isActive });
});

module.exports = { list, invite, setActive };
