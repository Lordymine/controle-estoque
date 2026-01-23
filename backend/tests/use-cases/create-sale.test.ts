/**
 * CreateSale Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CreateSaleUseCase } from '@/use-cases/CreateSale';
import { ISaleRepository } from '@/repositories/ISaleRepository';
import { IProductRepository } from '@/repositories/IProductRepository';
import { IUserRepository } from '@/repositories/IUserRepository';
import { Sale, SaleItem } from '@/entities/Sale';
import { Product } from '@/entities/Product';
import { User } from '@/entities/User';

/**
 * Test suite for CreateSale use case
 *
 * Tests business validation, stock management, and sale creation workflow.
 * Uses mocked repositories for fast, isolated unit tests.
 */
describe('CreateSaleUseCase', () => {
  let useCase: CreateSaleUseCase;
  let mockSaleRepository: ISaleRepository;
  let mockProductRepository: IProductRepository;
  let mockUserRepository: IUserRepository;

  /**
   * Setup: Create mocked repositories
   */
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();

    // Create mock sale repository
    mockSaleRepository = {
      create: vi.fn(),
      findById: vi.fn(),
      findAll: vi.fn(),
      delete: vi.fn(),
      exists: vi.fn(),
      findByUserId: vi.fn(),
    } as unknown as ISaleRepository;

    // Create mock product repository
    mockProductRepository = {
      create: vi.fn(),
      findById: vi.fn(),
      findAll: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findByCategoryId: vi.fn(),
      exists: vi.fn(),
    } as unknown as IProductRepository;

    // Create mock user repository
    mockUserRepository = {
      create: vi.fn(),
      findById: vi.fn(),
      findAll: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      exists: vi.fn(),
      findByEmail: vi.fn(),
    } as unknown as IUserRepository;

    useCase = new CreateSaleUseCase(
      mockSaleRepository,
      mockProductRepository,
      mockUserRepository
    );
  });

  /**
   * Test: Create sale with valid data
   */
  describe('execute', () => {
    it('should create a sale with valid data and sufficient stock', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [
          { productId: 'prod-1', quantity: 2 },
          { productId: 'prod-2', quantity: 1 },
        ],
      };

      // Mock user exists
      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);

      // Mock products with sufficient stock
      const mockProduct1 = Product.fromObject({
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const mockProduct2 = Product.fromObject({
        id: 'prod-2',
        name: 'Product 2',
        description: null,
        purchasePrice: 20,
        salePrice: 30,
        stockQuantity: 5,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockProductRepository.findById = vi.fn()
        .mockResolvedValueOnce(mockProduct1)
        .mockResolvedValueOnce(mockProduct2);

      mockProductRepository.update = vi.fn().mockResolvedValue(undefined);
      mockSaleRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(Sale);
      expect(result.id).toBeDefined();
      expect(result.userId).toBe('user-123');
      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(60); // (2 * 15) + (1 * 30) = 60
      expect(result.items[0].productId).toBe('prod-1');
      expect(result.items[0].quantity).toBe(2);
      expect(result.items[0].price).toBe(15);
      expect(result.items[1].productId).toBe('prod-2');
      expect(result.items[1].quantity).toBe(1);
      expect(result.items[1].price).toBe(30);

      // Verify stock was deducted
      expect(mockProductRepository.update).toHaveBeenCalledTimes(2);
      expect(mockProduct1.stockQuantity).toBe(8); // 10 - 2
      expect(mockProduct2.stockQuantity).toBe(4); // 5 - 1

      // Verify sale was created
      expect(mockSaleRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should reject sale with empty items array', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [],
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Sale must have at least one item'
      );
      expect(mockSaleRepository.create).not.toHaveBeenCalled();
      expect(mockProductRepository.update).not.toHaveBeenCalled();
    });

    it('should reject sale when user does not exist', async () => {
      // Arrange
      const input = {
        userId: 'nonexistent-user',
        items: [{ productId: 'prod-1', quantity: 1 }],
      };

      mockUserRepository.findById = vi.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'User with ID nonexistent-user not found'
      );
      expect(mockSaleRepository.create).not.toHaveBeenCalled();
      expect(mockProductRepository.update).not.toHaveBeenCalled();
    });

    it('should reject sale when product does not exist', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [{ productId: 'nonexistent-prod', quantity: 1 }],
      };

      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);
      mockProductRepository.findById = vi.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Product with ID nonexistent-prod not found'
      );
      expect(mockSaleRepository.create).not.toHaveBeenCalled();
      expect(mockProductRepository.update).not.toHaveBeenCalled();
    });

    it('should reject sale with insufficient stock', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [{ productId: 'prod-1', quantity: 10 }],
      };

      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);

      const mockProduct = Product.fromObject({
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 5, // Only 5 in stock
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockProductRepository.findById = vi.fn().mockResolvedValue(mockProduct);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Insufficient stock for product Product 1. Available: 5, Requested: 10'
      );
      expect(mockSaleRepository.create).not.toHaveBeenCalled();
      expect(mockProductRepository.update).not.toHaveBeenCalled();
    });

    it('should reject sale with zero quantity item', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [{ productId: 'prod-1', quantity: 0 }],
      };

      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);

      const mockProduct = Product.fromObject({
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockProductRepository.findById = vi.fn().mockResolvedValue(mockProduct);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Quantity must be positive'
      );
      expect(mockSaleRepository.create).not.toHaveBeenCalled();
      expect(mockProductRepository.update).not.toHaveBeenCalled();
    });

    it('should reject sale with negative quantity item', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [{ productId: 'prod-1', quantity: -5 }],
      };

      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);

      const mockProduct = Product.fromObject({
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockProductRepository.findById = vi.fn().mockResolvedValue(mockProduct);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Quantity must be positive'
      );
      expect(mockSaleRepository.create).not.toHaveBeenCalled();
      expect(mockProductRepository.update).not.toHaveBeenCalled();
    });

    it('should calculate total correctly with multiple items', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [
          { productId: 'prod-1', quantity: 3 }, // 3 * 10 = 30
          { productId: 'prod-2', quantity: 2 }, // 2 * 20 = 40
          { productId: 'prod-3', quantity: 1 }, // 1 * 15 = 15
        ],
      };

      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);

      const mockProduct1 = Product.fromObject({
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 5,
        salePrice: 10,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const mockProduct2 = Product.fromObject({
        id: 'prod-2',
        name: 'Product 2',
        description: null,
        purchasePrice: 10,
        salePrice: 20,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const mockProduct3 = Product.fromObject({
        id: 'prod-3',
        name: 'Product 3',
        description: null,
        purchasePrice: 8,
        salePrice: 15,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockProductRepository.findById = vi.fn()
        .mockResolvedValueOnce(mockProduct1)
        .mockResolvedValueOnce(mockProduct2)
        .mockResolvedValueOnce(mockProduct3);

      mockProductRepository.update = vi.fn().mockResolvedValue(undefined);
      mockSaleRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.total).toBe(85); // 30 + 40 + 15
    });

    it('should handle sale with exact stock quantity', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [{ productId: 'prod-1', quantity: 5 }],
      };

      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);

      const mockProduct = Product.fromObject({
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 5, // Exactly what we need
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockProductRepository.findById = vi.fn().mockResolvedValue(mockProduct);
      mockProductRepository.update = vi.fn().mockResolvedValue(undefined);
      mockSaleRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(Sale);
      expect(mockProduct.stockQuantity).toBe(0); // All stock used
      expect(mockSaleRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should reject sale with multiple products when one has insufficient stock', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [
          { productId: 'prod-1', quantity: 2 }, // Sufficient
          { productId: 'prod-2', quantity: 100 }, // Insufficient
        ],
      };

      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);

      const mockProduct1 = Product.fromObject({
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const mockProduct2 = Product.fromObject({
        id: 'prod-2',
        name: 'Product 2',
        description: null,
        purchasePrice: 20,
        salePrice: 30,
        stockQuantity: 5, // Only 5 available, need 100
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockProductRepository.findById = vi.fn()
        .mockResolvedValueOnce(mockProduct1)
        .mockResolvedValueOnce(mockProduct2);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Insufficient stock for product Product 2. Available: 5, Requested: 100'
      );
      expect(mockSaleRepository.create).not.toHaveBeenCalled();
      expect(mockProductRepository.update).not.toHaveBeenCalled();
    });

    it('should generate unique IDs for sale and items', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [
          { productId: 'prod-1', quantity: 1 },
          { productId: 'prod-2', quantity: 1 },
        ],
      };

      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);

      const mockProduct1 = Product.fromObject({
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const mockProduct2 = Product.fromObject({
        id: 'prod-2',
        name: 'Product 2',
        description: null,
        purchasePrice: 20,
        salePrice: 30,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockProductRepository.findById = vi.fn()
        .mockResolvedValueOnce(mockProduct1)
        .mockResolvedValueOnce(mockProduct2);

      mockProductRepository.update = vi.fn().mockResolvedValue(undefined);
      mockSaleRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.id).toBeDefined();
      expect(result.items[0].id).toBeDefined();
      expect(result.items[1].id).toBeDefined();
      expect(result.items[0].id).not.toBe(result.items[1].id);
    });

    it('should set createdAt timestamp on sale', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [{ productId: 'prod-1', quantity: 1 }],
      };

      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);

      const mockProduct = Product.fromObject({
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockProductRepository.findById = vi.fn().mockResolvedValue(mockProduct);
      mockProductRepository.update = vi.fn().mockResolvedValue(undefined);
      mockSaleRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);
      const now = new Date();

      // Assert
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.createdAt.getTime()).toBeLessThanOrEqual(now.getTime());
      expect(result.createdAt.getTime()).toBeGreaterThan(now.getTime() - 1000); // Within last second
    });

    it('should handle sale with duplicate products (separate items)', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [
          { productId: 'prod-1', quantity: 2 },
          { productId: 'prod-1', quantity: 3 }, // Same product again
        ],
      };

      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);

      const mockProduct = Product.fromObject({
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockProductRepository.findById = vi.fn()
        .mockResolvedValueOnce(mockProduct)
        .mockResolvedValueOnce(mockProduct);

      mockProductRepository.update = vi.fn().mockResolvedValue(undefined);
      mockSaleRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(75); // (2 * 15) + (3 * 15) = 75
      expect(mockProductRepository.update).toHaveBeenCalledTimes(2);
    });

    it('should use sale price from product, not purchase price', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [{ productId: 'prod-1', quantity: 1 }],
      };

      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);

      const mockProduct = Product.fromObject({
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 10,  // Purchase price
        salePrice: 25,      // Sale price (should use this)
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockProductRepository.findById = vi.fn().mockResolvedValue(mockProduct);
      mockProductRepository.update = vi.fn().mockResolvedValue(undefined);
      mockSaleRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.items[0].price).toBe(25); // Should use sale price
      expect(result.total).toBe(25);
    });
  });

  /**
   * Test: Repository error handling
   */
  describe('repository error handling', () => {
    it('should throw error when sale repository fails', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [{ productId: 'prod-1', quantity: 1 }],
      };

      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);

      const mockProduct = Product.fromObject({
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockProductRepository.findById = vi.fn().mockResolvedValue(mockProduct);
      mockProductRepository.update = vi.fn().mockResolvedValue(undefined);

      const repositoryError = new Error('Database connection failed');
      mockSaleRepository.create = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Database connection failed'
      );
    });

    it('should throw error when product repository fails to fetch product', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [{ productId: 'prod-1', quantity: 1 }],
      };

      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);

      const repositoryError = new Error('Database timeout');
      mockProductRepository.findById = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow('Database timeout');
    });

    it('should throw error when product repository fails to update stock', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [{ productId: 'prod-1', quantity: 1 }],
      };

      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);

      const mockProduct = Product.fromObject({
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockProductRepository.findById = vi.fn().mockResolvedValue(mockProduct);

      const repositoryError = new Error('Failed to update stock');
      mockProductRepository.update = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Failed to update stock'
      );
    });
  });

  /**
   * Test: Business logic validation
   */
  describe('business logic', () => {
    it('should verify sale entity business methods work', async () => {
      // Arrange
      const input = {
        userId: 'user-123',
        items: [
          { productId: 'prod-1', quantity: 2 },
          { productId: 'prod-2', quantity: 1 },
        ],
      };

      const mockUser = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUserRepository.findById = vi.fn().mockResolvedValue(mockUser);

      const mockProduct1 = Product.fromObject({
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const mockProduct2 = Product.fromObject({
        id: 'prod-2',
        name: 'Product 2',
        description: null,
        purchasePrice: 20,
        salePrice: 30,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockProductRepository.findById = vi.fn()
        .mockResolvedValueOnce(mockProduct1)
        .mockResolvedValueOnce(mockProduct2);

      mockProductRepository.update = vi.fn().mockResolvedValue(undefined);
      mockSaleRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      // Verify business methods work
      expect(result.getTotalItems()).toBe(3);
      expect(result.containsProduct('prod-1')).toBe(true);
      expect(result.containsProduct('prod-2')).toBe(true);
      expect(result.containsProduct('prod-3')).toBe(false);
      expect(result.getProductIds()).toEqual(['prod-1', 'prod-2']);
      expect(result.getItemByProductId('prod-1')).toBeDefined();
      expect(result.getItemByProductId('prod-1')?.quantity).toBe(2);
    });
  });
});
