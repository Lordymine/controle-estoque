/**
 * CreateProduct Use Case
 *
 * Use case responsible for creating new products in the system.
 * Coordinates between the Product entity and Product repository.
 * Delegates validation to the entity and persistence to the repository.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for product creation and depends on:
 * - Product entity (domain model)
 * - IProductRepository (data access interface)
 *
 * @see Product
 * @see IProductRepository
 */

import { Product } from '@/entities/Product';
import { IProductRepository } from '@/repositories/IProductRepository';
import { randomCuid } from '@/shared/randomCuid';

/**
 * Input DTO for creating a product
 *
 * Contains all fields needed to create a new product.
 * The description field is optional.
 */
export interface CreateProductInput {
  name: string;
  description?: string | null;
  purchasePrice: number;
  salePrice: number;
  stockQuantity: number;
  categoryId: string;
}

/**
 * CreateProduct Use Case
 *
 * Handles the creation of new products with validation.
 * Ensures business rules are enforced before persisting.
 */
export class CreateProductUseCase {
  /**
   * Constructor
   *
   * @param productRepository - Product repository (dependency injection for testing)
   */
  constructor(private readonly productRepository: IProductRepository) {}

  /**
   * Execute the use case
   *
   * Creates a new product with the provided data.
   * Product entity handles validation (name length, positive prices, etc.).
   * Repository handles persistence and checks for category existence.
   *
   * @param input - Product creation data
   * @returns Created Product entity with generated ID
   * @throws Error if validation fails or repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new CreateProductUseCase(productRepository);
   * const product = await useCase.execute({
   *   name: 'Laptop',
   *   description: 'High-performance laptop',
   *   purchasePrice: 800,
   *   salePrice: 1200,
   *   stockQuantity: 10,
   *   categoryId: 'cat-123'
   * });
   * console.log(product.id); // Generated unique ID
   * ```
   */
  async execute(input: CreateProductInput): Promise<Product> {
    // Create Product entity with generated ID and current timestamps
    // The Product constructor will validate all business rules
    const product = Product.fromObject({
      id: randomCuid(),
      name: input.name,
      description: input.description || null,
      purchasePrice: input.purchasePrice,
      salePrice: input.salePrice,
      stockQuantity: input.stockQuantity,
      categoryId: input.categoryId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Persist product via repository
    // Repository will verify category exists (foreign key constraint)
    // Repository will verify unique name (unique constraint)
    await this.productRepository.create(product);

    // Return the created product entity
    return product;
  }
}
