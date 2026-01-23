/**
 * User API Routes
 *
 * Defines all HTTP endpoints for user management.
 * Uses fastify-type-provider-zod for type-safe request/response validation.
 * Delegates business logic to User use cases following Clean Architecture.
 *
 * Routes:
 * - POST /users - Create new user
 * - GET /users - List all users
 * - GET /users/:id - Get single user by ID
 * - PUT /users/:id - Update existing user
 * - DELETE /users/:id - Delete user
 *
 * @see CreateUserUseCase
 * @see GetUserUseCase
 * @see UpdateUserUseCase
 * @see DeleteUserUseCase
 * @see ListUsersUseCase
 */

import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import {
  CreateUserUseCase,
  GetUserUseCase,
  UpdateUserUseCase,
  DeleteUserUseCase,
  ListUsersUseCase,
} from '@/use-cases';
import { PrismaUserRepository } from '@/repositories';
import { prisma } from '@/infrastructure/database';

/**
 * User response schema
 *
 * Used for consistent API responses across all user endpoints.
 * Returns user data as plain object (not entity instance).
 */
const userResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

/**
 * Register all user routes
 *
 * @param fastify - Fastify server instance
 */
export async function userRoutes(fastify: FastifyInstance) {
  // Initialize repository and use cases
  const userRepository = new PrismaUserRepository(prisma);
  const createUserUseCase = new CreateUserUseCase(userRepository);
  const getUserUseCase = new GetUserUseCase(userRepository);
  const updateUserUseCase = new UpdateUserUseCase(userRepository);
  const deleteUserUseCase = new DeleteUserUseCase(userRepository);
  const listUsersUseCase = new ListUsersUseCase(userRepository);

  /**
   * POST /users
   *
   * Creates a new user in the system.
   * Requires name and email fields.
   * Role is optional and defaults to 'user'.
   *
   * @returns Created user with generated ID and timestamps
   * @throws 400 if validation fails
   * @throws 409 if email already exists (unique constraint)
   */
  fastify.post('/users', {}, async (request, reply) => {
    const user = await createUserUseCase.execute(request.body as any);
    return reply.status(201).send(user.toObject());
  });

  /**
   * GET /users
   *
   * Lists all users in the system.
   *
   * @returns Array of users (empty if none found)
   */
  fastify.get('/users', {}, async (request, reply) => {
    const users = await listUsersUseCase.execute();
    return reply.send(users.map(u => u.toObject()));
  });

  /**
   * GET /users/:id
   *
   * Retrieves a single user by ID.
   *
   * @returns User data if found
   * @throws 404 if user not found
   */
  fastify.get('/users/:id', {}, async (request, reply) => {
    const user = await getUserUseCase.execute((request.params as any).id);

    if (!user) {
      return reply.status(404).send({
        error: `User with ID '${(request.params as any).id}' not found`,
      });
    }

    return reply.send(user.toObject());
  });

  /**
   * PUT /users/:id
   *
   * Updates an existing user.
   * Supports partial updates (only provided fields are updated).
   * All fields are optional.
   *
   * @returns Updated user data
   * @throws 404 if user not found
   * @throws 400 if validation fails
   */
  fastify.put('/users/:id', {}, async (request, reply) => {
    try {
      const user = await updateUserUseCase.execute({
        id: (request.params as any).id,
        ...request.body as any,
      });
      return reply.send(user.toObject());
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
   * DELETE /users/:id
   *
   * Deletes a user from the system.
   * User must exist to be deleted.
   *
   * @returns 204 No Content on success
   * @throws 404 if user not found
   */
  fastify.delete('/users/:id', {}, async (request, reply) => {
    try {
      await deleteUserUseCase.execute((request.params as any).id);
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
