/**
 * GetProduct Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GetProductUseCase } from '@/use-cases/GetProduct';
import { IProductRepository } from '@/repositories/IProductRepository';
import { Product } from '@/entities/Product';

/**
 * Test suite for GetProduct use case
 *
 * Tests product retrieval workflow.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('GetProductUseCase', () => {
  let useCase: GetProductUseCase;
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

    useCase = new GetProductUseCase(mockRepository);
  });

  /**
   * Test: Get product by ID
   */
  describe('execute', () => {
    it('should return product when it exists', async () => {
      // Arrange
      const productId = 'prod-123';
      const existingProduct = Product.fromObject({
        id: productId,
        name: 'Test Product',
        description: 'Test description',
        purchasePrice: 10.5,
        salePrice: 15.99,
        stockQuantity: 100,
        categoryId: 'cat-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);

      // Act
      const result = await useCase.execute(productId);

      // Assert
      expect(result).toBeInstanceOf(Product);
      expect(result?.id).toBe(productId);
      expect(result?.name).toBe('Test Product');
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockRepository.findById).toHaveBeenCalledWith(productId);
    });

    it('should return null when product does not exist', async () => {
      // Arrange
      const productId = 'nonexistent';
      mockRepository.findById = vi.fn().mockResolvedValue(null);

      // Act
      const result = await useCase.execute(productId);

      // Assert
      expect(result).toBeNull();
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockRepository.findById).toHaveBeenCalledWith(productId);
    });

    it('should propagate repository errors', async () => {
      // Arrange
      const productId = 'prod-123';
      const repositoryError = new Error('Database connection failed');
      mockRepository.findById = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(productId)).rejects.toThrow(
        'Database connection failed'
      );
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
    });
  });

  /**
   * Test: Business logic
   */
  describe('business logic', () => {
    it('should return product with all business methods available', async () => {
      // Arrange
      const productId = 'prod-business';
      const existingProduct = Product.fromObject({
        id: productId,
        name: 'Business Product',
        description: 'Business description',
        purchasePrice: 100,
        salePrice: 150,
        stockQuantity: 50,
        categoryId: 'cat-456',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);

      // Act
      const result = await useCase.execute(productId);

      // Assert
      expect(result).toBeInstanceOf(Product);
      expect(result?.isProfitable()).toBe(true);
      expect(result?.calculateProfit()).toBe(50);
      expect(result?.calculateProfitMargin()).toBeCloseTo(33.33, 1);
      expect(result?.hasSufficientStock(25)).toBe(true);
    });
  });
});
