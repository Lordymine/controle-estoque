import { PrismaClient } from '@prisma/client';

/**
 * Prisma Client singleton instance
 *
 * This ensures we don't create multiple instances of Prisma Client
 * which can lead to connection pool exhaustion in development
 * when hot reloading occurs.
 *
 * @see https://www.prisma.io/docs/support/help-articles/nextjs-prisma-client-dev-practices
 */
declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

/**
 * Prisma Client instance with logging configuration
 *
 * In development, logs all queries to help with debugging.
 * In production, only logs errors.
 */
const prismaClientSingleton = () => {
  return new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'info', 'warn', 'error']
        : ['error'],
  });
};

/**
 * Global Prisma Client instance
 *
 * Uses globalThis to persist across hot reloads in development.
 * In production, creates a new instance each time the module is imported.
 */
export const prisma = globalThis.prisma ?? prismaClientSingleton();

/**
 * Assign to global scope only in non-production environments
 * This prevents multiple instances during hot reloading in development
 */
if (process.env.NODE_ENV !== 'production') {
  globalThis.prisma = prisma;
}

/**
 * Graceful shutdown helper
 *
 * Disconnects Prisma Client when the application shuts down.
 * Should be called in process shutdown handlers.
 *
 * @example
 * ```ts
 * process.on('beforeExit', async () => {
 *   await disconnectDatabase();
 * });
 * ```
 */
export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}

/**
 * Database health check
 *
 * Verifies that the database connection is working properly.
 *
 * @returns Promise that resolves to true if connection is successful
 * @throws Error if database connection fails
 *
 * @example
 * ```ts
 * try {
 *   const isHealthy = await checkDatabaseHealth();
 *   console.log('Database is healthy:', isHealthy);
 * } catch (error) {
 *   console.error('Database health check failed:', error);
 * }
 * ```
 */
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    throw new Error(`Database health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Soft delete middleware (optional)
 *
 * Uncomment and modify if you want to implement soft deletes globally.
 * Requires adding deletedAt field to your Prisma models.
 */
/*
prisma.$use(async (params, next) => {
  // Check if the model has a deletedAt field
  if (params.model && params.action === 'delete') {
    // Change delete to update
    params.action = 'update';
    params.args.data = {
      deletedAt: new Date(),
    };
  }
  return next(params);
});
*/
