/**
 * DeleteProduct Use Case
 *
 * Use case responsible for deleting products from the system.
 * Coordinates between the Product entity and Product repository.
 * Validates product existence before deletion.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for product deletion and depends on:
 * - Product entity (domain model)
 * - IProductRepository (data access interface)
 *
 * @see Product
 * @see IProductRepository
 */

import { IProductRepository } from '@/repositories/IProductRepository';

/**
 * DeleteProduct Use Case
 *
 * Handles the deletion of products by ID.
 * Ensures product exists before deletion.
 * Throws error if product doesn't exist.
 */
export class DeleteProductUseCase {
  /**
   * Constructor
   *
   * @param productRepository - Product repository (dependency injection for testing)
   */
  constructor(private readonly productRepository: IProductRepository) {}

  /**
   * Execute the use case
   *
   * Deletes a product by its ID.
   * Verifies product exists before deletion.
   * Repository handles the actual deletion.
   *
   * @param id - Product ID to delete
   * @returns Promise that resolves when product is deleted
   * @throws Error if product not found or repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new DeleteProductUseCase(productRepository);
   * await useCase.execute('prod-123');
   * console.log('Product deleted successfully');
   * ```
   */
  async execute(id: string): Promise<void> {
    // Check if product exists
    const exists = await this.productRepository.exists(id);

    // Throw error if product doesn't exist
    if (!exists) {
      throw new Error(`Product with ID '${id}' not found`);
    }

    // Delete product via repository
    await this.productRepository.delete(id);
  }
}
