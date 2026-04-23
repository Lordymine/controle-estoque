/**
 * Sale Repository Interface
 *
 * Defines the contract for Sale data access operations.
 * Following Clean Architecture principles, this interface is independent
 * of any specific implementation (Prisma, MongoDB, SQL, etc.).
 *
 * The repository layer is responsible for:
 * - Data access and persistence
 * - Converting between storage models and domain entities
 * - Abstracting database-specific details from use cases
 *
 * @see Sale
 */

import { Sale } from '@/entities/Sale';

export interface CreateSaleDraftItem {
  id: string;
  productId: string;
  quantity: number;
}

export interface CreateSaleDraft {
  id: string;
  userId: string;
  createdAt: Date;
  items: CreateSaleDraftItem[];
}

/**
 * Sale Repository Interface
 *
 * Provides CRUD operations for Sale entities.
 * All methods return domain entities, not database models.
 * Note: Sales are immutable once created (no update method).
 */
export interface ISaleRepository {
  /**
   * Create a sale while validating stock and debiting products atomically.
   *
   * @param draft - Sale draft with generated identifiers and raw quantities
   * @returns Persisted sale entity with calculated prices and total
   */
  createWithStockValidation(draft: CreateSaleDraft): Promise<Sale>;

  /**
   * Create a new sale
   *
   * @param sale - Sale entity to create
   * @returns Promise that resolves when sale is created
   * @throws Error if creation fails (e.g., foreign key constraint violated)
   *
   * @example
   * ```ts
   * const sale = Sale.fromObject({
   *   id: 'sale-123',
   *   userId: 'user-123',
   *   total: 159.97,
   *   createdAt: new Date(),
   *   items: [
   *     { id: 'item-1', saleId: 'sale-123', productId: 'prod-1', quantity: 2, price: 50.0 },
   *     { id: 'item-2', saleId: 'sale-123', productId: 'prod-2', quantity: 1, price: 59.97 }
   *   ]
   * });
   * await repository.create(sale);
   * ```
   */
  create(sale: Sale): Promise<void>;

  /**
   * Find a sale by ID
   *
   * @param id - Sale ID to search for
   * @returns Sale entity with items if found, null otherwise
   *
   * @example
   * ```ts
   * const sale = await repository.findById('sale-123');
   * if (sale) {
   *   console.log(`Total: $${sale.total}`);
   *   console.log(`Items: ${sale.getTotalItems()}`);
   * } else {
   *   console.log('Sale not found');
   * }
   * ```
   */
  findById(id: string): Promise<Sale | null>;

  /**
   * Find all sales
   *
   * @returns Array of all sales in the database with their items
   *
   * @example
   * ```ts
   * const sales = await repository.findAll();
   * sales.forEach(sale => {
   *   console.log(`Sale ${sale.id}: $${sale.total}`);
   * });
   * ```
   */
  findAll(): Promise<Sale[]>;

  /**
   * Delete a sale by ID
   *
   * @param id - Sale ID to delete
   * @returns Promise that resolves when sale is deleted
   * @throws Error if sale doesn't exist or deletion fails
   *
   * @example
   * ```ts
   * await repository.delete('sale-123');
   * ```
   */
  delete(id: string): Promise<void>;

  /**
   * Check if a sale exists by ID
   *
   * @param id - Sale ID to check
   * @returns true if sale exists, false otherwise
   *
   * @example
   * ```ts
   * const exists = await repository.exists('sale-123');
   * if (!exists) {
   *   console.log('Sale not found');
   * }
   * ```
   */
  exists(id: string): Promise<boolean>;

  /**
   * Find all sales for a specific user
   *
   * @param userId - User ID to filter by
   * @returns Array of sales belonging to the specified user
   *
   * @example
   * ```ts
   * const userSales = await repository.findByUserId('user-123');
   * const totalSpent = userSales.reduce((sum, sale) => sum + sale.total, 0);
   * console.log(`User spent: $${totalSpent}`);
   * ```
   */
  findByUserId(userId: string): Promise<Sale[]>;
}
