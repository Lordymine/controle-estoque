/**
 * CreateCategory Use Case
 *
 * Use case responsible for creating new categories in the system.
 * Coordinates between the Category entity and Category repository.
 * Delegates validation to the entity and persistence to the repository.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for category creation and depends on:
 * - Category entity (domain model)
 * - ICategoryRepository (data access interface)
 *
 * @see Category
 * @see ICategoryRepository
 */

import { Category } from '@/entities/Category';
import { ICategoryRepository } from '@/repositories/ICategoryRepository';
import { randomCuid } from '@/shared/randomCuid';

/**
 * Input DTO for creating a category
 *
 * Contains all fields needed to create a new category.
 */
export interface CreateCategoryInput {
  name: string;
}

/**
 * CreateCategory Use Case
 *
 * Handles the creation of new categories with validation.
 * Ensures business rules are enforced before persisting.
 */
export class CreateCategoryUseCase {
  /**
   * Constructor
   *
   * @param categoryRepository - Category repository (dependency injection for testing)
   */
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  /**
   * Execute the use case
   *
   * Creates a new category with the provided data.
   * Category entity handles validation (name length, valid characters, etc.).
   * Repository handles persistence and checks for unique name.
   *
   * @param input - Category creation data
   * @returns Created Category entity with generated ID
   * @throws Error if validation fails or repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new CreateCategoryUseCase(categoryRepository);
   * const category = await useCase.execute({
   *   name: 'Electronics'
   * });
   * console.log(category.id); // Generated unique ID
   * ```
   */
  async execute(input: CreateCategoryInput): Promise<Category> {
    // Create Category entity with generated ID and current timestamps
    // The Category constructor will validate all business rules
    const category = Category.fromObject({
      id: randomCuid(),
      name: input.name,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Persist category via repository
    // Repository will verify unique name (unique constraint)
    await this.categoryRepository.create(category);

    // Return the created category entity
    return category;
  }
}
