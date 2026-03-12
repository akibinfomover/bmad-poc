let prismaSingleton;

export async function getPrismaClient() {
  if (prismaSingleton) {
    return prismaSingleton;
  }

  const { PrismaClient } = await import("@prisma/client");
  prismaSingleton = new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

  return prismaSingleton;
}
