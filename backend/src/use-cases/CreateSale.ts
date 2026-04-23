/**
 * CreateSale Use Case
 *
 * Use case responsible for creating sales with stock validation and deduction.
 * Coordinates between Sale, Product, and User entities and their repositories.
 * Delegates validation to entities and persistence to repositories.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for sale creation and depends on:
 * - Sale entity (domain model)
 * - Product entity (for stock management)
 * - User entity (for validation)
 * - Repository interfaces (data access abstractions)
 *
 * Key Features:
 * - Validates user existence
 * - Validates all products exist
 * - Validates sufficient stock for all products
 * - Calculates total using product sale prices
 * - Deducts stock from products
 * - Creates sale with items
 *
 * @see Sale
 * @see Product
 * @see ISaleRepository
 * @see IProductRepository
 * @see IUserRepository
 */

import { Sale } from '@/entities/Sale';
import { ISaleRepository } from '@/repositories/ISaleRepository';
import { randomCuid } from '@/shared/randomCuid';

/**
 * Input DTO for creating a sale
 *
 * Contains userId and list of items with productId and quantity.
 * Price is not included - it's fetched from the product's sale price.
 */
export interface CreateSaleInput {
  userId: string;
  items: CreateSaleItemInput[];
}

/**
 * Input DTO for a sale item
 *
 * Contains productId and quantity.
 * Price is determined from the product's sale price.
 */
export interface CreateSaleItemInput {
  productId: string;
  quantity: number;
}

/**
 * CreateSale Use Case
 *
 * Handles the creation of new sales with stock validation and deduction.
 * Ensures business rules are enforced before persisting.
 */
export class CreateSaleUseCase {
  /**
   * Constructor
   *
   * @param saleRepository - Sale repository (dependency injection for testing)
   * @param productRepository - Product repository for stock management
   * @param userRepository - User repository for validation
   */
  constructor(
    private readonly saleRepository: ISaleRepository
  ) {}

  /**
   * Execute the use case
   *
   * Creates a new sale with the provided data.
   * Validates user and products exist, checks stock availability,
   * deducts stock, and creates the sale.
   *
   * Business Rules:
   * - Sale must have at least one item
   * - User must exist
   * - All products must exist
   * - All products must have sufficient stock
   * - Quantities must be positive
   * - Total is calculated using product sale prices (not purchase prices)
   *
   * @param input - Sale creation data
   * @returns Created Sale entity with generated ID and items
   * @throws Error if validation fails or repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new CreateSaleUseCase(
   *   saleRepository,
   *   productRepository,
   *   userRepository
   * );
   * const sale = await useCase.execute({
   *   userId: 'user-123',
   *   items: [
   *     { productId: 'prod-1', quantity: 2 },
   *     { productId: 'prod-2', quantity: 1 }
   *   ]
   * });
   * console.log(sale.id); // Generated unique ID
   * console.log(sale.total); // Calculated total from sale prices
   * ```
   */
  async execute(input: CreateSaleInput): Promise<Sale> {
    // Validate: Sale must have at least one item
    if (!input.items || input.items.length === 0) {
      throw new Error('Sale must have at least one item');
    }

    // Validate: All quantities must be positive
    for (const item of input.items) {
      if (item.quantity <= 0) {
        throw new Error('Quantity must be positive');
      }
    }

    return this.saleRepository.createWithStockValidation({
      id: randomCuid(),
      userId: input.userId,
      createdAt: new Date(),
      items: input.items.map((item) => ({
        id: randomCuid(),
        productId: item.productId,
        quantity: item.quantity,
      })),
    });
  }
}
