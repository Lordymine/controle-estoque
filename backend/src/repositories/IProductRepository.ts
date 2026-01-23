/**
 * Product Repository Interface
 *
 * Defines the contract for Product data access operations.
 * Following Clean Architecture principles, this interface is independent
 * of any specific implementation (Prisma, MongoDB, SQL, etc.).
 *
 * The repository layer is responsible for:
 * - Data access and persistence
 * - Converting between storage models and domain entities
 * - Abstracting database-specific details from use cases
 *
 * @see Product
 */

import { Product } from '@/entities/Product';

/**
 * Product Repository Interface
 *
 * Provides CRUD operations for Product entities.
 * All methods return domain entities, not database models.
 */
export interface IProductRepository {
  /**
   * Create a new product
   *
   * @param product - Product entity to create
   * @returns Promise that resolves when product is created
   * @throws Error if creation fails (e.g., foreign key constraint violated)
   *
   * @example
   * ```ts
   * const product = Product.fromObject({
   *   id: 'prod-123',
   *   name: 'Laptop',
   *   description: 'High-performance laptop',
   *   purchasePrice: 800,
   *   salePrice: 1200,
   *   stockQuantity: 10,
   *   categoryId: 'cat-456',
   *   createdAt: new Date(),
   *   updatedAt: new Date()
   * });
   * await repository.create(product);
   * ```
   */
  create(product: Product): Promise<void>;

  /**
   * Find a product by ID
   *
   * @param id - Product ID to search for
   * @returns Product entity if found, null otherwise
   *
   * @example
   * ```ts
   * const product = await repository.findById('prod-123');
   * if (product) {
   *   console.log(product.name);
   * } else {
   *   console.log('Product not found');
   * }
   * ```
   */
  findById(id: string): Promise<Product | null>;

  /**
   * Find all products
   *
   * @returns Array of all products in the database
   *
   * @example
   * ```ts
   * const products = await repository.findAll();
   * products.forEach(product => {
   *   console.log(`${product.name}: $${product.salePrice}`);
   * });
   * ```
   */
  findAll(): Promise<Product[]>;

  /**
   * Update an existing product
   *
   * @param product - Product entity with updated data
   * @returns Promise that resolves when product is updated
   * @throws Error if product doesn't exist or update fails
   *
   * @example
   * ```ts
   * product.updatePrices(850, 1250);
   * await repository.update(product);
   * ```
   */
  update(product: Product): Promise<void>;

  /**
   * Delete a product by ID
   *
   * @param id - Product ID to delete
   * @returns Promise that resolves when product is deleted
   * @throws Error if product doesn't exist or deletion fails
   *
   * @example
   * ```ts
   * await repository.delete('prod-123');
   * ```
   */
  delete(id: string): Promise<void>;

  /**
   * Find all products in a specific category
   *
   * @param categoryId - Category ID to filter by
   * @returns Array of products belonging to the specified category
   *
   * @example
   * ```ts
   * const electronicsProducts = await repository.findByCategoryId('cat-123');
   * ```
   */
  findByCategoryId(categoryId: string): Promise<Product[]>;

  /**
   * Check if a product exists by ID
   *
   * @param id - Product ID to check
   * @returns true if product exists, false otherwise
   *
   * @example
   * ```ts
   * const exists = await repository.exists('prod-123');
   * if (!exists) {
   *   console.log('Product not found');
   * }
   * ```
   */
  exists(id: string): Promise<boolean>;
}
