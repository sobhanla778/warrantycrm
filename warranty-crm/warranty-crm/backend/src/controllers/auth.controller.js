const bcrypt = require("bcryptjs");
const prisma = require("../config/prisma");
const { signToken } = require("../utils/jwt");
const { asyncHandler, ApiError } = require("../utils/asyncHandler");

function slugify(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, tenantId: user.tenantId };
}

/**
 * POST /api/auth/register
 * Creates a brand-new tenant (company) plus its first admin user.
 * This is the SaaS "sign up my company" flow.
 */
const register = asyncHandler(async (req, res) => {
  const { companyName, name, email, password } = req.body;

  if (!companyName || !name || !email || !password) {
    throw new ApiError(400, "companyName, name, email and password are all required");
  }
  if (password.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters");
  }

  const baseSlug = slugify(companyName) || "company";
  let slug = baseSlug;
  let suffix = 1;
  while (await prisma.tenant.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${suffix++}`;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const { tenant, user } = await prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.create({ data: { name: companyName, slug } });
    const user = await tx.user.create({
      data: {
        tenantId: tenant.id,
        name,
        email: email.toLowerCase(),
        passwordHash,
        role: "TENANT_ADMIN",
      },
    });
    return { tenant, user };
  });

  const token = signToken({ sub: user.id, tenantId: tenant.id, role: user.role });
  res.status(201).json({ token, user: toPublicUser(user), tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug } });
});

/**
 * POST /api/auth/login
 * Email is unique per-tenant (not globally), so login is scoped
 * by tenant slug/company to disambiguate which tenant to check.
 */
const login = asyncHandler(async (req, res) => {
  const { companySlug, email, password } = req.body;

  if (!companySlug || !email || !password) {
    throw new ApiError(400, "companySlug, email and password are required");
  }

  const tenant = await prisma.tenant.findUnique({ where: { slug: companySlug } });
  if (!tenant) throw new ApiError(401, "Invalid company, email, or password");

  const user = await prisma.user.findUnique({
    where: { tenantId_email: { tenantId: tenant.id, email: email.toLowerCase() } },
  });
  if (!user || !user.isActive) throw new ApiError(401, "Invalid company, email, or password");

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new ApiError(401, "Invalid company, email, or password");

  const token = signToken({ sub: user.id, tenantId: tenant.id, role: user.role });
  res.json({ token, user: toPublicUser(user), tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug } });
});

/**
 * GET /api/auth/me
 */
const me = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  const tenant = await prisma.tenant.findUnique({ where: { id: req.user.tenantId } });
  res.json({ user: toPublicUser(user), tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug } });
});

module.exports = { register, login, me };
