/**
 * UpdateProduct Use Case
 *
 * Use case responsible for updating existing products in the system.
 * Coordinates between the Product entity and Product repository.
 * Delegates validation to the entity and persistence to the repository.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for product updates and depends on:
 * - Product entity (domain model)
 * - IProductRepository (data access interface)
 *
 * @see Product
 * @see IProductRepository
 */

import { Product } from '@/entities/Product';
import { IProductRepository } from '@/repositories/IProductRepository';

/**
 * Input DTO for updating a product
 *
 * All fields are optional to allow partial updates.
 * At least one field must be provided.
 */
export interface UpdateProductInput {
  id: string;
  name?: string;
  description?: string | null;
  purchasePrice?: number;
  salePrice?: number;
  stockQuantity?: number;
  categoryId?: string;
}

/**
 * UpdateProduct Use Case
 *
 * Handles the update of existing products with validation.
 * Ensures business rules are enforced before persisting.
 * Throws error if product doesn't exist.
 */
export class UpdateProductUseCase {
  /**
   * Constructor
   *
   * @param productRepository - Product repository (dependency injection for testing)
   */
  constructor(private readonly productRepository: IProductRepository) {}

  /**
   * Execute the use case
   *
   * Updates an existing product with the provided data.
   * Product entity handles validation (name length, positive prices, etc.).
   * Repository handles persistence and verifies product existence.
   *
   * @param input - Product update data (partial, all fields optional)
   * @returns Updated Product entity
   * @throws Error if product not found, validation fails, or repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new UpdateProductUseCase(productRepository);
   * const product = await useCase.execute({
   *   id: 'prod-123',
   *   name: 'Updated Laptop',
   *   salePrice: 1300
   * });
   * console.log(product.name); // 'Updated Laptop'
   * console.log(product.updatedAt); // New timestamp
   * ```
   */
  async execute(input: UpdateProductInput): Promise<Product> {
    // Retrieve existing product
    const existingProduct = await this.productRepository.findById(input.id);

    // Throw error if product doesn't exist
    if (!existingProduct) {
      throw new Error(`Product with ID '${input.id}' not found`);
    }

    // Build updated product object with new values
    // Use existing values as defaults for fields not provided in input
    const updatedProduct = Product.fromObject({
      id: existingProduct.id,
      name: input.name ?? existingProduct.name,
      description: input.description ?? existingProduct.description,
      purchasePrice: input.purchasePrice ?? existingProduct.purchasePrice,
      salePrice: input.salePrice ?? existingProduct.salePrice,
      stockQuantity: input.stockQuantity ?? existingProduct.stockQuantity,
      categoryId: existingProduct.categoryId, // Category ID cannot be changed
      createdAt: existingProduct.createdAt,
      updatedAt: new Date(), // Update timestamp
    });

    // Persist updated product via repository
    await this.productRepository.update(updatedProduct);

    // Return the updated product entity
    return updatedProduct;
  }
}
