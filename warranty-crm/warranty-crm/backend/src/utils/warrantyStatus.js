const WARNING_DAYS = Number(process.env.WARRANTY_EXPIRY_WARNING_DAYS || 30);

/**
 * Derives the correct status for a warranty from its endDate.
 * VOID is never derived here — it's only ever set explicitly by a user.
 */
function computeStatus(endDate, currentStatus) {
  if (currentStatus === "VOID") return "VOID";

  const now = new Date();
  const end = new Date(endDate);
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysRemaining = Math.ceil((end - now) / msPerDay);

  if (daysRemaining < 0) return "EXPIRED";
  if (daysRemaining <= WARNING_DAYS) return "EXPIRING_SOON";
  return "ACTIVE";
}

module.exports = { computeStatus, WARNING_DAYS };
