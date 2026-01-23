/**
 * Sale API Routes
 *
 * Defines all HTTP endpoints for sale management.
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
  fastify.post('/sales', async (request, reply) => {
    try {
      const sale = await createSaleUseCase.execute(request.body as any);
      return reply.status(201).send(sale.toObject());
    } catch (error) {
      // Handle insufficient stock error
      if (error instanceof Error && error.message.includes('Insufficient stock')) {
        return reply.status(400).send({
          error: 'Validação',
          message: error.message.replace(
            'Insufficient stock for product',
            'Estoque insuficiente para o produto'
          ).replace('Available:', 'Disponível:').replace('Requested:', 'Solicitado:')
        });
      }

      // Handle user not found error
      if (error instanceof Error && error.message.includes('User with ID') && error.message.includes('not found')) {
        return reply.status(404).send({
          error: 'Usuário não encontrado',
          message: 'Usuário não encontrado'
        });
      }

      // Handle product not found error
      if (error instanceof Error && error.message.includes('Product with ID') && error.message.includes('not found')) {
        return reply.status(404).send({
          error: 'Produto não encontrado',
          message: 'Produto não encontrado'
        });
      }

      // Handle other validation errors
      if (error instanceof Error) {
        return reply.status(400).send({
          error: 'Erro de validação',
          message: error.message
        });
      }

      // Re-throw unknown errors
      throw error;
    }
  });

  /**
   * GET /sales
   *
   * Lists all sales in the system.
   *
   * @returns Array of sales with their items (empty if none found)
   */
  fastify.get('/sales', async (request, reply) => {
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
  fastify.get('/sales/:id', async (request, reply) => {
    const params = request.params as any;
    const sale = await getSaleUseCase.execute(params.id);

    if (!sale) {
      return reply.status(404).send({
        error: `Sale with ID '${params.id}' not found`,
      });
    }

    return reply.send(sale.toObject());
  });
}
