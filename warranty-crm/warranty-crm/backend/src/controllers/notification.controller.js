const prisma = require("../config/prisma");
const { asyncHandler, ApiError } = require("../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {
  const { unreadOnly } = req.query;
  const notifications = await prisma.notification.findMany({
    where: {
      tenantId: req.user.tenantId,
      ...(unreadOnly === "true" && { isRead: false }),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  res.json(notifications);
});

const markRead = asyncHandler(async (req, res) => {
  const existing = await prisma.notification.findFirst({
    where: { id: req.params.id, tenantId: req.user.tenantId },
  });
  if (!existing) throw new ApiError(404, "Notification not found");

  const notification = await prisma.notification.update({
    where: { id: existing.id },
    data: { isRead: true },
  });
  res.json(notification);
});

const markAllRead = asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({
    where: { tenantId: req.user.tenantId, isRead: false },
    data: { isRead: true },
  });
  res.status(204).send();
});

module.exports = { list, markRead, markAllRead };
