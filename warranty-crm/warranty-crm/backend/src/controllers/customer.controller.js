const prisma = require("../config/prisma");
const { asyncHandler, ApiError } = require("../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const customers = await prisma.customer.findMany({
    where: {
      tenantId: req.user.tenantId,
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
        ],
      }),
    },
    include: { _count: { select: { warranties: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(customers);
});

const get = asyncHandler(async (req, res) => {
  const customer = await prisma.customer.findFirst({
    where: { id: req.params.id, tenantId: req.user.tenantId },
    include: { warranties: { include: { product: true } } },
  });
  if (!customer) throw new ApiError(404, "Customer not found");
  res.json(customer);
});

const create = asyncHandler(async (req, res) => {
  const { name, email, phone, address } = req.body;
  if (!name) throw new ApiError(400, "name is required");

  const customer = await prisma.customer.create({
    data: { tenantId: req.user.tenantId, name, email, phone, address },
  });
  res.status(201).json(customer);
});

const update = asyncHandler(async (req, res) => {
  const existing = await prisma.customer.findFirst({
    where: { id: req.params.id, tenantId: req.user.tenantId },
  });
  if (!existing) throw new ApiError(404, "Customer not found");

  const { name, email, phone, address } = req.body;
  const customer = await prisma.customer.update({
    where: { id: existing.id },
    data: { name, email, phone, address },
  });
  res.json(customer);
});

const remove = asyncHandler(async (req, res) => {
  const existing = await prisma.customer.findFirst({
    where: { id: req.params.id, tenantId: req.user.tenantId },
  });
  if (!existing) throw new ApiError(404, "Customer not found");

  await prisma.customer.delete({ where: { id: existing.id } });
  res.status(204).send();
});

module.exports = { list, get, create, update, remove };
