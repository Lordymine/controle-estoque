/**
 * Prisma Sale Repository Implementation
 *
 * Concrete implementation of ISaleRepository using Prisma ORM.
 * Handles the conversion between Prisma database models and domain entities,
 * including Decimal to number conversion for total field and nested SaleItems.
 *
 * This implementation is part of the Infrastructure layer in Clean Architecture.
 * It implements the interface defined in the Repository layer and depends on
 * Prisma for data persistence.
 *
 * @see ISaleRepository
 * @see Sale
 */

import { PrismaClient, Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import {
  CreateSaleDraft,
  CreateSaleDraftItem,
  ISaleRepository,
} from './ISaleRepository';
import { Sale } from '@/entities/Sale';

/**
 * Prisma-based Sale Repository
 *
 * Implements Sale data access using Prisma Client.
 * Converts between Prisma Decimal fields and domain entity number fields.
 * Handles nested SaleItem entities.
 */
export class PrismaSaleRepository implements ISaleRepository {
  /**
   * Constructor
   *
   * @param prisma - Prisma Client instance (allows dependency injection for testing)
   */
  constructor(private readonly prisma: PrismaClient) {}

  async createWithStockValidation(draft: CreateSaleDraft): Promise<Sale> {
    try {
      return await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
        const user = await tx.user.findUnique({
          where: { id: draft.userId },
          select: { id: true },
        });

        if (!user) {
          throw new Error(`User with ID ${draft.userId} not found`);
        }

        const aggregatedItems = this.aggregateItemsByProductId(draft.items);
        const productIds = aggregatedItems.map((item) => item.productId);
        const products = await tx.product.findMany({
          where: {
            id: {
              in: productIds,
            },
          },
          select: {
            id: true,
            name: true,
            salePrice: true,
            stockQuantity: true,
          },
        });
        const productMap = new Map(
          products.map((product) => [product.id, product] as const)
        );

        for (const aggregatedItem of aggregatedItems) {
          const product = productMap.get(aggregatedItem.productId);

          if (!product) {
            throw new Error(`Product with ID ${aggregatedItem.productId} not found`);
          }

          if (product.stockQuantity < aggregatedItem.quantity) {
            throw new Error(
              `Insufficient stock for product ${product.name}. Available: ${product.stockQuantity}, Requested: ${aggregatedItem.quantity}`
            );
          }
        }

        const updatedAt = new Date();

        for (const aggregatedItem of aggregatedItems) {
          const result = await tx.product.updateMany({
            where: {
              id: aggregatedItem.productId,
              stockQuantity: {
                gte: aggregatedItem.quantity,
              },
            },
            data: {
              stockQuantity: {
                decrement: aggregatedItem.quantity,
              },
              updatedAt,
            },
          });

          if (result.count !== 1) {
            const currentProduct = await tx.product.findUnique({
              where: { id: aggregatedItem.productId },
              select: {
                name: true,
                stockQuantity: true,
              },
            });

            if (!currentProduct) {
              throw new Error(`Product with ID ${aggregatedItem.productId} not found`);
            }

            throw new Error(
              `Insufficient stock for product ${currentProduct.name}. Available: ${currentProduct.stockQuantity}, Requested: ${aggregatedItem.quantity}`
            );
          }
        }

        const sale = Sale.fromObject({
          id: draft.id,
          userId: draft.userId,
          total: draft.items.reduce((sum, item) => {
            const product = productMap.get(item.productId);

            if (!product) {
              throw new Error(`Product with ID ${item.productId} not found`);
            }

            return sum + (item.quantity * this.fromPrismaDecimal(product.salePrice));
          }, 0),
          createdAt: draft.createdAt,
          items: draft.items.map((item) => {
            const product = productMap.get(item.productId);

            if (!product) {
              throw new Error(`Product with ID ${item.productId} not found`);
            }

            return {
              id: item.id,
              quantity: item.quantity,
              price: this.fromPrismaDecimal(product.salePrice),
              saleId: draft.id,
              productId: item.productId,
            };
          }),
        });

        await this.createInTransaction(tx, sale);

        return sale;
      });
    } catch (error) {
      if (this.isKnownRequestError(error)) {
        if (error.code === 'P2002') {
          throw new Error(`Sale with ID '${draft.id}' already exists`);
        }

        if (error.code === 'P2003') {
          throw new Error(
            `Unable to persist sale '${draft.id}' due to missing related records`
          );
        }
      }

      throw error;
    }
  }

  /**
   * Create a new sale with items
   *
   * Converts domain entity to Prisma model, handling Decimal conversion.
   * Uses a transaction to create the sale and its items atomically.
   * Throws error if foreign key constraint is violated.
   *
   * @param sale - Sale entity to create
   * @throws Error if creation fails
   */
  async create(sale: Sale): Promise<void> {
    try {
      await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
        await this.createInTransaction(tx, sale);
      });
    } catch (error) {
      if (this.isKnownRequestError(error)) {
        // Foreign key constraint violation
        if (error.code === 'P2003') {
          throw new Error(
            `User with ID '${sale.userId}' does not exist`
          );
        }
      }
      throw error;
    }
  }

  /**
   * Find a sale by ID with items
   *
   * Converts Prisma model to domain entity, handling Decimal conversion.
   *
   * @param id - Sale ID to search for
   * @returns Sale entity with items if found, null otherwise
   */
  async findById(id: string): Promise<Sale | null> {
    const saleModel = await this.prisma.sale.findUnique({
      where: { id },
      include: {
        items: true,
      },
    });

    if (!saleModel) {
      return null;
    }

    return this.toEntity(saleModel);
  }

  /**
   * Find all sales with items
   *
   * @returns Array of all sale entities with their items
   */
  async findAll(): Promise<Sale[]> {
    const sales = await this.prisma.sale.findMany({
      include: {
        items: true,
      },
    });

    return sales.map((sale) => this.toEntity(sale));
  }

  /**
   * Delete a sale by ID
   *
   * Cascade deletes sale items automatically via Prisma schema relation.
   *
   * @param id - Sale ID to delete
   * @throws Error if sale doesn't exist or deletion fails
   */
  async delete(id: string): Promise<void> {
    try {
      await this.prisma.sale.delete({
        where: { id },
      });
    } catch (error) {
      if (this.isKnownRequestError(error)) {
        // Record not found
        if (error.code === 'P2025') {
          throw new Error(`Sale with ID '${id}' not found`);
        }
      }
      throw error;
    }
  }

  /**
   * Check if a sale exists by ID
   *
   * Uses count() for efficient existence check (returns 0 or 1).
   *
   * @param id - Sale ID to check
   * @returns true if sale exists, false otherwise
   */
  async exists(id: string): Promise<boolean> {
    const count = await this.prisma.sale.count({
      where: { id },
    });

    return count > 0;
  }

  /**
   * Find all sales for a specific user
   *
   * @param userId - User ID to filter by
   * @returns Array of sales belonging to the specified user
   */
  async findByUserId(userId: string): Promise<Sale[]> {
    const sales = await this.prisma.sale.findMany({
      where: { userId },
      include: {
        items: true,
      },
    });

    return sales.map((sale) => this.toEntity(sale));
  }

  /**
   * Convert Prisma Sale model to domain Sale entity
   *
   * Handles Decimal to number conversion for total field and nested items.
   * This is a private helper method to centralize conversion logic.
   *
   * @param saleModel - Prisma Sale model with items
   * @returns Sale domain entity
   * @private
   */
  private toEntity(saleModel: {
    id: string;
    userId: string;
    total: Decimal;
    createdAt: Date;
    items: Array<{
      id: string;
      quantity: number;
      price: Decimal;
      saleId: string;
      productId: string;
    }>;
  }): Sale {
    return Sale.fromObject({
      id: saleModel.id,
      userId: saleModel.userId,
      // Convert Prisma Decimal to number for total
      total: this.fromPrismaDecimal(saleModel.total),
      createdAt: saleModel.createdAt,
      items: saleModel.items.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        // Convert Prisma Decimal to number for item price
        price: this.fromPrismaDecimal(item.price),
        saleId: item.saleId,
        productId: item.productId,
      })),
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
  private toPrismaDecimal(value: number): Decimal {
    // Prisma.Decimal constructor accepts number
    return new Decimal(value);
  }

  private async createInTransaction(
    tx: Prisma.TransactionClient,
    sale: Sale
  ): Promise<void> {
    await tx.sale.create({
      data: {
        id: sale.id,
        userId: sale.userId,
        total: this.toPrismaDecimal(sale.total),
        createdAt: sale.createdAt,
        items: {
          create: sale.items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            price: this.toPrismaDecimal(item.price),
            productId: item.productId,
          })),
        },
      },
    });
  }

  private aggregateItemsByProductId(
    items: CreateSaleDraftItem[]
  ): Array<{ productId: string; quantity: number }> {
    const quantities = new Map<string, number>();

    for (const item of items) {
      quantities.set(
        item.productId,
        (quantities.get(item.productId) ?? 0) + item.quantity
      );
    }

    return Array.from(quantities.entries()).map(([productId, quantity]) => ({
      productId,
      quantity,
    }));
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
  private fromPrismaDecimal(decimal: Decimal): number {
    // toNumber() converts Decimal to number
    return decimal.toNumber();
  }

  private isKnownRequestError(error: unknown): error is { code: string } {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      typeof (error as { code?: unknown }).code === 'string'
    );
  }
}
