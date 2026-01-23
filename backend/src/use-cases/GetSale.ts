/**
 * GetSale Use Case
 *
 * Use case responsible for retrieving sales from the system.
 * Coordinates between the Sale entity and Sale repository.
 * Returns sale by ID or null if not found.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for sale retrieval and depends on:
 * - Sale entity (domain model)
 * - ISaleRepository (data access interface)
 *
 * @see Sale
 * @see ISaleRepository
 */

import { Sale } from '@/entities/Sale';
import { ISaleRepository } from '@/repositories/ISaleRepository';

/**
 * GetSale Use Case
 *
 * Handles the retrieval of sales by ID.
 * Returns sale entity with items or null if not found.
 */
export class GetSaleUseCase {
  /**
   * Constructor
   *
   * @param saleRepository - Sale repository (dependency injection for testing)
   */
  constructor(private readonly saleRepository: ISaleRepository) {}

  /**
   * Execute the use case
   *
   * Retrieves a sale by its ID.
   * Repository handles the actual data retrieval.
   *
   * @param id - Sale ID to retrieve
   * @returns Sale entity with items if found, null otherwise
   * @throws Error if repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new GetSaleUseCase(saleRepository);
   * const sale = await useCase.execute('sale-123');
   * if (sale) {
   *   console.log(`Total: $${sale.total}`);
   *   console.log(`Items: ${sale.getTotalItems()}`);
   * } else {
   *   console.log('Sale not found');
   * }
   * ```
   */
  async execute(id: string): Promise<Sale | null> {
    // Retrieve sale via repository
    // Returns null if sale doesn't exist
    return await this.saleRepository.findById(id);
  }
}
