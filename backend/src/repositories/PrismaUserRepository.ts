/**
 * Prisma User Repository Implementation
 *
 * Concrete implementation of IUserRepository using Prisma ORM.
 * Handles the conversion between Prisma database models and domain entities.
 *
 * This implementation is part of the Infrastructure layer in Clean Architecture.
 * It implements the interface defined in the Repository layer and depends on
 * Prisma for data persistence.
 *
 * @see IUserRepository
 * @see User
 */

import { PrismaClient, Prisma } from '@prisma/client';
import { IUserRepository } from './IUserRepository';
import { User } from '@/entities/User';

/**
 * Prisma-based User Repository
 *
 * Implements User data access using Prisma Client.
 * Converts between Prisma models and domain entities.
 */
export class PrismaUserRepository implements IUserRepository {
  /**
   * Constructor
   *
   * @param prisma - Prisma Client instance (allows dependency injection for testing)
   */
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Create a new user
   *
   * Converts domain entity to Prisma model.
   * Throws error if unique constraint is violated.
   *
   * @param user - User entity to create
   * @throws Error if creation fails
   */
  async create(user: User): Promise<void> {
    try {
      await this.prisma.user.create({
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Unique constraint violation
        if (error.code === 'P2002') {
          throw new Error('A user with this email already exists');
        }
      }
      throw error;
    }
  }

  /**
   * Find a user by ID
   *
   * Converts Prisma model to domain entity.
   *
   * @param id - User ID to search for
   * @returns User entity if found, null otherwise
   */
  async findById(id: string): Promise<User | null> {
    const userModel = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!userModel) {
      return null;
    }

    return this.toEntity(userModel);
  }

  /**
   * Find all users
   *
   * @returns Array of all user entities
   */
  async findAll(): Promise<User[]> {
    const users = await this.prisma.user.findMany();

    return users.map((user) => this.toEntity(user));
  }

  /**
   * Update an existing user
   *
   * Converts domain entity to Prisma model.
   *
   * @param user - User entity with updated data
   * @throws Error if user doesn't exist or update fails
   */
  async update(user: User): Promise<void> {
    try {
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          name: user.name,
          email: user.email,
          role: user.role,
          updatedAt: user.updatedAt,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Record not found
        if (error.code === 'P2025') {
          throw new Error(`User with ID '${user.id}' not found`);
        }
        // Unique constraint violation
        if (error.code === 'P2002') {
          throw new Error('A user with this email already exists');
        }
      }
      throw error;
    }
  }

  /**
   * Delete a user by ID
   *
   * @param id - User ID to delete
   * @throws Error if user doesn't exist or deletion fails
   */
  async delete(id: string): Promise<void> {
    try {
      await this.prisma.user.delete({
        where: { id },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Record not found
        if (error.code === 'P2025') {
          throw new Error(`User with ID '${id}' not found`);
        }
        // Foreign key constraint violation (user has sales)
        if (error.code === 'P2003') {
          throw new Error('Cannot delete user with associated sales');
        }
      }
      throw error;
    }
  }

  /**
   * Check if a user exists by ID
   *
   * Uses count() for efficient existence check (returns 0 or 1).
   *
   * @param id - User ID to check
   * @returns true if user exists, false otherwise
   */
  async exists(id: string): Promise<boolean> {
    const count = await this.prisma.user.count({
      where: { id },
    });

    return count > 0;
  }

  /**
   * Find a user by email
   *
   * @param email - User email to search for
   * @returns User entity if found, null otherwise
   */
  async findByEmail(email: string): Promise<User | null> {
    const userModel = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!userModel) {
      return null;
    }

    return this.toEntity(userModel);
  }

  /**
   * Convert Prisma User model to domain User entity
   *
   * This is a private helper method to centralize conversion logic.
   *
   * @param userModel - Prisma User model
   * @returns User domain entity
   * @private
   */
  private toEntity(userModel: {
    id: string;
    name: string;
    email: string;
    role: string;
    createdAt: Date;
    updatedAt: Date;
  }): User {
    return User.fromObject({
      id: userModel.id,
      name: userModel.name,
      email: userModel.email,
      role: userModel.role,
      createdAt: userModel.createdAt,
      updatedAt: userModel.updatedAt,
    });
  }
}
