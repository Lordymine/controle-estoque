/**
 * ListSales Use Case
 *
 * Use case responsible for listing sales from the system.
 * Coordinates between the Sale entity and Sale repository.
 * Returns all sales in the system.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for sale listing and depends on:
 * - Sale entity (domain model)
 * - ISaleRepository (data access interface)
 *
 * @see Sale
 * @see ISaleRepository
 */

import { Sale } from '@/entities/Sale';
import { ISaleRepository } from '@/repositories/ISaleRepository';

/**
 * ListSales Use Case
 *
 * Handles the listing of all sales.
 * Returns array of sales with their items (empty if none found).
 */
export class ListSalesUseCase {
  /**
   * Constructor
   *
   * @param saleRepository - Sale repository (dependency injection for testing)
   */
  constructor(private readonly saleRepository: ISaleRepository) {}

  /**
   * Execute the use case
   *
   * Lists all sales in the system.
   * Repository handles the actual data retrieval.
   *
   * @returns Array of Sale entities with items (empty if none found)
   * @throws Error if repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new ListSalesUseCase(saleRepository);
   * const sales = await useCase.execute();
   * sales.forEach(sale => {
   *   console.log(`Sale ${sale.id}: $${sale.total}`);
   *   console.log(`Items: ${sale.getTotalItems()}`);
   * });
   * ```
   */
  async execute(): Promise<Sale[]> {
    // Return all sales via repository
    return await this.saleRepository.findAll();
  }
}
