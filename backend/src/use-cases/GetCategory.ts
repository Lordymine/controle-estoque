/**
 * GetCategory Use Case
 *
 * Use case responsible for retrieving a single category by ID.
 * Coordinates between the Category entity and Category repository.
 * Validates category existence and returns the category entity.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for category retrieval and depends on:
 * - Category entity (domain model)
 * - ICategoryRepository (data access interface)
 *
 * @see Category
 * @see ICategoryRepository
 */

import { Category } from '@/entities/Category';
import { ICategoryRepository } from '@/repositories/ICategoryRepository';

/**
 * GetCategory Use Case
 *
 * Handles the retrieval of a category by its ID.
 * Returns null if category is not found (non-throwing behavior).
 */
export class GetCategoryUseCase {
  /**
   * Constructor
   *
   * @param categoryRepository - Category repository (dependency injection for testing)
   */
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  /**
   * Execute the use case
   *
   * Retrieves a category by its ID.
   * Repository handles the actual data retrieval.
   *
   * @param id - Category ID to retrieve
   * @returns Category entity if found, null otherwise
   * @throws Error if repository error occurs (not including "not found")
   *
   * @example
   * ```ts
   * const useCase = new GetCategoryUseCase(categoryRepository);
   * const category = await useCase.execute('cat-123');
   * if (category) {
   *   console.log(category.name);
   * } else {
   *   console.log('Category not found');
   * }
   * ```
   */
  async execute(id: string): Promise<Category | null> {
    // Retrieve category via repository
    // Repository returns null if category doesn't exist (non-throwing)
    const category = await this.categoryRepository.findById(id);

    // Return the category entity or null
    return category;
  }
}
