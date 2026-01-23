/**
 * Product API Routes
 *
 * Defines all HTTP endpoints for product management.
 * Uses fastify-type-provider-zod for type-safe request/response validation.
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
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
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
 * Product response schema
 *
 * Used for consistent API responses across all product endpoints.
 * Returns product data as plain object (not entity instance).
 */
const productResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  purchasePrice: z.number(),
  salePrice: z.number(),
  stockQuantity: z.number(),
  categoryId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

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
  fastify.withTypeProvider<ZodTypeProvider>().post('/products', {
    schema: {
      tags: ['products'],
      summary: 'Create a new product',
      description: 'Creates a new product with dual pricing (purchase and sale prices)',
      body: z.object({
        name: z.string().min(1, 'Name is required').max(200, 'Name cannot exceed 200 characters'),
        description: z.string().max(1000, 'Description cannot exceed 1000 characters').optional().nullable(),
        purchasePrice: z.number().positive('Purchase price must be positive'),
        salePrice: z.number().positive('Sale price must be positive'),
        stockQuantity: z.number().int().nonnegative('Stock quantity cannot be negative'),
        categoryId: z.string().min(1, 'Category ID is required'),
      }),
      response: {
        201: productResponseSchema,
      },
    },
  }, async (request, reply) => {
    const product = await createProductUseCase.execute(request.body);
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
  fastify.withTypeProvider<ZodTypeProvider>().get('/products', {
    schema: {
      tags: ['products'],
      summary: 'List all products',
      description: 'Returns all products with optional category filtering',
      querystring: z.object({
        categoryId: z.string().optional(),
      }),
      response: {
        200: z.array(productResponseSchema),
      },
    },
  }, async (request, reply) => {
    const products = await listProductsUseCase.execute({
      categoryId: request.query.categoryId,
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
  fastify.withTypeProvider<ZodTypeProvider>().get('/products/:id', {
    schema: {
      tags: ['products'],
      summary: 'Get product by ID',
      description: 'Returns a single product by its ID',
      params: z.object({
        id: z.string().min(1, 'Product ID is required'),
      }),
      response: {
        200: productResponseSchema,
        404: z.object({
          error: z.string(),
        }),
      },
    },
  }, async (request, reply) => {
    const product = await getProductUseCase.execute(request.params.id);

    if (!product) {
      return reply.status(404).send({
        error: `Product with ID '${request.params.id}' not found`,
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
  fastify.withTypeProvider<ZodTypeProvider>().put('/products/:id', {
    schema: {
      tags: ['products'],
      summary: 'Update product',
      description: 'Updates an existing product (partial updates supported)',
      params: z.object({
        id: z.string().min(1, 'Product ID is required'),
      }),
      body: z.object({
        name: z.string().min(1).max(200).optional(),
        description: z.string().max(1000).optional().nullable(),
        purchasePrice: z.number().positive().optional(),
        salePrice: z.number().positive().optional(),
        stockQuantity: z.number().int().nonnegative().optional(),
        // categoryId cannot be changed after creation
      }).partial(),
      response: {
        200: productResponseSchema,
        404: z.object({
          error: z.string(),
        }),
      },
    },
  }, async (request, reply) => {
    try {
      const product = await updateProductUseCase.execute({
        id: request.params.id,
        ...request.body,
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
  fastify.withTypeProvider<ZodTypeProvider>().delete('/products/:id', {
    schema: {
      tags: ['products'],
      summary: 'Delete product',
      description: 'Deletes a product by ID',
      params: z.object({
        id: z.string().min(1, 'Product ID is required'),
      }),
      response: {
        204: z.undefined().optional(),
        404: z.object({
          error: z.string(),
        }),
      },
    },
  }, async (request, reply) => {
    try {
      await deleteProductUseCase.execute(request.params.id);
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
