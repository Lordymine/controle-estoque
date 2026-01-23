/**
 * Category API Routes
 *
 * Defines all HTTP endpoints for category management.
 * Uses fastify-type-provider-zod for type-safe request/response validation.
 * Delegates business logic to Category use cases following Clean Architecture.
 *
 * Routes:
 * - POST /categories - Create new category
 * - GET /categories - List all categories
 * - GET /categories/:id - Get single category by ID
 * - PUT /categories/:id - Update existing category
 * - DELETE /categories/:id - Delete category
 *
 * @see CreateCategoryUseCase
 * @see GetCategoryUseCase
 * @see UpdateCategoryUseCase
 * @see DeleteCategoryUseCase
 * @see ListCategoriesUseCase
 */

import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import {
  CreateCategoryUseCase,
  GetCategoryUseCase,
  UpdateCategoryUseCase,
  DeleteCategoryUseCase,
  ListCategoriesUseCase,
} from '@/use-cases';
import { PrismaCategoryRepository } from '@/repositories';
import { prisma } from '@/infrastructure/database';

/**
 * Category response schema
 *
 * Used for consistent API responses across all category endpoints.
 * Returns category data as plain object (not entity instance).
 */
const categoryResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

/**
 * Register all category routes
 *
 * @param fastify - Fastify server instance
 */
export async function categoryRoutes(fastify: FastifyInstance) {
  // Initialize repository and use cases
  const categoryRepository = new PrismaCategoryRepository(prisma);
  const createCategoryUseCase = new CreateCategoryUseCase(categoryRepository);
  const getCategoryUseCase = new GetCategoryUseCase(categoryRepository);
  const updateCategoryUseCase = new UpdateCategoryUseCase(categoryRepository);
  const deleteCategoryUseCase = new DeleteCategoryUseCase(categoryRepository);
  const listCategoriesUseCase = new ListCategoriesUseCase(categoryRepository);

  /**
   * POST /categories
   *
   * Creates a new category in the system.
   * Requires name field which must be unique.
   *
   * @returns Created category with generated ID and timestamps
   * @throws 400 if validation fails
   * @throws 409 if category name already exists (unique constraint)
   */
  fastify.post('/categories', {}, async (request, reply) => {
    const category = await createCategoryUseCase.execute(request.body as any);
    return reply.status(201).send(category.toObject());
  });

  /**
   * GET /categories
   *
   * Lists all categories in the system.
   * No filtering or pagination supported (simple list).
   *
   * @returns Array of categories (empty if none found)
   */
  fastify.withTypeProvider<ZodTypeProvider>().get('/categories', {
    schema: {
      tags: ['categories'],
      summary: 'List all categories',
      description: 'Returns all categories in the system',
    },
  }, async (request, reply) => {
    const categories = await listCategoriesUseCase.execute();
    return reply.send(categories.map(c => c.toObject()));
  });

  /**
   * GET /categories/:id
   *
   * Retrieves a single category by ID.
   *
   * @returns Category data if found
   * @throws 404 if category not found
   */
  fastify.get('/categories/:id', {}, async (request, reply) => {
    const category = await getCategoryUseCase.execute((request.params as any).id);

    if (!category) {
      return reply.status(404).send({
        error: `Category with ID '${(request.params as any).id}' not found`,
      });
    }

    return reply.send(category.toObject());
  });

  /**
   * PUT /categories/:id
   *
   * Updates an existing category.
   * Only the name field can be updated.
   *
   * @returns Updated category data
   * @throws 404 if category not found
   * @throws 400 if validation fails
   * @throws 409 if new name conflicts with existing category
   */
  fastify.put('/categories/:id', {}, async (request, reply) => {
    try {
      const category = await updateCategoryUseCase.execute({
        id: (request.params as any).id,
        name: (request.body as any).name,
      });
      return reply.send(category.toObject());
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
   * DELETE /categories/:id
   *
   * Deletes a category by ID.
   * Will fail if category has associated products (foreign key constraint).
   *
   * @returns 204 No Content on success
   * @throws 404 if category not found
   * @throws 409 if category has products (foreign key constraint)
   */
  fastify.delete('/categories/:id', {}, async (request, reply) => {
    try {
      await deleteCategoryUseCase.execute((request.params as any).id);
      return reply.status(204).send();
    } catch (error) {
      if (error instanceof Error && error.message.includes('not found')) {
        return reply.status(404).send({
          error: error.message,
        });
      }
      if (error instanceof Error && error.message.includes('Cannot delete category with associated products')) {
        return reply.status(409).send({
          error: 'Foreign key constraint',
          message: 'Não é possível excluir categoria com produtos associados',
        });
      }
      throw error;
    }
  });
}
