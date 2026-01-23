import fastify from 'fastify';
import cors from '@fastify/cors';
import { ZodTypeProvider, serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import { checkDatabaseHealth, disconnectDatabase } from './infrastructure/database.js';
import { productRoutes } from './presentation/routes/products.js';
import { categoryRoutes } from './presentation/routes/categories.js';
import { userRoutes } from './presentation/routes/users.js';
import { saleRoutes } from './presentation/routes/sales.js';
import { registerErrorHandlers } from './presentation/middleware/errors.js';

/**
 * Creates and configures the Fastify server instance
 *
 * Features:
 * - Zod type provider for type-safe route validation
 * - CORS enabled for all origins (configure for production)
 * - Health check endpoint at /health
 * - Graceful shutdown handling
 * - Database health monitoring
 *
 * @returns Configured Fastify server instance
 */
export async function createServer() {
  // Create Fastify instance with ZodTypeProvider as default
  const server = fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
      transport: {
        target: 'pino-pretty',
        options: {
          translateTime: 'HH:MM:ss Z',
          ignore: 'pid,hostname',
        },
      },
    },
  }).withTypeProvider<ZodTypeProvider>();

  // Set Zod compilers
  server.setValidatorCompiler(validatorCompiler);
  server.setSerializerCompiler(serializerCompiler);

  // Register CORS plugin
  await server.register(cors, {
    origin: true, // Allow all origins in development
    credentials: true,
  });

  // Register API routes
  await server.register(productRoutes, { prefix: '/api' });
  await server.register(categoryRoutes, { prefix: '/api' });
  await server.register(userRoutes, { prefix: '/api' });
  await server.register(saleRoutes, { prefix: '/api' });

  // Health check endpoint
  server.get('/health', async (_, reply) => {
    try {
      // Check database connection
      const dbHealthy = await checkDatabaseHealth();

      return reply.status(200).send({
        status: 'ok',
        timestamp: new Date().toISOString(),
        database: dbHealthy ? 'connected' : 'disconnected',
        uptime: process.uptime(),
      });
    } catch (error) {
      return reply.status(503).send({
        status: 'error',
        timestamp: new Date().toISOString(),
        database: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  // Root endpoint
  server.get('/', async (_, reply) => {
    return reply.send({
      name: 'Controle de Estoque API',
      version: '1.0.0',
      description: 'Inventory Control System Backend API',
      endpoints: {
        health: '/health',
        api: '/api',
        products: '/api/products',
        categories: '/api/categories',
        users: '/api/users',
        sales: '/api/sales',
      },
      documentation: 'https://github.com/your-repo/controle-estoque',
    });
  });

  // Graceful shutdown handler
  const gracefulShutdown = async (signal: string) => {
    server.log.info(`Received ${signal}, shutting down gracefully...`);

    try {
      // Stop accepting new connections
      await server.close();
      server.log.info('HTTP server closed');

      // Disconnect from database
      await disconnectDatabase();
      server.log.info('Database disconnected');

      process.exit(0);
    } catch (error) {
      server.log.error(error, 'Error during shutdown:');
      process.exit(1);
    }
  };

  // Listen for shutdown signals
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

  // Register error handling middleware
  registerErrorHandlers(server);

  return server;
}

/**
 * Starts the Fastify server
 *
 * @param port - Port to listen on (default: 3001)
 * @param host - Host to bind to (default: '0.0.0.0')
 */
export async function startServer(port: number = 3001, host: string = '0.0.0.0') {
  const server = await createServer();

  try {
    const address = await server.listen({ port, host });
    server.log.info(`🚀 Server listening at ${address}`);
    server.log.info(`📚 Health check: http://localhost:${port}/health`);
    server.log.info(`🏠 API root: http://localhost:${port}/`);
  } catch (error) {
    server.log.error(error, 'Error starting server:');
    process.exit(1);
  }

  return server;
}

// Start server if this file is run directly
const port = parseInt(process.env.PORT || '3001', 10);
const host = process.env.HOST || '0.0.0.0';

startServer(port, host);
