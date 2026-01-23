/**
 * Prisma Product Repository Implementation
 *
 * Concrete implementation of IProductRepository using Prisma ORM.
 * Handles the conversion between Prisma database models and domain entities,
 * including Decimal to number conversion for price fields.
 *
 * This implementation is part of the Infrastructure layer in Clean Architecture.
 * It implements the interface defined in the Repository layer and depends on
 * Prisma for data persistence.
 *
 * @see IProductRepository
 * @see Product
 */

import { PrismaClient, Prisma } from '@prisma/client';
import { IProductRepository } from './IProductRepository';
import { Product } from '@/entities/Product';

/**
 * Prisma-based Product Repository
 *
 * Implements Product data access using Prisma Client.
 * Converts between Prisma Decimal fields and domain entity number fields.
 */
export class PrismaProductRepository implements IProductRepository {
  /**
   * Constructor
   *
   * @param prisma - Prisma Client instance (allows dependency injection for testing)
   */
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Create a new product
   *
   * Converts domain entity to Prisma model, handling Decimal conversion.
   * Throws error if foreign key constraint is violated (e.g., category doesn't exist).
   *
   * @param product - Product entity to create
   * @throws Error if creation fails
   */
  async create(product: Product): Promise<void> {
    try {
      await this.prisma.product.create({
        data: {
          id: product.id,
          name: product.name,
          description: product.description,
          // Convert number to Prisma Decimal for purchasePrice
          purchasePrice: this.toPrismaDecimal(product.purchasePrice),
          // Convert number to Prisma Decimal for salePrice
          salePrice: this.toPrismaDecimal(product.salePrice),
          stockQuantity: product.stockQuantity,
          categoryId: product.categoryId,
          createdAt: product.createdAt,
          updatedAt: product.updatedAt,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Foreign key constraint violation
        if (error.code === 'P2003') {
          throw new Error(
            `Category with ID '${product.categoryId}' does not exist`
          );
        }
        // Unique constraint violation
        if (error.code === 'P2002') {
          throw new Error('A product with this name already exists');
        }
      }
      throw error;
    }
  }

  /**
   * Find a product by ID
   *
   * Converts Prisma model to domain entity, handling Decimal conversion.
   *
   * @param id - Product ID to search for
   * @returns Product entity if found, null otherwise
   */
  async findById(id: string): Promise<Product | null> {
    const productModel = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!productModel) {
      return null;
    }

    return this.toEntity(productModel);
  }

  /**
   * Find all products
   *
   * @returns Array of all product entities
   */
  async findAll(): Promise<Product[]> {
    const products = await this.prisma.product.findMany();

    return products.map((product) => this.toEntity(product));
  }

  /**
   * Update an existing product
   *
   * Converts domain entity to Prisma model, handling Decimal conversion.
   *
   * @param product - Product entity with updated data
   * @throws Error if product doesn't exist or update fails
   */
  async update(product: Product): Promise<void> {
    try {
      await this.prisma.product.update({
        where: { id: product.id },
        data: {
          name: product.name,
          description: product.description,
          purchasePrice: this.toPrismaDecimal(product.purchasePrice),
          salePrice: this.toPrismaDecimal(product.salePrice),
          stockQuantity: product.stockQuantity,
          categoryId: product.categoryId,
          updatedAt: product.updatedAt,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Record not found
        if (error.code === 'P2025') {
          throw new Error(`Product with ID '${product.id}' not found`);
        }
        // Foreign key constraint violation
        if (error.code === 'P2003') {
          throw new Error(
            `Category with ID '${product.categoryId}' does not exist`
          );
        }
      }
      throw error;
    }
  }

  /**
   * Delete a product by ID
   *
   * @param id - Product ID to delete
   * @throws Error if product doesn't exist or deletion fails
   */
  async delete(id: string): Promise<void> {
    try {
      await this.prisma.product.delete({
        where: { id },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Record not found
        if (error.code === 'P2025') {
          throw new Error(`Product with ID '${id}' not found`);
        }
      }
      throw error;
    }
  }

  /**
   * Find all products in a specific category
   *
   * @param categoryId - Category ID to filter by
   * @returns Array of products belonging to the specified category
   */
  async findByCategoryId(categoryId: string): Promise<Product[]> {
    const products = await this.prisma.product.findMany({
      where: { categoryId },
    });

    return products.map((product) => this.toEntity(product));
  }

  /**
   * Check if a product exists by ID
   *
   * Uses count() for efficient existence check (returns 0 or 1).
   *
   * @param id - Product ID to check
   * @returns true if product exists, false otherwise
   */
  async exists(id: string): Promise<boolean> {
    const count = await this.prisma.product.count({
      where: { id },
    });

    return count > 0;
  }

  /**
   * Convert Prisma Product model to domain Product entity
   *
   * Handles Decimal to number conversion for price fields.
   * This is a private helper method to centralize conversion logic.
   *
   * @param productModel - Prisma Product model
   * @returns Product domain entity
   * @private
   */
  private toEntity(productModel: {
    id: string;
    name: string;
    description: string | null;
    purchasePrice: Prisma.Decimal;
    salePrice: Prisma.Decimal;
    stockQuantity: number;
    categoryId: string;
    createdAt: Date;
    updatedAt: Date;
  }): Product {
    return Product.fromObject({
      id: productModel.id,
      name: productModel.name,
      description: productModel.description,
      // Convert Prisma Decimal to number for purchasePrice
      purchasePrice: this.fromPrismaDecimal(productModel.purchasePrice),
      // Convert Prisma Decimal to number for salePrice
      salePrice: this.fromPrismaDecimal(productModel.salePrice),
      stockQuantity: productModel.stockQuantity,
      categoryId: productModel.categoryId,
      createdAt: productModel.createdAt,
      updatedAt: productModel.updatedAt,
    });
  }

  /**
   * Convert number to Prisma Decimal
   *
   * Used when writing data to the database.
   *
   * @param value - Number value to convert
   * @returns Prisma Decimal
   * @private
   */
  private toPrismaDecimal(value: number): Prisma.Decimal {
    // Prisma.Decimal constructor accepts number
    return new Prisma.Decimal(value);
  }

  /**
   * Convert Prisma Decimal to number
   *
   * Used when reading data from the database.
   * Uses toNumber() method for precise conversion.
   *
   * @param decimal - Prisma Decimal value
   * @returns Number value
   * @private
   */
  private fromPrismaDecimal(decimal: Prisma.Decimal): number {
    // toNumber() converts Decimal to number
    return decimal.toNumber();
  }
}
