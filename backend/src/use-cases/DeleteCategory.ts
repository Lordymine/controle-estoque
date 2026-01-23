/**
 * DeleteCategory Use Case
 *
 * Use case responsible for deleting categories from the system.
 * Coordinates between the Category entity and Category repository.
 * Validates category existence before deletion.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for category deletion and depends on:
 * - Category entity (domain model)
 * - ICategoryRepository (data access interface)
 *
 * @see Category
 * @see ICategoryRepository
 */

import { ICategoryRepository } from '@/repositories/ICategoryRepository';

/**
 * DeleteCategory Use Case
 *
 * Handles the deletion of categories by ID.
 * Ensures category exists before deletion.
 * Throws error if category doesn't exist.
 */
export class DeleteCategoryUseCase {
  /**
   * Constructor
   *
   * @param categoryRepository - Category repository (dependency injection for testing)
   */
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  /**
   * Execute the use case
   *
   * Deletes a category by its ID.
   * Verifies category exists before deletion.
   * Repository handles the actual deletion.
   *
   * @param id - Category ID to delete
   * @returns Promise that resolves when category is deleted
   * @throws Error if category not found or repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new DeleteCategoryUseCase(categoryRepository);
   * await useCase.execute('cat-123');
   * console.log('Category deleted successfully');
   * ```
   */
  async execute(id: string): Promise<void> {
    // Check if category exists
    const exists = await this.categoryRepository.exists(id);

    // Throw error if category doesn't exist
    if (!exists) {
      throw new Error(`Category with ID '${id}' not found`);
    }

    // Delete category via repository
    await this.categoryRepository.delete(id);
  }
}
