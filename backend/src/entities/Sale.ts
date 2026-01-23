/**
 * Sale Entity
 *
 * Domain entity representing a sale transaction.
 * Contains business rules and validation logic.
 * Framework-agnostic (no Prisma types).
 */
export class Sale {
  readonly id: string;
  readonly userId: string;
  readonly total: number;
  readonly createdAt: Date;
  readonly items: SaleItem[];

  constructor(props: SaleProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.total = props.total;
    this.createdAt = props.createdAt;
    this.items =
      props.items?.map((item) => new SaleItem(item)) || [];

    this.validate();
  }

  /**
   * Validate sale business rules
   * @throws Error if validation fails
   */
  private validate(): void {
    if (!this.userId || this.userId.trim().length === 0) {
      throw new Error('User ID is required');
    }

    if (this.items.length === 0) {
      throw new Error('Sale must have at least one item');
    }

    if (this.total < 0) {
      throw new Error('Total cannot be negative');
    }

    // Validate each item
    this.items.forEach((item, index) => {
      try {
        item.validate();
      } catch (error) {
        throw new Error(
          `Invalid item at index ${index}: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    });

    // Validate total matches sum of items
    const calculatedTotal = this.calculateTotal();
    if (Math.abs(this.total - calculatedTotal) > 0.01) {
      throw new Error(
        `Sale total (${this.total}) does not match calculated total (${calculatedTotal})`
      );
    }
  }

  /**
   * Calculate total from items
   * @returns Total value
   */
  private calculateTotal(): number {
    return this.items.reduce(
      (sum, item) => sum + item.getSubtotal(),
      0
    );
  }

  /**
   * Get total number of items in sale
   */
  getTotalItems(): number {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  /**
   * Get item by product ID
   * @param productId - Product ID to search for
   * @returns SaleItem or undefined if not found
   */
  getItemByProductId(productId: string): SaleItem | undefined {
    return this.items.find((item) => item.productId === productId);
  }

  /**
   * Check if sale contains a specific product
   * @param productId - Product ID to check
   */
  containsProduct(productId: string): boolean {
    return this.items.some((item) => item.productId === productId);
  }

  /**
   * Get all product IDs in sale
   */
  getProductIds(): string[] {
    return this.items.map((item) => item.productId);
  }

  /**
   * Create Sale from plain object (useful for repository mapping)
   */
  static fromObject(obj: SaleProps): Sale {
    return new Sale(obj);
  }

  /**
   * Convert Sale to plain object (useful for repository mapping)
   */
  toObject(): SaleProps {
    return {
      id: this.id,
      userId: this.userId,
      total: this.total,
      createdAt: this.createdAt,
      items: this.items.map((item) => item.toObject()),
    };
  }
}

/**
 * SaleItem Entity
 *
 * Domain entity representing an item in a sale.
 */
export class SaleItem {
  readonly id: string;
  quantity: number;
  readonly price: number;
  readonly saleId: string;
  readonly productId: string;

  constructor(props: SaleItemProps) {
    this.id = props.id;
    this.quantity = props.quantity;
    this.price = props.price;
    this.saleId = props.saleId;
    this.productId = props.productId;
  }

  /**
   * Validate sale item business rules
   * @throws Error if validation fails
   */
  validate(): void {
    if (!this.saleId || this.saleId.trim().length === 0) {
      throw new Error('Sale ID is required');
    }

    if (!this.productId || this.productId.trim().length === 0) {
      throw new Error('Product ID is required');
    }

    if (this.quantity <= 0) {
      throw new Error('Quantity must be positive');
    }

    if (this.price <= 0) {
      throw new Error('Price must be positive');
    }
  }

  /**
   * Calculate subtotal for this item
   * @returns Subtotal (quantity * price)
   */
  getSubtotal(): number {
    return this.quantity * this.price;
  }

  /**
   * Convert SaleItem to plain object (useful for repository mapping)
   */
  toObject(): SaleItemProps {
    return {
      id: this.id,
      quantity: this.quantity,
      price: this.price,
      saleId: this.saleId,
      productId: this.productId,
    };
  }
}

/**
 * Sale entity properties interface
 */
export interface SaleProps {
  id: string;
  userId: string;
  total: number;
  createdAt: Date;
  items?: SaleItemProps[];
}

/**
 * SaleItem entity properties interface
 */
export interface SaleItemProps {
  id: string;
  quantity: number;
  price: number;
  saleId: string;
  productId: string;
}
