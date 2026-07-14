const prisma = require("../config/prisma");
const { asyncHandler, ApiError } = require("../utils/asyncHandler");
const { computeStatus } = require("../utils/warrantyStatus");

function withComputedStatus(warranty) {
  return { ...warranty, status: computeStatus(warranty.endDate, warranty.status) };
}

const list = asyncHandler(async (req, res) => {
  const { status, customerId, productId } = req.query;

  const warranties = await prisma.warranty.findMany({
    where: {
      tenantId: req.user.tenantId,
      ...(customerId && { customerId }),
      ...(productId && { productId }),
    },
    include: { customer: true, product: true, _count: { select: { claims: true } } },
    orderBy: { endDate: "asc" },
  });

  let result = warranties.map(withComputedStatus);
  if (status) result = result.filter((w) => w.status === status);

  res.json(result);
});

const get = asyncHandler(async (req, res) => {
  const warranty = await prisma.warranty.findFirst({
    where: { id: req.params.id, tenantId: req.user.tenantId },
    include: { customer: true, product: true, claims: true },
  });
  if (!warranty) throw new ApiError(404, "Warranty not found");
  res.json(withComputedStatus(warranty));
});

const create = asyncHandler(async (req, res) => {
  const { customerId, productId, serialNumber, purchaseDate, startDate, endDate, terms } = req.body;

  if (!customerId || !productId || !purchaseDate || !startDate || !endDate) {
    throw new ApiError(400, "customerId, productId, purchaseDate, startDate and endDate are required");
  }

  // Verify the referenced customer/product actually belong to this tenant —
  // prevents cross-tenant IDOR (linking a warranty to another company's customer).
  const [customer, product] = await Promise.all([
    prisma.customer.findFirst({ where: { id: customerId, tenantId: req.user.tenantId } }),
    prisma.product.findFirst({ where: { id: productId, tenantId: req.user.tenantId } }),
  ]);
  if (!customer) throw new ApiError(404, "Customer not found");
  if (!product) throw new ApiError(404, "Product not found");

  const warranty = await prisma.warranty.create({
    data: {
      tenantId: req.user.tenantId,
      customerId,
      productId,
      serialNumber,
      purchaseDate: new Date(purchaseDate),
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      terms,
      status: computeStatus(endDate, "ACTIVE"),
    },
    include: { customer: true, product: true },
  });

  res.status(201).json(warranty);
});

const update = asyncHandler(async (req, res) => {
  const existing = await prisma.warranty.findFirst({
    where: { id: req.params.id, tenantId: req.user.tenantId },
  });
  if (!existing) throw new ApiError(404, "Warranty not found");

  const { serialNumber, purchaseDate, startDate, endDate, terms, status } = req.body;

  const nextEndDate = endDate ? new Date(endDate) : existing.endDate;
  const nextStatus = status === "VOID" ? "VOID" : computeStatus(nextEndDate, status || existing.status);

  const warranty = await prisma.warranty.update({
    where: { id: existing.id },
    data: {
      serialNumber,
      purchaseDate: purchaseDate ? new Date(purchaseDate) : undefined,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      terms,
      status: nextStatus,
    },
    include: { customer: true, product: true },
  });

  res.json(warranty);
});

const remove = asyncHandler(async (req, res) => {
  const existing = await prisma.warranty.findFirst({
    where: { id: req.params.id, tenantId: req.user.tenantId },
  });
  if (!existing) throw new ApiError(404, "Warranty not found");

  await prisma.warranty.delete({ where: { id: existing.id } });
  res.status(204).send();
});

module.exports = { list, get, create, update, remove };
