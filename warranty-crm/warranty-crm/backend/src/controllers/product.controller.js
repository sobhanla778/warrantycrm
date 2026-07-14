const prisma = require("../config/prisma");
const { asyncHandler, ApiError } = require("../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {
  const products = await prisma.product.findMany({
    where: { tenantId: req.user.tenantId },
    include: { _count: { select: { warranties: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(products);
});

const get = asyncHandler(async (req, res) => {
  const product = await prisma.product.findFirst({
    where: { id: req.params.id, tenantId: req.user.tenantId },
  });
  if (!product) throw new ApiError(404, "Product not found");
  res.json(product);
});

const create = asyncHandler(async (req, res) => {
  const { name, sku, category, defaultCoverageMonths } = req.body;
  if (!name) throw new ApiError(400, "name is required");

  const product = await prisma.product.create({
    data: {
      tenantId: req.user.tenantId,
      name,
      sku,
      category,
      defaultCoverageMonths: defaultCoverageMonths ? Number(defaultCoverageMonths) : 12,
    },
  });
  res.status(201).json(product);
});

const update = asyncHandler(async (req, res) => {
  const existing = await prisma.product.findFirst({
    where: { id: req.params.id, tenantId: req.user.tenantId },
  });
  if (!existing) throw new ApiError(404, "Product not found");

  const { name, sku, category, defaultCoverageMonths } = req.body;
  const product = await prisma.product.update({
    where: { id: existing.id },
    data: { name, sku, category, defaultCoverageMonths: defaultCoverageMonths ? Number(defaultCoverageMonths) : undefined },
  });
  res.json(product);
});

const remove = asyncHandler(async (req, res) => {
  const existing = await prisma.product.findFirst({
    where: { id: req.params.id, tenantId: req.user.tenantId },
  });
  if (!existing) throw new ApiError(404, "Product not found");

  await prisma.product.delete({ where: { id: existing.id } });
  res.status(204).send();
});

module.exports = { list, get, create, update, remove };
