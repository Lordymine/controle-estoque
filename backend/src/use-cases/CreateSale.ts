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
import { Product } from '@/entities/Product';
import { User } from '@/entities/User';
import { ISaleRepository } from '@/repositories/ISaleRepository';
import { IProductRepository } from '@/repositories/IProductRepository';
import { IUserRepository } from '@/repositories/IUserRepository';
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
    private readonly saleRepository: ISaleRepository,
    private readonly productRepository: IProductRepository,
    private readonly userRepository: IUserRepository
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

    // Step 1: Validate user exists
    const user = await this.userRepository.findById(input.userId);
    if (!user) {
      throw new Error(`User with ID ${input.userId} not found`);
    }

    // Step 2: Fetch all products and validate they exist
    const products: Product[] = [];
    for (const item of input.items) {
      const product = await this.productRepository.findById(item.productId);
      if (!product) {
        throw new Error(`Product with ID ${item.productId} not found`);
      }
      products.push(product);
    }

    // Step 3: Validate sufficient stock for all products
    for (let i = 0; i < input.items.length; i++) {
      const item = input.items[i];
      const product = products[i];

      if (!product.hasSufficientStock(item.quantity)) {
        throw new Error(
          `Insufficient stock for product ${product.name}. Available: ${product.stockQuantity}, Requested: ${item.quantity}`
        );
      }
    }

    // Step 4: Deduct stock from all products
    for (let i = 0; i < input.items.length; i++) {
      const item = input.items[i];
      const product = products[i];

      // Deduct stock (Product entity validates and updates)
      product.removeStock(item.quantity);

      // Persist updated product to repository
      await this.productRepository.update(product);
    }

    // Step 5: Generate sale ID
    const saleId = randomCuid();

    // Step 6: Create sale items with prices from products and sale ID
    const saleItems = input.items.map((item, index) => ({
      id: randomCuid(),
      quantity: item.quantity,
      price: products[index].salePrice, // Use sale price, not purchase price
      saleId: saleId,
      productId: item.productId,
    }));

    // Step 7: Calculate total
    const total = saleItems.reduce(
      (sum, item) => sum + (item.quantity * item.price),
      0
    );

    // Step 8: Create Sale entity with generated ID and current timestamp
    const sale = Sale.fromObject({
      id: saleId,
      userId: input.userId,
      total,
      createdAt: new Date(),
      items: saleItems,
    });

    // Step 9: Persist sale via repository
    await this.saleRepository.create(sale);

    // Return the created sale entity
    return sale;
  }
}
