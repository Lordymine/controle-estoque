/**
 * Product Repository Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PrismaClient, Prisma } from '@prisma/client';
import { IProductRepository } from '@/repositories/IProductRepository';
import { PrismaProductRepository } from '@/repositories/PrismaProductRepository';
import { Product } from '@/entities/Product';

/**
 * Test suite for Product repository
 *
 * Tests CRUD operations with mocked Prisma Client for fast, isolated tests.
 * Verifies Decimal conversion between Prisma and domain entities.
 */
describe('PrismaProductRepository', () => {
  let repository: IProductRepository;
  let mockPrisma: any;
  let mockProduct: any;

  /**
   * Setup: Create mocked Prisma Client
   * Uses vi.mock() for fast, isolated unit tests
   */
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();

    // Create mock for Product Prisma model
    mockProduct = {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    };

    // Create mock Prisma Client
    mockPrisma = {
      product: mockProduct,
    };

    repository = new PrismaProductRepository(mockPrisma as PrismaClient);
  });

  /**
   * Test: Create a new product
   *
   * ARRANGE: Create a product entity
   * ACT: Save product via repository
   * ASSERT: Product is saved with correct data including Decimal conversion
   */
  describe('create', () => {
    it('should create a new product with valid data', async () => {
      // Arrange
      const productData = {
        id: 'prod-123',
        name: 'Test Product',
        description: 'Test description',
        purchasePrice: 10.5,
        salePrice: 15.99,
        stockQuantity: 100,
        categoryId: 'cat-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const product = Product.fromObject(productData);

      // Act
      await repository.create(product);

      // Assert
      expect(mockProduct.create).toHaveBeenCalledTimes(1);
      expect(mockProduct.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          id: 'prod-123',
          name: 'Test Product',
          description: 'Test description',
          purchasePrice: expect.any(Prisma.Decimal),
          salePrice: expect.any(Prisma.Decimal),
          stockQuantity: 100,
          categoryId: 'cat-123',
        }),
      });

      // Verify Decimal values are correct
      const callArgs = mockProduct.create.mock.calls[0][0];
      expect(callArgs.data.purchasePrice.toNumber()).toBe(10.5);
      expect(callArgs.data.salePrice.toNumber()).toBe(15.99);
    });

    it('should throw error when Prisma foreign key constraint violated', async () => {
      // Arrange
      const productData = {
        id: 'prod-123',
        name: 'Test Product',
        description: null,
        purchasePrice: 10.5,
        salePrice: 15.99,
        stockQuantity: 100,
        categoryId: 'non-existent-category',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const product = Product.fromObject(productData);

      // Mock Prisma error for foreign key violation
      const prismaError = {
        code: 'P2003',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockProduct.create.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.create(product)).rejects.toThrow(
        "Category with ID 'non-existent-category' does not exist"
      );
    });

    it('should throw error when Prisma unique constraint violated', async () => {
      // Arrange
      const productData = {
        id: 'prod-123',
        name: 'Duplicate Product',
        description: null,
        purchasePrice: 10.5,
        salePrice: 15.99,
        stockQuantity: 100,
        categoryId: 'cat-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const product = Product.fromObject(productData);

      // Mock Prisma error for unique constraint violation
      const prismaError = {
        code: 'P2002',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockProduct.create.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.create(product)).rejects.toThrow(
        'A product with this name already exists'
      );
    });
  });

  /**
   * Test: Find product by ID
   *
   * ARRANGE: Mock Prisma to return a product
   * ACT: Retrieve product by ID
   * ASSERT: Returns product entity with correct Decimal conversion
   */
  describe('findById', () => {
    it('should return product when found', async () => {
      // Arrange
      const mockProductModel = {
        id: 'prod-123',
        name: 'Test Product',
        description: 'Test description',
        purchasePrice: new Prisma.Decimal(10.5),
        salePrice: new Prisma.Decimal(15.99),
        stockQuantity: 100,
        categoryId: 'cat-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockProduct.findUnique.mockResolvedValue(mockProductModel);

      // Act
      const product = await repository.findById('prod-123');

      // Assert
      expect(product).toBeInstanceOf(Product);
      expect(product?.id).toBe('prod-123');
      expect(product?.name).toBe('Test Product');
      expect(product?.purchasePrice).toBe(10.5);
      expect(product?.salePrice).toBe(15.99);
      expect(product?.stockQuantity).toBe(100);
      expect(product?.categoryId).toBe('cat-123');
      expect(mockProduct.findUnique).toHaveBeenCalledWith({
        where: { id: 'prod-123' },
      });
    });

    it('should return null when product not found', async () => {
      // Arrange
      mockProduct.findUnique.mockResolvedValue(null);

      // Act
      const product = await repository.findById('non-existent-id');

      // Assert
      expect(product).toBeNull();
      expect(mockProduct.findUnique).toHaveBeenCalledWith({
        where: { id: 'non-existent-id' },
      });
    });
  });

  /**
   * Test: Find all products
   *
   * ARRANGE: Mock Prisma to return multiple products
   * ACT: Retrieve all products
   * ASSERT: Returns array of product entities
   */
  describe('findAll', () => {
    it('should return all products', async () => {
      // Arrange
      const mockProducts = [
        {
          id: 'prod-1',
          name: 'Product 1',
          description: null,
          purchasePrice: new Prisma.Decimal(10.5),
          salePrice: new Prisma.Decimal(15.99),
          stockQuantity: 100,
          categoryId: 'cat-123',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'prod-2',
          name: 'Product 2',
          description: null,
          purchasePrice: new Prisma.Decimal(20.0),
          salePrice: new Prisma.Decimal(29.99),
          stockQuantity: 50,
          categoryId: 'cat-123',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      mockProduct.findMany.mockResolvedValue(mockProducts);

      // Act
      const products = await repository.findAll();

      // Assert
      expect(products).toHaveLength(2);
      expect(products[0]).toBeInstanceOf(Product);
      expect(products[1]).toBeInstanceOf(Product);
      expect(products[0].purchasePrice).toBe(10.5);
      expect(products[1].purchasePrice).toBe(20.0);
      expect(mockProduct.findMany).toHaveBeenCalled();
    });

    it('should return empty array when no products exist', async () => {
      // Arrange
      mockProduct.findMany.mockResolvedValue([]);

      // Act
      const products = await repository.findAll();

      // Assert
      expect(products).toEqual([]);
      expect(mockProduct.findMany).toHaveBeenCalled();
    });
  });

  /**
   * Test: Update existing product
   *
   * ARRANGE: Mock Prisma update
   * ACT: Update product with new values
   * ASSERT: Product is updated with new data and Decimal conversion works
   */
  describe('update', () => {
    it('should update an existing product', async () => {
      // Arrange
      const updatedProduct = Product.fromObject({
        id: 'prod-123',
        name: 'Updated Product',
        description: 'Updated description',
        purchasePrice: 12.99,
        salePrice: 19.99,
        stockQuantity: 150,
        categoryId: 'cat-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockProduct.update.mockResolvedValue({});

      // Act
      await repository.update(updatedProduct);

      // Assert
      expect(mockProduct.update).toHaveBeenCalledTimes(1);
      expect(mockProduct.update).toHaveBeenCalledWith({
        where: { id: 'prod-123' },
        data: expect.objectContaining({
          name: 'Updated Product',
          description: 'Updated description',
          purchasePrice: expect.any(Prisma.Decimal),
          salePrice: expect.any(Prisma.Decimal),
          stockQuantity: 150,
        }),
      });

      // Verify Decimal values
      const callArgs = mockProduct.update.mock.calls[0][0];
      expect(callArgs.data.purchasePrice.toNumber()).toBe(12.99);
      expect(callArgs.data.salePrice.toNumber()).toBe(19.99);
    });

    it('should throw error when updating non-existent product', async () => {
      // Arrange
      const product = Product.fromObject({
        id: 'non-existent-id',
        name: 'Test',
        description: null,
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 5,
        categoryId: 'cat-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const prismaError = {
        code: 'P2025',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockProduct.update.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.update(product)).rejects.toThrow(
        "Product with ID 'non-existent-id' not found"
      );
    });
  });

  /**
   * Test: Delete product
   *
   * ARRANGE: Mock Prisma delete
   * ACT: Delete product by ID
   * ASSERT: Product delete method is called
   */
  describe('delete', () => {
    it('should delete an existing product', async () => {
      // Arrange
      mockProduct.delete.mockResolvedValue({});

      // Act
      await repository.delete('prod-123');

      // Assert
      expect(mockProduct.delete).toHaveBeenCalledTimes(1);
      expect(mockProduct.delete).toHaveBeenCalledWith({
        where: { id: 'prod-123' },
      });
    });

    it('should throw error when deleting non-existent product', async () => {
      // Arrange
      const prismaError = {
        code: 'P2025',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockProduct.delete.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.delete('non-existent-id')).rejects.toThrow(
        "Product with ID 'non-existent-id' not found"
      );
    });
  });

  /**
   * Test: Find products by category
   *
   * ARRANGE: Mock Prisma to return products by category
   * ACT: Retrieve products by category ID
   * ASSERT: Returns only products from specified category
   */
  describe('findByCategoryId', () => {
    it('should return products filtered by category', async () => {
      // Arrange
      const mockProducts = [
        {
          id: 'prod-1',
          name: 'Laptop',
          description: null,
          purchasePrice: new Prisma.Decimal(500),
          salePrice: new Prisma.Decimal(750),
          stockQuantity: 10,
          categoryId: 'cat-1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'prod-2',
          name: 'Phone',
          description: null,
          purchasePrice: new Prisma.Decimal(200),
          salePrice: new Prisma.Decimal(300),
          stockQuantity: 20,
          categoryId: 'cat-1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      mockProduct.findMany.mockResolvedValue(mockProducts);

      // Act
      const products = await repository.findByCategoryId('cat-1');

      // Assert
      expect(products).toHaveLength(2);
      expect(products[0].categoryId).toBe('cat-1');
      expect(products[1].categoryId).toBe('cat-1');
      expect(mockProduct.findMany).toHaveBeenCalledWith({
        where: { categoryId: 'cat-1' },
      });
    });

    it('should return empty array for non-existent category', async () => {
      // Arrange
      mockProduct.findMany.mockResolvedValue([]);

      // Act
      const products = await repository.findByCategoryId('non-existent-category');

      // Assert
      expect(products).toEqual([]);
      expect(mockProduct.findMany).toHaveBeenCalledWith({
        where: { categoryId: 'non-existent-category' },
      });
    });
  });

  /**
   * Test: Check if product exists
   *
   * ARRANGE: Mock Prisma count
   * ACT: Check existence by ID
   * ASSERT: Returns boolean indicating existence
   */
  describe('exists', () => {
    it('should return true when product exists', async () => {
      // Arrange
      mockProduct.count.mockResolvedValue(1);

      // Act
      const exists = await repository.exists('prod-123');

      // Assert
      expect(exists).toBe(true);
      expect(mockProduct.count).toHaveBeenCalledWith({
        where: { id: 'prod-123' },
      });
    });

    it('should return false when product does not exist', async () => {
      // Arrange
      mockProduct.count.mockResolvedValue(0);

      // Act
      const exists = await repository.exists('non-existent-id');

      // Assert
      expect(exists).toBe(false);
      expect(mockProduct.count).toHaveBeenCalledWith({
        where: { id: 'non-existent-id' },
      });
    });
  });

  /**
   * Test: Decimal conversion edge cases
   *
   * Verifies that Decimal values are correctly converted to/from numbers
   */
  describe('Decimal conversion', () => {
    it('should handle very small decimal values in create', async () => {
      // Arrange
      const productData = {
        id: 'prod-123',
        name: 'Tiny Price Product',
        description: null,
        purchasePrice: 0.01,
        salePrice: 0.02,
        stockQuantity: 1,
        categoryId: 'cat-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const product = Product.fromObject(productData);
      mockProduct.create.mockResolvedValue({});

      // Act
      await repository.create(product);

      // Assert
      const callArgs = mockProduct.create.mock.calls[0][0];
      expect(callArgs.data.purchasePrice.toNumber()).toBe(0.01);
      expect(callArgs.data.salePrice.toNumber()).toBe(0.02);
    });

    it('should handle large decimal values in create', async () => {
      // Arrange
      const productData = {
        id: 'prod-123',
        name: 'Expensive Product',
        description: null,
        purchasePrice: 999999.99,
        salePrice: 1999999.99,
        stockQuantity: 1,
        categoryId: 'cat-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const product = Product.fromObject(productData);
      mockProduct.create.mockResolvedValue({});

      // Act
      await repository.create(product);

      // Assert
      const callArgs = mockProduct.create.mock.calls[0][0];
      expect(callArgs.data.purchasePrice.toNumber()).toBe(999999.99);
      expect(callArgs.data.salePrice.toNumber()).toBe(1999999.99);
    });

    it('should convert Decimal from Prisma to number in findById', async () => {
      // Arrange
      const mockProductModel = {
        id: 'prod-123',
        name: 'Test Product',
        description: null,
        purchasePrice: new Prisma.Decimal(99.99),
        salePrice: new Prisma.Decimal(149.99),
        stockQuantity: 10,
        categoryId: 'cat-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockProduct.findUnique.mockResolvedValue(mockProductModel);

      // Act
      const product = await repository.findById('prod-123');

      // Assert
      expect(product?.purchasePrice).toBe(99.99);
      expect(product?.salePrice).toBe(149.99);
      expect(typeof product?.purchasePrice).toBe('number');
      expect(typeof product?.salePrice).toBe('number');
    });
  });
});
