const prisma = require("../config/prisma");
const { asyncHandler, ApiError } = require("../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {
  const { status, assignedToId } = req.query;

  const claims = await prisma.claim.findMany({
    where: {
      tenantId: req.user.tenantId,
      ...(status && { status }),
      ...(assignedToId && { assignedToId }),
    },
    include: {
      warranty: { include: { customer: true, product: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
  });
  res.json(claims);
});

const get = asyncHandler(async (req, res) => {
  const claim = await prisma.claim.findFirst({
    where: { id: req.params.id, tenantId: req.user.tenantId },
    include: {
      warranty: { include: { customer: true, product: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });
  if (!claim) throw new ApiError(404, "Claim not found");
  res.json(claim);
});

const create = asyncHandler(async (req, res) => {
  const { warrantyId, subject, description, priority, assignedToId } = req.body;
  if (!warrantyId || !subject || !description) {
    throw new ApiError(400, "warrantyId, subject and description are required");
  }

  const warranty = await prisma.warranty.findFirst({
    where: { id: warrantyId, tenantId: req.user.tenantId },
  });
  if (!warranty) throw new ApiError(404, "Warranty not found");

  if (assignedToId) {
    const agent = await prisma.user.findFirst({ where: { id: assignedToId, tenantId: req.user.tenantId } });
    if (!agent) throw new ApiError(404, "Assigned user not found");
  }

  const claim = await prisma.claim.create({
    data: {
      tenantId: req.user.tenantId,
      warrantyId,
      subject,
      description,
      priority: priority || "MEDIUM",
      assignedToId: assignedToId || null,
    },
    include: { warranty: { include: { customer: true, product: true } }, assignedTo: true },
  });

  await prisma.notification.create({
    data: {
      tenantId: req.user.tenantId,
      type: "CLAIM_CREATED",
      message: `New claim opened: "${subject}"`,
      entityId: claim.id,
    },
  });

  res.status(201).json(claim);
});

const update = asyncHandler(async (req, res) => {
  const existing = await prisma.claim.findFirst({
    where: { id: req.params.id, tenantId: req.user.tenantId },
  });
  if (!existing) throw new ApiError(404, "Claim not found");

  const { subject, description, status, priority, resolution, assignedToId } = req.body;

  if (assignedToId) {
    const agent = await prisma.user.findFirst({ where: { id: assignedToId, tenantId: req.user.tenantId } });
    if (!agent) throw new ApiError(404, "Assigned user not found");
  }

  const isResolving = status && ["RESOLVED", "REJECTED"].includes(status) && existing.status !== status;

  const claim = await prisma.claim.update({
    where: { id: existing.id },
    data: {
      subject,
      description,
      status,
      priority,
      resolution,
      assignedToId,
      resolvedAt: isResolving ? new Date() : existing.resolvedAt,
    },
    include: { warranty: { include: { customer: true, product: true } }, assignedTo: true },
  });

  if (status && status !== existing.status) {
    await prisma.notification.create({
      data: {
        tenantId: req.user.tenantId,
        type: "CLAIM_UPDATED",
        message: `Claim "${claim.subject}" moved to ${status.replace("_", " ").toLowerCase()}`,
        entityId: claim.id,
      },
    });
  }

  res.json(claim);
});

const remove = asyncHandler(async (req, res) => {
  const existing = await prisma.claim.findFirst({
    where: { id: req.params.id, tenantId: req.user.tenantId },
  });
  if (!existing) throw new ApiError(404, "Claim not found");

  await prisma.claim.delete({ where: { id: existing.id } });
  res.status(204).send();
});

module.exports = { list, get, create, update, remove };
