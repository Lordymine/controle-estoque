/**
 * ListCategories Use Case
 *
 * Use case responsible for listing categories from the system.
 * Coordinates between the Category entity and Category repository.
 * Returns all categories in the system.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for category listing and depends on:
 * - Category entity (domain model)
 * - ICategoryRepository (data access interface)
 *
 * @see Category
 * @see ICategoryRepository
 */

import { Category } from '@/entities/Category';
import { ICategoryRepository } from '@/repositories/ICategoryRepository';

/**
 * ListCategories Use Case
 *
 * Handles the listing of all categories.
 * Returns array of categories (empty if none found).
 */
export class ListCategoriesUseCase {
  /**
   * Constructor
   *
   * @param categoryRepository - Category repository (dependency injection for testing)
   */
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  /**
   * Execute the use case
   *
   * Lists all categories in the system.
   * Repository handles the actual data retrieval.
   *
   * @returns Array of Category entities (empty if none found)
   * @throws Error if repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new ListCategoriesUseCase(categoryRepository);
   * const categories = await useCase.execute();
   * categories.forEach(category => {
   *   console.log(category.name);
   * });
   * ```
   */
  async execute(): Promise<Category[]> {
    // Return all categories via repository
    return await this.categoryRepository.findAll();
  }
}
