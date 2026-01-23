/**
 * CreateProduct Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CreateProductUseCase } from '@/use-cases/CreateProduct';
import { IProductRepository } from '@/repositories/IProductRepository';
import { Product } from '@/entities/Product';

/**
 * Test suite for CreateProduct use case
 *
 * Tests business validation and product creation workflow.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('CreateProductUseCase', () => {
  let useCase: CreateProductUseCase;
  let mockRepository: IProductRepository;

  /**
   * Setup: Create mocked Product Repository
   */
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();

    // Create mock repository
    mockRepository = {
      create: vi.fn(),
      findById: vi.fn(),
      findAll: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findByCategoryId: vi.fn(),
      exists: vi.fn(),
    } as unknown as IProductRepository;

    useCase = new CreateProductUseCase(mockRepository);
  });

  /**
   * Test: Create product with valid data
   *
   * ARRANGE: Valid product data
   * ACT: Execute use case
   * ASSERT: Product is created and returned
   */
  describe('execute', () => {
    it('should create a product with valid data', async () => {
      // Arrange
      const input = {
        name: 'Test Product',
        description: 'Test description',
        purchasePrice: 10.5,
        salePrice: 15.99,
        stockQuantity: 100,
        categoryId: 'cat-123',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(Product);
      expect(result.id).toBeDefined();
      expect(result.name).toBe('Test Product');
      expect(result.description).toBe('Test description');
      expect(result.purchasePrice).toBe(10.5);
      expect(result.salePrice).toBe(15.99);
      expect(result.stockQuantity).toBe(100);
      expect(result.categoryId).toBe('cat-123');
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(mockRepository.create).toHaveBeenCalledWith(expect.any(Product));
    });

    it('should create a product without optional description', async () => {
      // Arrange
      const input = {
        name: 'Minimal Product',
        purchasePrice: 50,
        salePrice: 75,
        stockQuantity: 10,
        categoryId: 'cat-456',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(Product);
      expect(result.name).toBe('Minimal Product');
      expect(result.description).toBeNull();
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should generate unique ID for each product', async () => {
      // Arrange
      const input = {
        name: 'Test Product',
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 5,
        categoryId: 'cat-123',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const product1 = await useCase.execute(input);
      const product2 = await useCase.execute(input);

      // Assert
      expect(product1.id).toBeDefined();
      expect(product2.id).toBeDefined();
      expect(product1.id).not.toBe(product2.id);
    });

    it('should set createdAt and updatedAt timestamps', async () => {
      // Arrange
      const input = {
        name: 'Timestamped Product',
        purchasePrice: 100,
        salePrice: 150,
        stockQuantity: 20,
        categoryId: 'cat-789',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(result.createdAt.getTime()).toBeLessThanOrEqual(Date.now());
      expect(result.updatedAt.getTime()).toBeLessThanOrEqual(Date.now());
    });
  });

  /**
   * Test: Validation - Product name
   */
  describe('validation - name', () => {
    it('should reject product with empty name', async () => {
      // Arrange
      const input = {
        name: '',
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 5,
        categoryId: 'cat-123',
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Product name is required'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should reject product with whitespace-only name', async () => {
      // Arrange
      const input = {
        name: '   ',
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 5,
        categoryId: 'cat-123',
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Product name is required'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should reject product with name exceeding 200 characters', async () => {
      // Arrange
      const input = {
        name: 'a'.repeat(201),
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 5,
        categoryId: 'cat-123',
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Product name cannot exceed 200 characters'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });
  });

  /**
   * Test: Validation - Product description
   */
  describe('validation - description', () => {
    it('should reject product with description exceeding 1000 characters', async () => {
      // Arrange
      const input = {
        name: 'Valid Product',
        description: 'a'.repeat(1001),
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 5,
        categoryId: 'cat-123',
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Product description cannot exceed 1000 characters'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });
  });

  /**
   * Test: Validation - Prices
   */
  describe('validation - prices', () => {
    it('should reject product with zero purchase price', async () => {
      // Arrange
      const input = {
        name: 'Invalid Product',
        purchasePrice: 0,
        salePrice: 15,
        stockQuantity: 5,
        categoryId: 'cat-123',
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Purchase price must be positive'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should reject product with negative purchase price', async () => {
      // Arrange
      const input = {
        name: 'Invalid Product',
        purchasePrice: -10,
        salePrice: 15,
        stockQuantity: 5,
        categoryId: 'cat-123',
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Purchase price must be positive'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should reject product with zero sale price', async () => {
      // Arrange
      const input = {
        name: 'Invalid Product',
        purchasePrice: 10,
        salePrice: 0,
        stockQuantity: 5,
        categoryId: 'cat-123',
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Sale price must be positive'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should reject product with negative sale price', async () => {
      // Arrange
      const input = {
        name: 'Invalid Product',
        purchasePrice: 10,
        salePrice: -15,
        stockQuantity: 5,
        categoryId: 'cat-123',
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Sale price must be positive'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should accept product with very small decimal prices', async () => {
      // Arrange
      const input = {
        name: 'Tiny Price Product',
        purchasePrice: 0.01,
        salePrice: 0.02,
        stockQuantity: 1,
        categoryId: 'cat-123',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.purchasePrice).toBe(0.01);
      expect(result.salePrice).toBe(0.02);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should accept product with large decimal prices', async () => {
      // Arrange
      const input = {
        name: 'Expensive Product',
        purchasePrice: 999999.99,
        salePrice: 1999999.99,
        stockQuantity: 1,
        categoryId: 'cat-123',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.purchasePrice).toBe(999999.99);
      expect(result.salePrice).toBe(1999999.99);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });
  });

  /**
   * Test: Validation - Stock quantity
   */
  describe('validation - stock quantity', () => {
    it('should reject product with negative stock quantity', async () => {
      // Arrange
      const input = {
        name: 'Invalid Product',
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: -5,
        categoryId: 'cat-123',
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Stock quantity cannot be negative'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should accept product with zero stock quantity', async () => {
      // Arrange
      const input = {
        name: 'Out of Stock Product',
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 0,
        categoryId: 'cat-123',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.stockQuantity).toBe(0);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });
  });

  /**
   * Test: Validation - Category
   */
  describe('validation - category', () => {
    it('should reject product with empty category ID', async () => {
      // Arrange
      const input = {
        name: 'Invalid Product',
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 5,
        categoryId: '',
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Category ID is required'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should reject product with whitespace-only category ID', async () => {
      // Arrange
      const input = {
        name: 'Invalid Product',
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 5,
        categoryId: '   ',
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Category ID is required'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });
  });

  /**
   * Test: Repository error handling
   */
  describe('repository error handling', () => {
    it('should throw error when repository fails to create', async () => {
      // Arrange
      const input = {
        name: 'Test Product',
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 5,
        categoryId: 'cat-123',
      };

      const repositoryError = new Error(
        "Category with ID 'cat-123' does not exist"
      );
      mockRepository.create = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        "Category with ID 'cat-123' does not exist"
      );
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should propagate repository errors without modification', async () => {
      // Arrange
      const input = {
        name: 'Test Product',
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 5,
        categoryId: 'cat-123',
      };

      const repositoryError = new Error('Database connection failed');
      mockRepository.create = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Database connection failed'
      );
    });
  });

  /**
   * Test: Business logic validation
   */
  describe('business logic', () => {
    it('should create product entity with correct initial state', async () => {
      // Arrange
      const input = {
        name: 'Business Logic Test',
        description: 'Testing business logic',
        purchasePrice: 100,
        salePrice: 150,
        stockQuantity: 50,
        categoryId: 'cat-456',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      // Verify business methods work
      expect(result.isProfitable()).toBe(true);
      expect(result.calculateProfit()).toBe(50);
      expect(result.calculateProfitMargin()).toBeCloseTo(33.33, 1);
      expect(result.hasSufficientStock(25)).toBe(true);
      expect(result.hasSufficientStock(100)).toBe(false);
    });
  });
});
