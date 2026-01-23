/**
 * UpdateCategory Use Case
 *
 * Use case responsible for updating existing categories in the system.
 * Coordinates between the Category entity and Category repository.
 * Delegates validation to the entity and persistence to the repository.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for category updates and depends on:
 * - Category entity (domain model)
 * - ICategoryRepository (data access interface)
 *
 * @see Category
 * @see ICategoryRepository
 */

import { Category } from '@/entities/Category';
import { ICategoryRepository } from '@/repositories/ICategoryRepository';

/**
 * Input DTO for updating a category
 *
 * All fields are optional to allow partial updates.
 * At least one field must be provided.
 */
export interface UpdateCategoryInput {
  id: string;
  name: string;
}

/**
 * UpdateCategory Use Case
 *
 * Handles the update of existing categories with validation.
 * Ensures business rules are enforced before persisting.
 * Throws error if category doesn't exist.
 */
export class UpdateCategoryUseCase {
  /**
   * Constructor
   *
   * @param categoryRepository - Category repository (dependency injection for testing)
   */
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  /**
   * Execute the use case
   *
   * Updates an existing category with the provided data.
   * Category entity handles validation (name length, valid characters, etc.).
   * Repository handles persistence and verifies category existence.
   *
   * @param input - Category update data
   * @returns Updated Category entity
   * @throws Error if category not found, validation fails, or repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new UpdateCategoryUseCase(categoryRepository);
   * const category = await useCase.execute({
   *   id: 'cat-123',
   *   name: 'Updated Electronics'
   * });
   * console.log(category.name); // 'Updated Electronics'
   * console.log(category.updatedAt); // New timestamp
   * ```
   */
  async execute(input: UpdateCategoryInput): Promise<Category> {
    // Retrieve existing category
    const existingCategory = await this.categoryRepository.findById(input.id);

    // Throw error if category doesn't exist
    if (!existingCategory) {
      throw new Error(`Category with ID '${input.id}' not found`);
    }

    // Build updated category object with new values
    // Use existing values as defaults for fields not provided in input
    const updatedCategory = Category.fromObject({
      id: existingCategory.id,
      name: input.name,
      createdAt: existingCategory.createdAt,
      updatedAt: new Date(), // Update timestamp
    });

    // Persist updated category via repository
    await this.categoryRepository.update(updatedCategory);

    // Return the updated category entity
    return updatedCategory;
  }
}
