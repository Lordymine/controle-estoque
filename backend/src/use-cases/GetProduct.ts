/**
 * GetProduct Use Case
 *
 * Use case responsible for retrieving a single product by ID.
 * Coordinates between the Product entity and Product repository.
 * Validates product existence and returns the product entity.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for product retrieval and depends on:
 * - Product entity (domain model)
 * - IProductRepository (data access interface)
 *
 * @see Product
 * @see IProductRepository
 */

import { Product } from '@/entities/Product';
import { IProductRepository } from '@/repositories/IProductRepository';

/**
 * GetProduct Use Case
 *
 * Handles the retrieval of a product by its ID.
 * Returns null if product is not found (non-throwing behavior).
 */
export class GetProductUseCase {
  /**
   * Constructor
   *
   * @param productRepository - Product repository (dependency injection for testing)
   */
  constructor(private readonly productRepository: IProductRepository) {}

  /**
   * Execute the use case
   *
   * Retrieves a product by its ID.
   * Repository handles the actual data retrieval.
   *
   * @param id - Product ID to retrieve
   * @returns Product entity if found, null otherwise
   * @throws Error if repository error occurs (not including "not found")
   *
   * @example
   * ```ts
   * const useCase = new GetProductUseCase(productRepository);
   * const product = await useCase.execute('prod-123');
   * if (product) {
   *   console.log(product.name);
   * } else {
   *   console.log('Product not found');
   * }
   * ```
   */
  async execute(id: string): Promise<Product | null> {
    // Retrieve product via repository
    // Repository returns null if product doesn't exist (non-throwing)
    const product = await this.productRepository.findById(id);

    // Return the product entity or null
    return product;
  }
}
