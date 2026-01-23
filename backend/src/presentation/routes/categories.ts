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
  fastify.withTypeProvider<ZodTypeProvider>().post('/categories', {
    schema: {
      tags: ['categories'],
      summary: 'Create a new category',
      description: 'Creates a new category with a unique name',
      body: z.object({
        name: z.string()
          .min(1, 'Name is required')
          .max(100, 'Name cannot exceed 100 characters')
          .regex(/^[a-zA-Z0-9\s\-_]+$/, 'Name can only contain letters, numbers, spaces, hyphens, and underscores'),
      }),
      response: {
        201: categoryResponseSchema,
      },
    },
  }, async (request, reply) => {
    const category = await createCategoryUseCase.execute(request.body);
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
      response: {
        200: z.array(categoryResponseSchema),
      },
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
  fastify.withTypeProvider<ZodTypeProvider>().get('/categories/:id', {
    schema: {
      tags: ['categories'],
      summary: 'Get category by ID',
      description: 'Returns a single category by its ID',
      params: z.object({
        id: z.string().min(1, 'Category ID is required'),
      }),
      response: {
        200: categoryResponseSchema,
        404: z.object({
          error: z.string(),
        }),
      },
    },
  }, async (request, reply) => {
    const category = await getCategoryUseCase.execute(request.params.id);

    if (!category) {
      return reply.status(404).send({
        error: `Category with ID '${request.params.id}' not found`,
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
  fastify.withTypeProvider<ZodTypeProvider>().put('/categories/:id', {
    schema: {
      tags: ['categories'],
      summary: 'Update category',
      description: 'Updates an existing category name',
      params: z.object({
        id: z.string().min(1, 'Category ID is required'),
      }),
      body: z.object({
        name: z.string()
          .min(1, 'Name is required')
          .max(100, 'Name cannot exceed 100 characters')
          .regex(/^[a-zA-Z0-9\s\-_]+$/, 'Name can only contain letters, numbers, spaces, hyphens, and underscores'),
      }),
      response: {
        200: categoryResponseSchema,
        404: z.object({
          error: z.string(),
        }),
      },
    },
  }, async (request, reply) => {
    try {
      const category = await updateCategoryUseCase.execute({
        id: request.params.id,
        name: request.body.name,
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
  fastify.withTypeProvider<ZodTypeProvider>().delete('/categories/:id', {
    schema: {
      tags: ['categories'],
      summary: 'Delete category',
      description: 'Deletes a category by ID (fails if category has products)',
      params: z.object({
        id: z.string().min(1, 'Category ID is required'),
      }),
      response: {
        204: z.undefined(),
        404: z.object({
          error: z.string(),
        }),
      },
    },
  }, async (request, reply) => {
    try {
      await deleteCategoryUseCase.execute(request.params.id);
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
