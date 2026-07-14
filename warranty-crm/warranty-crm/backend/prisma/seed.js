const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 12);

  const tenant = await prisma.tenant.upsert({
    where: { slug: "acme-electronics" },
    update: {},
    create: { name: "Acme Electronics", slug: "acme-electronics", plan: "pro" },
  });

  const admin = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: "admin@acme.test" } },
    update: {},
    create: {
      tenantId: tenant.id,
      name: "Ava Admin",
      email: "admin@acme.test",
      passwordHash,
      role: "TENANT_ADMIN",
    },
  });

  const agent = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: "agent@acme.test" } },
    update: {},
    create: {
      tenantId: tenant.id,
      name: "Alex Agent",
      email: "agent@acme.test",
      passwordHash,
      role: "AGENT",
    },
  });

  const customer = await prisma.customer.create({
    data: {
      tenantId: tenant.id,
      name: "Priya Sharma",
      email: "priya@example.com",
      phone: "+91-98765-43210",
      address: "New Delhi, India",
    },
  });

  const product = await prisma.product.create({
    data: {
      tenantId: tenant.id,
      name: "SmartHome Hub X200",
      sku: "SHX200",
      category: "Smart Home",
      defaultCoverageMonths: 24,
    },
  });

  const now = new Date();
  const in10Days = new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000);

  const warranty = await prisma.warranty.create({
    data: {
      tenantId: tenant.id,
      customerId: customer.id,
      productId: product.id,
      serialNumber: "SHX200-000123",
      purchaseDate: now,
      startDate: now,
      endDate: in10Days,
      status: "EXPIRING_SOON",
      terms: "Standard 2-year limited hardware warranty.",
    },
  });

  await prisma.claim.create({
    data: {
      tenantId: tenant.id,
      warrantyId: warranty.id,
      assignedToId: agent.id,
      subject: "Device won't power on",
      description: "Customer reports the hub no longer boots after a firmware update.",
      status: "OPEN",
      priority: "HIGH",
    },
  });

  console.log("Seed complete.");
  console.log("Login with: company slug = acme-electronics, email = admin@acme.test, password = Password123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
