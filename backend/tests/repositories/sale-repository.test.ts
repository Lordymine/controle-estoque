/**
 * Sale Repository Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PrismaClient, Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { ISaleRepository } from '@/repositories/ISaleRepository';
import { PrismaSaleRepository } from '@/repositories/PrismaSaleRepository';
import { Sale } from '@/entities/Sale';

/**
 * Test suite for Sale repository
 *
 * Tests CRUD operations with mocked Prisma Client for fast, isolated tests.
 * Verifies Decimal conversion for total field and nested SaleItem handling.
 */
describe('PrismaSaleRepository', () => {
  let repository: ISaleRepository;
  let mockPrisma: any;
  let mockSale: any;
  let mockProduct: any;
  let mockUser: any;

  /**
   * Setup: Create mocked Prisma Client
   * Uses vi.mock() for fast, isolated unit tests
   */
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();

    // Create mock for SaleItem Prisma model
    const mockSaleItem = {
      create: vi.fn(),
      createMany: vi.fn(),
      findMany: vi.fn(),
      deleteMany: vi.fn(),
    };

    // Create mock for Sale Prisma model
    mockSale = {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    };

    mockProduct = {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      updateMany: vi.fn(),
    };

    mockUser = {
      findUnique: vi.fn(),
    };

    // Create mock Prisma Client
    mockPrisma = {
      sale: mockSale,
      saleItem: mockSaleItem,
      product: mockProduct,
      user: mockUser,
      $transaction: vi.fn().mockImplementation(async (callback: any) => callback(mockPrisma)),
    };

    repository = new PrismaSaleRepository(mockPrisma as PrismaClient);
  });

  /**
   * Test: Create a new sale
   *
   * ARRANGE: Create a sale entity with items
   * ACT: Save sale via repository
   * ASSERT: Sale is saved with correct data including Decimal conversion
   */
  describe('create', () => {
    it('should create a new sale with valid data and items', async () => {
      // Arrange
      const saleData = {
        id: 'sale-123',
        userId: 'user-123',
        total: 159.97,
        createdAt: new Date(),
        items: [
          {
            id: 'item-1',
            saleId: 'sale-123',
            productId: 'prod-1',
            quantity: 2,
            price: 50.0,
          },
          {
            id: 'item-2',
            saleId: 'sale-123',
            productId: 'prod-2',
            quantity: 1,
            price: 59.97,
          },
        ],
      };

      const sale = Sale.fromObject(saleData);

      // Act
      await repository.create(sale);

      // Assert
      expect(mockSale.create).toHaveBeenCalledTimes(1);
      expect(mockSale.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          id: 'sale-123',
          userId: 'user-123',
          total: expect.any(Decimal),
        }),
      });

      // Verify Decimal value is correct
      const callArgs = mockSale.create.mock.calls[0][0];
      expect(callArgs.data.total.toNumber()).toBe(159.97);
    });

    it('should throw error when Prisma foreign key constraint violated', async () => {
      // Arrange
      const saleData = {
        id: 'sale-123',
        userId: 'non-existent-user',
        total: 100,
        createdAt: new Date(),
        items: [
          {
            id: 'item-1',
            saleId: 'sale-123',
            productId: 'prod-1',
            quantity: 1,
            price: 100,
          },
        ],
      };

      const sale = Sale.fromObject(saleData);

      // Mock Prisma error for foreign key violation
      const prismaError = {
        code: 'P2003',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockSale.create.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.create(sale)).rejects.toThrow(
        "User with ID 'non-existent-user' does not exist"
      );
    });
  });

  describe('createWithStockValidation', () => {
    it('should aggregate duplicate products before debiting stock', async () => {
      mockUser.findUnique.mockResolvedValue({ id: 'user-123' });
      mockProduct.findMany.mockResolvedValue([
        {
          id: 'prod-1',
          name: 'Product 1',
          salePrice: new Decimal(15),
          stockQuantity: 10,
        },
      ]);
      mockProduct.updateMany.mockResolvedValue({ count: 1 });
      mockSale.create.mockResolvedValue({});

      const sale = await repository.createWithStockValidation({
        id: 'sale-123',
        userId: 'user-123',
        createdAt: new Date(),
        items: [
          { id: 'item-1', productId: 'prod-1', quantity: 2 },
          { id: 'item-2', productId: 'prod-1', quantity: 3 },
        ],
      });

      expect(sale.total).toBe(75);
      expect(mockProduct.updateMany).toHaveBeenCalledTimes(1);
      expect(mockProduct.updateMany).toHaveBeenCalledWith({
        where: {
          id: 'prod-1',
          stockQuantity: { gte: 5 },
        },
        data: {
          stockQuantity: { decrement: 5 },
          updatedAt: expect.any(Date),
        },
      });
      expect(mockSale.create).toHaveBeenCalledTimes(1);
    });

    it('should reject when the aggregated quantity exceeds stock', async () => {
      mockUser.findUnique.mockResolvedValue({ id: 'user-123' });
      mockProduct.findMany.mockResolvedValue([
        {
          id: 'prod-1',
          name: 'Product 1',
          salePrice: new Decimal(15),
          stockQuantity: 5,
        },
      ]);

      await expect(repository.createWithStockValidation({
        id: 'sale-123',
        userId: 'user-123',
        createdAt: new Date(),
        items: [
          { id: 'item-1', productId: 'prod-1', quantity: 3 },
          { id: 'item-2', productId: 'prod-1', quantity: 3 },
        ],
      })).rejects.toThrow(
        'Insufficient stock for product Product 1. Available: 5, Requested: 6'
      );

      expect(mockProduct.updateMany).not.toHaveBeenCalled();
      expect(mockSale.create).not.toHaveBeenCalled();
    });
  });

  /**
   * Test: Find sale by ID
   *
   * ARRANGE: Mock Prisma to return a sale with items
   * ACT: Retrieve sale by ID
   * ASSERT: Returns sale entity with items and Decimal conversion
   */
  describe('findById', () => {
    it('should return sale when found', async () => {
      // Arrange
      const mockSaleModel = {
        id: 'sale-123',
        userId: 'user-123',
        total: new Decimal(159.97),
        createdAt: new Date(),
        items: [
          {
            id: 'item-1',
            saleId: 'sale-123',
            productId: 'prod-1',
            quantity: 2,
            price: new Decimal(50.0),
          },
          {
            id: 'item-2',
            saleId: 'sale-123',
            productId: 'prod-2',
            quantity: 1,
            price: new Decimal(59.97),
          },
        ],
      };
      mockSale.findUnique.mockResolvedValue(mockSaleModel);

      // Act
      const sale = await repository.findById('sale-123');

      // Assert
      expect(sale).toBeInstanceOf(Sale);
      expect(sale?.id).toBe('sale-123');
      expect(sale?.userId).toBe('user-123');
      expect(sale?.total).toBe(159.97);
      expect(sale?.items).toHaveLength(2);
      expect(sale?.items[0].productId).toBe('prod-1');
      expect(sale?.items[0].quantity).toBe(2);
      expect(sale?.items[0].price).toBe(50.0);
      expect(mockSale.findUnique).toHaveBeenCalledWith({
        where: { id: 'sale-123' },
        include: { items: true },
      });
    });

    it('should return null when sale not found', async () => {
      // Arrange
      mockSale.findUnique.mockResolvedValue(null);

      // Act
      const sale = await repository.findById('non-existent-id');

      // Assert
      expect(sale).toBeNull();
      expect(mockSale.findUnique).toHaveBeenCalledWith({
        where: { id: 'non-existent-id' },
        include: { items: true },
      });
    });
  });

  /**
   * Test: Find all sales
   *
   * ARRANGE: Mock Prisma to return multiple sales
   * ACT: Retrieve all sales
   * ASSERT: Returns array of sale entities with items
   */
  describe('findAll', () => {
    it('should return all sales with items', async () => {
      // Arrange
      const mockSales = [
        {
          id: 'sale-1',
          userId: 'user-1',
          total: new Decimal(100.0),
          createdAt: new Date(),
          items: [
            {
              id: 'item-1',
              saleId: 'sale-1',
              productId: 'prod-1',
              quantity: 1,
              price: new Decimal(100.0),
            },
          ],
        },
        {
          id: 'sale-2',
          userId: 'user-2',
          total: new Decimal(200.0),
          createdAt: new Date(),
          items: [
            {
              id: 'item-2',
              saleId: 'sale-2',
              productId: 'prod-2',
              quantity: 2,
              price: new Decimal(100.0),
            },
          ],
        },
      ];
      mockSale.findMany.mockResolvedValue(mockSales);

      // Act
      const sales = await repository.findAll();

      // Assert
      expect(sales).toHaveLength(2);
      expect(sales[0]).toBeInstanceOf(Sale);
      expect(sales[1]).toBeInstanceOf(Sale);
      expect(sales[0].total).toBe(100.0);
      expect(sales[1].total).toBe(200.0);
      expect(sales[0].items).toHaveLength(1);
      expect(sales[1].items).toHaveLength(1);
      expect(mockSale.findMany).toHaveBeenCalledWith({
        include: { items: true },
      });
    });

    it('should return empty array when no sales exist', async () => {
      // Arrange
      mockSale.findMany.mockResolvedValue([]);

      // Act
      const sales = await repository.findAll();

      // Assert
      expect(sales).toEqual([]);
      expect(mockSale.findMany).toHaveBeenCalledWith({
        include: { items: true },
      });
    });
  });

  /**
   * Test: Delete sale
   *
   * ARRANGE: Mock Prisma delete
   * ACT: Delete sale by ID
   * ASSERT: Sale delete method is called
   */
  describe('delete', () => {
    it('should delete an existing sale', async () => {
      // Arrange
      mockSale.delete.mockResolvedValue({});

      // Act
      await repository.delete('sale-123');

      // Assert
      expect(mockSale.delete).toHaveBeenCalledTimes(1);
      expect(mockSale.delete).toHaveBeenCalledWith({
        where: { id: 'sale-123' },
      });
    });

    it('should throw error when deleting non-existent sale', async () => {
      // Arrange
      const prismaError = {
        code: 'P2025',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockSale.delete.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.delete('non-existent-id')).rejects.toThrow(
        "Sale with ID 'non-existent-id' not found"
      );
    });
  });

  /**
   * Test: Check if sale exists
   *
   * ARRANGE: Mock Prisma count
   * ACT: Check existence by ID
   * ASSERT: Returns boolean indicating existence
   */
  describe('exists', () => {
    it('should return true when sale exists', async () => {
      // Arrange
      mockSale.count.mockResolvedValue(1);

      // Act
      const exists = await repository.exists('sale-123');

      // Assert
      expect(exists).toBe(true);
      expect(mockSale.count).toHaveBeenCalledWith({
        where: { id: 'sale-123' },
      });
    });

    it('should return false when sale does not exist', async () => {
      // Arrange
      mockSale.count.mockResolvedValue(0);

      // Act
      const exists = await repository.exists('non-existent-id');

      // Assert
      expect(exists).toBe(false);
      expect(mockSale.count).toHaveBeenCalledWith({
        where: { id: 'non-existent-id' },
      });
    });
  });

  /**
   * Test: Find sales by user ID
   *
   * ARRANGE: Mock Prisma to return sales by user
   * ACT: Retrieve sales by user ID
   * ASSERT: Returns only sales from specified user
   */
  describe('findByUserId', () => {
    it('should return sales filtered by user', async () => {
      // Arrange
      const mockSales = [
        {
          id: 'sale-1',
          userId: 'user-1',
          total: new Decimal(100.0),
          createdAt: new Date(),
          items: [
            {
              id: 'item-1',
              saleId: 'sale-1',
              productId: 'prod-1',
              quantity: 1,
              price: new Decimal(100.0),
            },
          ],
        },
        {
          id: 'sale-2',
          userId: 'user-1',
          total: new Decimal(200.0),
          createdAt: new Date(),
          items: [
            {
              id: 'item-2',
              saleId: 'sale-2',
              productId: 'prod-2',
              quantity: 2,
              price: new Decimal(100.0),
            },
          ],
        },
      ];
      mockSale.findMany.mockResolvedValue(mockSales);

      // Act
      const sales = await repository.findByUserId('user-1');

      // Assert
      expect(sales).toHaveLength(2);
      expect(sales[0].userId).toBe('user-1');
      expect(sales[1].userId).toBe('user-1');
      expect(mockSale.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        include: { items: true },
      });
    });

    it('should return empty array for non-existent user', async () => {
      // Arrange
      mockSale.findMany.mockResolvedValue([]);

      // Act
      const sales = await repository.findByUserId('non-existent-user');

      // Assert
      expect(sales).toEqual([]);
      expect(mockSale.findMany).toHaveBeenCalledWith({
        where: { userId: 'non-existent-user' },
        include: { items: true },
      });
    });
  });

  /**
   * Test: Decimal conversion for total field
   *
   * Verifies that Decimal values are correctly converted to/from numbers
   */
  describe('Decimal conversion', () => {
    it('should handle very small total values in create', async () => {
      // Arrange
      const saleData = {
        id: 'sale-123',
        userId: 'user-123',
        total: 0.01,
        createdAt: new Date(),
        items: [
          {
            id: 'item-1',
            saleId: 'sale-123',
            productId: 'prod-1',
            quantity: 1,
            price: 0.01,
          },
        ],
      };

      const sale = Sale.fromObject(saleData);
      mockSale.create.mockResolvedValue({});

      // Act
      await repository.create(sale);

      // Assert
      const callArgs = mockSale.create.mock.calls[0][0];
      expect(callArgs.data.total.toNumber()).toBe(0.01);
    });

    it('should handle large total values in create', async () => {
      // Arrange
      const saleData = {
        id: 'sale-123',
        userId: 'user-123',
        total: 999999.99,
        createdAt: new Date(),
        items: [
          {
            id: 'item-1',
            saleId: 'sale-123',
            productId: 'prod-1',
            quantity: 1,
            price: 999999.99,
          },
        ],
      };

      const sale = Sale.fromObject(saleData);
      mockSale.create.mockResolvedValue({});

      // Act
      await repository.create(sale);

      // Assert
      const callArgs = mockSale.create.mock.calls[0][0];
      expect(callArgs.data.total.toNumber()).toBe(999999.99);
    });

    it('should convert Decimal from Prisma to number in findById', async () => {
      // Arrange
      const mockSaleModel = {
        id: 'sale-123',
        userId: 'user-123',
        total: new Decimal(1234.56),
        createdAt: new Date(),
        items: [
          {
            id: 'item-1',
            saleId: 'sale-123',
            productId: 'prod-1',
            quantity: 1,
            price: new Decimal(1234.56),
          },
        ],
      };
      mockSale.findUnique.mockResolvedValue(mockSaleModel);

      // Act
      const sale = await repository.findById('sale-123');

      // Assert
      expect(sale?.total).toBe(1234.56);
      expect(typeof sale?.total).toBe('number');
    });
  });
});
