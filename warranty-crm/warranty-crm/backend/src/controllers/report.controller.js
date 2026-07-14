const prisma = require("../config/prisma");
const { asyncHandler } = require("../utils/asyncHandler");
const { computeStatus, WARNING_DAYS } = require("../utils/warrantyStatus");

/**
 * GET /api/reports/dashboard
 * Single aggregate payload that drives the dashboard's KPI cards and charts.
 */
const dashboard = asyncHandler(async (req, res) => {
  const tenantId = req.user.tenantId;

  const [customerCount, productCount, warranties, claims] = await Promise.all([
    prisma.customer.count({ where: { tenantId } }),
    prisma.product.count({ where: { tenantId } }),
    prisma.warranty.findMany({ where: { tenantId }, select: { id: true, endDate: true, status: true } }),
    prisma.claim.findMany({
      where: { tenantId },
      select: { id: true, status: true, priority: true, createdAt: true, resolvedAt: true },
    }),
  ]);

  const warrantyStatusCounts = { ACTIVE: 0, EXPIRING_SOON: 0, EXPIRED: 0, VOID: 0 };
  for (const w of warranties) {
    warrantyStatusCounts[computeStatus(w.endDate, w.status)]++;
  }

  const claimStatusCounts = { OPEN: 0, IN_PROGRESS: 0, RESOLVED: 0, REJECTED: 0 };
  const claimPriorityCounts = { LOW: 0, MEDIUM: 0, HIGH: 0, URGENT: 0 };
  let totalResolutionMs = 0;
  let resolvedCount = 0;

  for (const c of claims) {
    claimStatusCounts[c.status]++;
    claimPriorityCounts[c.priority]++;
    if (c.resolvedAt) {
      totalResolutionMs += new Date(c.resolvedAt) - new Date(c.createdAt);
      resolvedCount++;
    }
  }

  const avgResolutionHours = resolvedCount > 0 ? Math.round(totalResolutionMs / resolvedCount / 3600000) : null;

  // Claims per month, last 6 months — for a trend chart.
  const now = new Date();
  const months = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return { key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, label: d.toLocaleString("default", { month: "short" }), count: 0 };
  });
  const monthIndex = Object.fromEntries(months.map((m, i) => [m.key, i]));
  for (const c of claims) {
    const d = new Date(c.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    if (key in monthIndex) months[monthIndex[key]].count++;
  }

  res.json({
    kpis: {
      totalCustomers: customerCount,
      totalProducts: productCount,
      totalWarranties: warranties.length,
      totalClaims: claims.length,
      openClaims: claimStatusCounts.OPEN + claimStatusCounts.IN_PROGRESS,
      expiringSoon: warrantyStatusCounts.EXPIRING_SOON,
      avgResolutionHours,
      expiryWarningDays: WARNING_DAYS,
    },
    warrantyStatusCounts,
    claimStatusCounts,
    claimPriorityCounts,
    claimsTrend: months.map(({ label, count }) => ({ month: label, count })),
  });
});

module.exports = { dashboard };
