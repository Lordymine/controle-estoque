/**
 * ListProducts Use Case
 *
 * Use case responsible for listing products from the system.
 * Coordinates between the Product entity and Product repository.
 * Supports filtering by category and retrieving all products.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for product listing and depends on:
 * - Product entity (domain model)
 * - IProductRepository (data access interface)
 *
 * @see Product
 * @see IProductRepository
 */

import { Product } from '@/entities/Product';
import { IProductRepository } from '@/repositories/IProductRepository';

/**
 * Input DTO for listing products
 *
 * All fields are optional for flexible filtering.
 */
export interface ListProductsInput {
  /**
   * Optional category ID to filter products
   * If provided, only products in this category will be returned
   */
  categoryId?: string;
}

/**
 * ListProducts Use Case
 *
 * Handles the listing of products with optional filtering.
 * Returns array of products (empty if none found).
 */
export class ListProductsUseCase {
  /**
   * Constructor
   *
   * @param productRepository - Product repository (dependency injection for testing)
   */
  constructor(private readonly productRepository: IProductRepository) {}

  /**
   * Execute the use case
   *
   * Lists products with optional category filtering.
   * Repository handles the actual data retrieval.
   *
   * @param input - Optional filters for product listing
   * @returns Array of Product entities (empty if none found)
   * @throws Error if repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new ListProductsUseCase(productRepository);
   *
   * // List all products
   * const allProducts = await useCase.execute({});
   *
   * // List products in a specific category
   * const electronics = await useCase.execute({ categoryId: 'cat-123' });
   *
   * // List products without filters (same as all)
   * const products = await useCase.execute();
   * ```
   */
  async execute(input?: ListProductsInput): Promise<Product[]> {
    // If categoryId is provided, filter by category
    if (input?.categoryId) {
      return await this.productRepository.findByCategoryId(input.categoryId);
    }

    // Otherwise, return all products
    return await this.productRepository.findAll();
  }
}
