/**
 * Product Entity
 *
 * Domain entity representing a product in the inventory system.
 * Contains business rules and validation logic.
 * Framework-agnostic (no Prisma types).
 */
export class Product {
  readonly id: string;
  name: string;
  description: string | null;
  purchasePrice: number;  // Valor de compra
  salePrice: number;      // Valor de venda
  stockQuantity: number;
  readonly categoryId: string;
  readonly createdAt: Date;
  updatedAt: Date;

  constructor(props: ProductProps) {
    this.id = props.id;
    this.name = props.name;
    this.description = props.description || null;
    this.purchasePrice = props.purchasePrice;
    this.salePrice = props.salePrice;
    this.stockQuantity = props.stockQuantity;
    this.categoryId = props.categoryId;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;

    this.validate();
  }

  /**
   * Validate product business rules
   * @throws Error if validation fails
   */
  private validate(): void {
    if (!this.name || this.name.trim().length === 0) {
      throw new Error('Product name is required');
    }

    if (this.name.length > 200) {
      throw new Error('Product name cannot exceed 200 characters');
    }

    if (this.description !== null && this.description.length > 1000) {
      throw new Error('Product description cannot exceed 1000 characters');
    }

    if (this.purchasePrice <= 0) {
      throw new Error('Purchase price must be positive');
    }

    if (this.salePrice <= 0) {
      throw new Error('Sale price must be positive');
    }

    if (this.stockQuantity < 0) {
      throw new Error('Stock quantity cannot be negative');
    }

    if (!this.categoryId || this.categoryId.trim().length === 0) {
      throw new Error('Category ID is required');
    }
  }

  /**
   * Calculate profit margin as percentage
   * @returns Profit margin percentage (0-100)
   */
  calculateProfitMargin(): number {
    const profit = this.salePrice - this.purchasePrice;
    return (profit / this.salePrice) * 100;
  }

  /**
   * Calculate absolute profit value
   * @returns Profit in currency units
   */
  calculateProfit(): number {
    return this.salePrice - this.purchasePrice;
  }

  /**
   * Check if product has sufficient stock
   * @param quantity - Quantity to check
   * @returns true if stock is sufficient
   */
  hasSufficientStock(quantity: number): boolean {
    return this.stockQuantity >= quantity;
  }

  /**
   * Add stock to product
   * @param quantity - Quantity to add (must be positive)
   */
  addStock(quantity: number): void {
    if (quantity <= 0) {
      throw new Error('Quantity to add must be positive');
    }
    this.stockQuantity += quantity;
    this.markAsUpdated();
  }

  /**
   * Remove stock from product
   * @param quantity - Quantity to remove (must be positive and not exceed current stock)
   * @throws Error if insufficient stock
   */
  removeStock(quantity: number): void {
    if (quantity <= 0) {
      throw new Error('Quantity to remove must be positive');
    }
    if (!this.hasSufficientStock(quantity)) {
      throw new Error(
        `Insufficient stock. Available: ${this.stockQuantity}, Requested: ${quantity}`
      );
    }
    this.stockQuantity -= quantity;
    this.markAsUpdated();
  }

  /**
   * Update product basic information
   */
  updateInfo(props: Partial<Pick<ProductProps, 'name' | 'description'>>): void {
    if (props.name !== undefined) {
      this.name = props.name;
    }
    if (props.description !== undefined) {
      this.description = props.description;
    }
    this.validate();
    this.markAsUpdated();
  }

  /**
   * Update product prices
   * @param purchasePrice - New purchase price
   * @param salePrice - New sale price
   */
  updatePrices(purchasePrice: number, salePrice: number): void {
    this.purchasePrice = purchasePrice;
    this.salePrice = salePrice;
    this.validate();
    this.markAsUpdated();
  }

  /**
   * Check if product is profitable
   * @returns true if sale price > purchase price
   */
  isProfitable(): boolean {
    return this.salePrice > this.purchasePrice;
  }

  /**
   * Mark product as updated (refreshes updatedAt timestamp)
   */
  private markAsUpdated(): void {
    this.updatedAt = new Date();
  }

  /**
   * Create Product from plain object (useful for repository mapping)
   */
  static fromObject(obj: ProductProps): Product {
    return new Product(obj);
  }

  /**
   * Convert Product to plain object (useful for repository mapping)
   */
  toObject(): ProductProps {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      purchasePrice: this.purchasePrice,
      salePrice: this.salePrice,
      stockQuantity: this.stockQuantity,
      categoryId: this.categoryId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

/**
 * Product entity properties interface
 */
export interface ProductProps {
  id: string;
  name: string;
  description?: string | null;
  purchasePrice: number;
  salePrice: number;
  stockQuantity: number;
  categoryId: string;
  createdAt: Date;
  updatedAt: Date;
}
