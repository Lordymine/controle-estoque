/**
 * Sale API Routes
 *
 * Defines all HTTP endpoints for sale management.
 * Uses fastify-type-provider-zod for type-safe request/response validation.
 * Delegates business logic to Sale use cases following Clean Architecture.
 *
 * Routes:
 * - POST /sales - Create new sale with stock deduction
 * - GET /sales - List all sales
 * - GET /sales/:id - Get single sale by ID
 *
 * @see CreateSaleUseCase
 * @see GetSaleUseCase
 * @see ListSalesUseCase
 */

import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import {
  CreateSaleUseCase,
  GetSaleUseCase,
  ListSalesUseCase,
} from '@/use-cases';
import { PrismaSaleRepository } from '@/repositories';
import { PrismaProductRepository } from '@/repositories';
import { PrismaUserRepository } from '@/repositories';
import { prisma } from '@/infrastructure/database';

/**
 * SaleItem response schema
 *
 * Used for consistent API responses for sale items.
 * Returns sale item data as plain object.
 */
const saleItemResponseSchema = z.object({
  id: z.string(),
  quantity: z.number().int().positive(),
  price: z.number().positive(),
  saleId: z.string(),
  productId: z.string(),
});

/**
 * Sale response schema
 *
 * Used for consistent API responses across all sale endpoints.
 * Returns sale data as plain object (not entity instance).
 */
const saleResponseSchema = z.object({
  id: z.string(),
  userId: z.string(),
  total: z.number().nonnegative(),
  createdAt: z.date(),
  items: z.array(saleItemResponseSchema),
});

/**
 * Register all sale routes
 *
 * @param fastify - Fastify server instance
 */
export async function saleRoutes(fastify: FastifyInstance) {
  // Initialize repositories and use cases
  const saleRepository = new PrismaSaleRepository(prisma);
  const productRepository = new PrismaProductRepository(prisma);
  const userRepository = new PrismaUserRepository(prisma);
  const createSaleUseCase = new CreateSaleUseCase(
    saleRepository,
    productRepository,
    userRepository
  );
  const getSaleUseCase = new GetSaleUseCase(saleRepository);
  const listSalesUseCase = new ListSalesUseCase(saleRepository);

  /**
   * POST /sales
   *
   * Creates a new sale in the system.
   * Requires userId and at least one item with productId and quantity.
   * Automatically deducts stock from products and calculates total using product sale prices.
   *
   * @returns Created sale with generated ID, calculated total, and items
   * @throws 400 if validation fails
   * @throws 404 if user or products don't exist
   * @throws 400 if insufficient stock
   */
  fastify.withTypeProvider<ZodTypeProvider>().post('/sales', {
    schema: {
      tags: ['sales'],
      summary: 'Create a new sale',
      description: 'Creates a new sale with automatic stock deduction and total calculation',
      body: z.object({
        userId: z.string().min(1, 'User ID is required'),
        items: z.array(
          z.object({
            productId: z.string().min(1, 'Product ID is required'),
            quantity: z.number().int().positive('Quantity must be positive'),
          })
        ).min(1, 'Sale must have at least one item'),
      }),
      response: {
        201: saleResponseSchema,
        400: z.object({
          error: z.string(),
        }),
        404: z.object({
          error: z.string(),
        }),
      },
    },
  }, async (request, reply) => {
    const sale = await createSaleUseCase.execute(request.body);
    return reply.status(201).send(sale.toObject());
  });

  /**
   * GET /sales
   *
   * Lists all sales in the system.
   *
   * @returns Array of sales with their items (empty if none found)
   */
  fastify.withTypeProvider<ZodTypeProvider>().get('/sales', {
    schema: {
      tags: ['sales'],
      summary: 'List all sales',
      description: 'Returns all sales with their items and totals',
      response: {
        200: z.array(saleResponseSchema),
      },
    },
  }, async (request, reply) => {
    const sales = await listSalesUseCase.execute();
    return reply.send(sales.map(s => s.toObject()));
  });

  /**
   * GET /sales/:id
   *
   * Retrieves a single sale by ID.
   *
   * @returns Sale data with items if found
   * @throws 404 if sale not found
   */
  fastify.withTypeProvider<ZodTypeProvider>().get('/sales/:id', {
    schema: {
      tags: ['sales'],
      summary: 'Get sale by ID',
      description: 'Returns a single sale by its ID with all items',
      params: z.object({
        id: z.string().min(1, 'Sale ID is required'),
      }),
      response: {
        200: saleResponseSchema,
        404: z.object({
          error: z.string(),
        }),
      },
    },
  }, async (request, reply) => {
    const sale = await getSaleUseCase.execute(request.params.id);

    if (!sale) {
      return reply.status(404).send({
        error: `Sale with ID '${request.params.id}' not found`,
      });
    }

    return reply.send(sale.toObject());
  });
}
