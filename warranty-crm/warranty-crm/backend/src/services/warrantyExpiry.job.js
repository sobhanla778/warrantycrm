const cron = require("node-cron");
const prisma = require("../config/prisma");
const { computeStatus, WARNING_DAYS } = require("../utils/warrantyStatus");
const { sendMail } = require("./email.service");

/**
 * Scans every non-void warranty, recomputes its status, persists any
 * change, and creates an in-app notification (+ best-effort email to
 * the tenant's admins) the moment a warranty crosses into
 * EXPIRING_SOON or EXPIRED. Idempotent: re-running the same day will
 * not create duplicate notifications because we only act on a status
 * *change* detected during this run.
 */
async function runExpirySweep() {
  const warranties = await prisma.warranty.findMany({
    where: { status: { not: "VOID" } },
    include: { customer: true, product: true, tenant: true },
  });

  let flagged = 0;

  for (const w of warranties) {
    const nextStatus = computeStatus(w.endDate, w.status);
    if (nextStatus === w.status) continue;

    await prisma.warranty.update({ where: { id: w.id }, data: { status: nextStatus } });

    if (nextStatus === "EXPIRING_SOON" || nextStatus === "EXPIRED") {
      flagged++;
      const message =
        nextStatus === "EXPIRING_SOON"
          ? `Warranty for ${w.customer.name} (${w.product.name}) expires within ${WARNING_DAYS} days`
          : `Warranty for ${w.customer.name} (${w.product.name}) has expired`;

      await prisma.notification.create({
        data: {
          tenantId: w.tenantId,
          type: nextStatus === "EXPIRING_SOON" ? "WARRANTY_EXPIRING" : "WARRANTY_EXPIRED",
          message,
          entityId: w.id,
        },
      });

      const admins = await prisma.user.findMany({
        where: { tenantId: w.tenantId, role: "TENANT_ADMIN", isActive: true },
      });
      for (const admin of admins) {
        await sendMail({
          to: admin.email,
          subject: `[Warranty CRM] ${message}`,
          html: `<p>${message}</p><p>Serial: ${w.serialNumber || "n/a"}</p>`,
        }).catch((err) => console.error("Failed to send expiry email:", err.message));
      }
    }
  }

  console.log(`[warranty-expiry-job] Swept ${warranties.length} warranties, flagged ${flagged} status changes.`);
}

// Runs once every day at 06:00 server time.
function scheduleWarrantyExpiryJob() {
  cron.schedule("0 6 * * *", () => {
    runExpirySweep().catch((err) => console.error("[warranty-expiry-job] failed:", err));
  });
  console.log("[warranty-expiry-job] scheduled daily at 06:00");
}

module.exports = { scheduleWarrantyExpiryJob, runExpirySweep };
