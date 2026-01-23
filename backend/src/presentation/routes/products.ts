/**
 * Product API Routes
 *
 * Defines all HTTP endpoints for product management.
 * Delegates business logic to Product use cases following Clean Architecture.
 *
 * Routes:
 * - POST /products - Create new product
 * - GET /products - List all products (with optional category filter)
 * - GET /products/:id - Get single product by ID
 * - PUT /products/:id - Update existing product
 * - DELETE /products/:id - Delete product
 *
 * @see CreateProductUseCase
 * @see GetProductUseCase
 * @see UpdateProductUseCase
 * @see DeleteProductUseCase
 * @see ListProductsUseCase
 */

import { FastifyInstance } from 'fastify';
import {
  CreateProductUseCase,
  GetProductUseCase,
  UpdateProductUseCase,
  DeleteProductUseCase,
  ListProductsUseCase,
} from '@/use-cases';
import { PrismaProductRepository } from '@/repositories';
import { prisma } from '@/infrastructure/database';

/**
 * Register all product routes
 *
 * @param fastify - Fastify server instance
 */
export async function productRoutes(fastify: FastifyInstance) {
  // Initialize repository and use cases
  const productRepository = new PrismaProductRepository(prisma);
  const createProductUseCase = new CreateProductUseCase(productRepository);
  const getProductUseCase = new GetProductUseCase(productRepository);
  const updateProductUseCase = new UpdateProductUseCase(productRepository);
  const deleteProductUseCase = new DeleteProductUseCase(productRepository);
  const listProductsUseCase = new ListProductsUseCase(productRepository);

  /**
   * POST /products
   *
   * Creates a new product in the system.
   * Requires all mandatory fields (name, prices, stock, category).
   * Description is optional.
   *
   * @returns Created product with generated ID and timestamps
   * @throws 400 if validation fails
   * @throws 409 if category doesn't exist (foreign key)
   */
  fastify.post('/products', async (request, reply) => {
    const product = await createProductUseCase.execute(request.body as any);
    return reply.status(201).send(product.toObject());
  });

  /**
   * GET /products
   *
   * Lists all products in the system.
   * Supports optional filtering by category ID via query parameter.
   *
   * @returns Array of products (empty if none found)
   */
  fastify.get('/products', async (request, reply) => {
    const products = await listProductsUseCase.execute({
      categoryId: (request.query as any).categoryId,
    });
    return reply.send(products.map(p => p.toObject()));
  });

  /**
   * GET /products/:id
   *
   * Retrieves a single product by ID.
   *
   * @returns Product data if found
   * @throws 404 if product not found
   */
  fastify.get('/products/:id', async (request, reply) => {
    const product = await getProductUseCase.execute((request.params as any).id);

    if (!product) {
      return reply.status(404).send({
        error: `Product with ID '${(request.params as any).id}' not found`,
      });
    }

    return reply.send(product.toObject());
  });

  /**
   * PUT /products/:id
   *
   * Updates an existing product.
   * Supports partial updates (only provided fields are updated).
   * Category ID cannot be changed (must be set during creation).
   *
   * @returns Updated product data
   * @throws 404 if product not found
   * @throws 400 if validation fails
   */
  fastify.put('/products/:id', async (request, reply) => {
    try {
      const product = await updateProductUseCase.execute({
        id: (request.params as any).id,
        ...(request.body as any),
      });
      return reply.send(product.toObject());
    } catch (error) {
      if (error instanceof Error && error.message.includes('not found')) {
        return reply.status(404).send({
          error: error.message,
        });
      }
      throw error;
    }
  });

  /**
   * DELETE /products/:id
   *
   * Deletes a product from the system.
   * Product must exist to be deleted.
   *
   * @returns 204 No Content on success
   * @throws 404 if product not found
   */
  fastify.delete('/products/:id', async (request, reply) => {
    try {
      await deleteProductUseCase.execute((request.params as any).id);
      return reply.status(204).send();
    } catch (error) {
      if (error instanceof Error && error.message.includes('not found')) {
        return reply.status(404).send({
          error: error.message,
        });
      }
      throw error;
    }
  });
}
