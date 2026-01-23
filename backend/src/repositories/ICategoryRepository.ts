/**
 * Category Repository Interface
 *
 * Defines the contract for Category data access operations.
 * Following Clean Architecture principles, this interface is independent
 * of any specific implementation (Prisma, MongoDB, SQL, etc.).
 *
 * The repository layer is responsible for:
 * - Data access and persistence
 * - Converting between storage models and domain entities
 * - Abstracting database-specific details from use cases
 *
 * @see Category
 */

import { Category } from '@/entities/Category';

/**
 * Category Repository Interface
 *
 * Provides CRUD operations for Category entities.
 * All methods return domain entities, not database models.
 */
export interface ICategoryRepository {
  /**
   * Create a new category
   *
   * @param category - Category entity to create
   * @returns Promise that resolves when category is created
   * @throws Error if creation fails (e.g., unique constraint violated)
   *
   * @example
   * ```ts
   * const category = Category.fromObject({
   *   id: 'cat-123',
   *   name: 'Electronics',
   *   createdAt: new Date(),
   *   updatedAt: new Date()
   * });
   * await repository.create(category);
   * ```
   */
  create(category: Category): Promise<void>;

  /**
   * Find a category by ID
   *
   * @param id - Category ID to search for
   * @returns Category entity if found, null otherwise
   *
   * @example
   * ```ts
   * const category = await repository.findById('cat-123');
   * if (category) {
   *   console.log(category.name);
   * } else {
   *   console.log('Category not found');
   * }
   * ```
   */
  findById(id: string): Promise<Category | null>;

  /**
   * Find all categories
   *
   * @returns Array of all categories in the database
   *
   * @example
   * ```ts
   * const categories = await repository.findAll();
   * categories.forEach(category => {
   *   console.log(category.name);
   * });
   * ```
   */
  findAll(): Promise<Category[]>;

  /**
   * Update an existing category
   *
   * @param category - Category entity with updated data
   * @returns Promise that resolves when category is updated
   * @throws Error if category doesn't exist or update fails
   *
   * @example
   * ```ts
   * category.updateName('Updated Electronics');
   * await repository.update(category);
   * ```
   */
  update(category: Category): Promise<void>;

  /**
   * Delete a category by ID
   *
   * @param id - Category ID to delete
   * @returns Promise that resolves when category is deleted
   * @throws Error if category doesn't exist or deletion fails
   *
   * @example
   * ```ts
   * await repository.delete('cat-123');
   * ```
   */
  delete(id: string): Promise<void>;

  /**
   * Check if a category exists by ID
   *
   * @param id - Category ID to check
   * @returns true if category exists, false otherwise
   *
   * @example
   * ```ts
   * const exists = await repository.exists('cat-123');
   * if (!exists) {
   *   console.log('Category not found');
   * }
   * ```
   */
  exists(id: string): Promise<boolean>;

  /**
   * Find a category by name
   *
   * @param name - Category name to search for
   * @returns Category entity if found, null otherwise
   *
   * @example
   * ```ts
   * const category = await repository.findByName('Electronics');
   * if (category) {
   *   console.log(`Category ID: ${category.id}`);
   * }
   * ```
   */
  findByName(name: string): Promise<Category | null>;
}
