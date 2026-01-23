/**
 * Prisma Category Repository Implementation
 *
 * Concrete implementation of ICategoryRepository using Prisma ORM.
 * Handles the conversion between Prisma database models and domain entities.
 *
 * This implementation is part of the Infrastructure layer in Clean Architecture.
 * It implements the interface defined in the Repository layer and depends on
 * Prisma for data persistence.
 *
 * @see ICategoryRepository
 * @see Category
 */

import { PrismaClient, Prisma } from '@prisma/client';
import { ICategoryRepository } from './ICategoryRepository';
import { Category } from '@/entities/Category';

/**
 * Prisma-based Category Repository
 *
 * Implements Category data access using Prisma Client.
 * Converts between Prisma models and domain entities.
 */
export class PrismaCategoryRepository implements ICategoryRepository {
  /**
   * Constructor
   *
   * @param prisma - Prisma Client instance (allows dependency injection for testing)
   */
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Create a new category
   *
   * Converts domain entity to Prisma model.
   * Throws error if unique constraint is violated.
   *
   * @param category - Category entity to create
   * @throws Error if creation fails
   */
  async create(category: Category): Promise<void> {
    try {
      await this.prisma.category.create({
        data: {
          id: category.id,
          name: category.name,
          createdAt: category.createdAt,
          updatedAt: category.updatedAt,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Unique constraint violation
        if (error.code === 'P2002') {
          throw new Error('A category with this name already exists');
        }
      }
      throw error;
    }
  }

  /**
   * Find a category by ID
   *
   * Converts Prisma model to domain entity.
   *
   * @param id - Category ID to search for
   * @returns Category entity if found, null otherwise
   */
  async findById(id: string): Promise<Category | null> {
    const categoryModel = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!categoryModel) {
      return null;
    }

    return this.toEntity(categoryModel);
  }

  /**
   * Find all categories
   *
   * @returns Array of all category entities
   */
  async findAll(): Promise<Category[]> {
    const categories = await this.prisma.category.findMany();

    return categories.map((category) => this.toEntity(category));
  }

  /**
   * Update an existing category
   *
   * Converts domain entity to Prisma model.
   *
   * @param category - Category entity with updated data
   * @throws Error if category doesn't exist or update fails
   */
  async update(category: Category): Promise<void> {
    try {
      await this.prisma.category.update({
        where: { id: category.id },
        data: {
          name: category.name,
          updatedAt: category.updatedAt,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Record not found
        if (error.code === 'P2025') {
          throw new Error(`Category with ID '${category.id}' not found`);
        }
        // Unique constraint violation
        if (error.code === 'P2002') {
          throw new Error('A category with this name already exists');
        }
      }
      throw error;
    }
  }

  /**
   * Delete a category by ID
   *
   * @param id - Category ID to delete
   * @throws Error if category doesn't exist or deletion fails
   */
  async delete(id: string): Promise<void> {
    try {
      await this.prisma.category.delete({
        where: { id },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Record not found
        if (error.code === 'P2025') {
          throw new Error(`Category with ID '${id}' not found`);
        }
        // Foreign key constraint violation (category has products)
        if (error.code === 'P2003') {
          throw new Error('Cannot delete category with associated products');
        }
      }
      throw error;
    }
  }

  /**
   * Check if a category exists by ID
   *
   * Uses count() for efficient existence check (returns 0 or 1).
   *
   * @param id - Category ID to check
   * @returns true if category exists, false otherwise
   */
  async exists(id: string): Promise<boolean> {
    const count = await this.prisma.category.count({
      where: { id },
    });

    return count > 0;
  }

  /**
   * Find a category by name
   *
   * @param name - Category name to search for
   * @returns Category entity if found, null otherwise
   */
  async findByName(name: string): Promise<Category | null> {
    const categoryModel = await this.prisma.category.findFirst({
      where: { name },
    });

    if (!categoryModel) {
      return null;
    }

    return this.toEntity(categoryModel);
  }

  /**
   * Convert Prisma Category model to domain Category entity
   *
   * This is a private helper method to centralize conversion logic.
   *
   * @param categoryModel - Prisma Category model
   * @returns Category domain entity
   * @private
   */
  private toEntity(categoryModel: {
    id: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
  }): Category {
    return Category.fromObject({
      id: categoryModel.id,
      name: categoryModel.name,
      createdAt: categoryModel.createdAt,
      updatedAt: categoryModel.updatedAt,
    });
  }
}
