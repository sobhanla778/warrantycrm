const { PrismaClient } = require("@prisma/client");

// Single shared Prisma instance (avoids exhausting DB connections
// in dev with hot-reload, and is the standard pattern in prod too).
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
});

module.exports = prisma;
