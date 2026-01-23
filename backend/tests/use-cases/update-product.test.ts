/**
 * UpdateProduct Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UpdateProductUseCase } from '@/use-cases/UpdateProduct';
import { IProductRepository } from '@/repositories/IProductRepository';
import { Product } from '@/entities/Product';

/**
 * Test suite for UpdateProduct use case
 *
 * Tests business validation and product update workflow.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('UpdateProductUseCase', () => {
  let useCase: UpdateProductUseCase;
  let mockRepository: IProductRepository;
  let existingProduct: Product;

  /**
   * Setup: Create mocked Product Repository and existing product
   */
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();

    // Create existing product
    existingProduct = Product.fromObject({
      id: 'prod-123',
      name: 'Original Product',
      description: 'Original description',
      purchasePrice: 100,
      salePrice: 150,
      stockQuantity: 50,
      categoryId: 'cat-123',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    });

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

    useCase = new UpdateProductUseCase(mockRepository);
  });

  /**
   * Test: Update product with valid data
   */
  describe('execute', () => {
    it('should update product name', async () => {
      // Arrange
      const input = {
        id: 'prod-123',
        name: 'Updated Product',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(Product);
      expect(result.name).toBe('Updated Product');
      expect(result.description).toBe('Original description'); // Unchanged
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
      expect(result.updatedAt.getTime()).toBeGreaterThanOrEqual(
        existingProduct.updatedAt.getTime()
      );
    });

    it('should update product description', async () => {
      // Arrange
      const input = {
        id: 'prod-123',
        description: 'Updated description',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(Product);
      expect(result.name).toBe('Original Product'); // Unchanged
      expect(result.description).toBe('Updated description');
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should update both name and description', async () => {
      // Arrange
      const input = {
        id: 'prod-123',
        name: 'Updated Name',
        description: 'Updated Description',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.name).toBe('Updated Name');
      expect(result.description).toBe('Updated Description');
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should update both prices', async () => {
      // Arrange
      const input = {
        id: 'prod-123',
        purchasePrice: 120,
        salePrice: 180,
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.purchasePrice).toBe(120);
      expect(result.salePrice).toBe(180);
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should update only purchase price', async () => {
      // Arrange
      const input = {
        id: 'prod-123',
        purchasePrice: 110,
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.purchasePrice).toBe(110);
      expect(result.salePrice).toBe(150); // Unchanged
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should update only sale price', async () => {
      // Arrange
      const input = {
        id: 'prod-123',
        salePrice: 175,
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.purchasePrice).toBe(100); // Unchanged
      expect(result.salePrice).toBe(175);
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should update stock quantity', async () => {
      // Arrange
      const input = {
        id: 'prod-123',
        stockQuantity: 75,
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.stockQuantity).toBe(75);
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should update multiple fields at once', async () => {
      // Arrange
      const input = {
        id: 'prod-123',
        name: 'Completely Updated',
        description: 'All new info',
        purchasePrice: 200,
        salePrice: 300,
        stockQuantity: 100,
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.name).toBe('Completely Updated');
      expect(result.description).toBe('All new info');
      expect(result.purchasePrice).toBe(200);
      expect(result.salePrice).toBe(300);
      expect(result.stockQuantity).toBe(100);
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should set description to null when explicitly provided', async () => {
      // Arrange
      const input = {
        id: 'prod-123',
        description: null,
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.description).toBeNull();
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });
  });

  /**
   * Test: Error handling
   */
  describe('error handling', () => {
    it('should throw error when product does not exist', async () => {
      // Arrange
      const input = {
        id: 'nonexistent',
        name: 'Updated Name',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        "Product with ID 'nonexistent' not found"
      );
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should reject invalid name during update', async () => {
      // Arrange
      const input = {
        id: 'prod-123',
        name: '', // Invalid
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Product name is required'
      );
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should reject invalid prices during update', async () => {
      // Arrange
      const input = {
        id: 'prod-123',
        purchasePrice: -10, // Invalid
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Purchase price must be positive'
      );
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should reject negative stock quantity', async () => {
      // Arrange
      const input = {
        id: 'prod-123',
        stockQuantity: -5, // Invalid
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Stock quantity cannot be negative'
      );
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should propagate repository errors', async () => {
      // Arrange
      const input = {
        id: 'prod-123',
        name: 'Updated Name',
      };

      const repositoryError = new Error('Database connection failed');
      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);
      mockRepository.update = vi.fn().mockRejectedValue(repositoryError);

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
    it('should update timestamps automatically', async () => {
      // Arrange
      const originalUpdatedAt = existingProduct.updatedAt;
      const input = {
        id: 'prod-123',
        name: 'Updated',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.updatedAt.getTime()).toBeGreaterThanOrEqual(
        originalUpdatedAt.getTime()
      );
    });

    it('should preserve business methods after update', async () => {
      // Arrange
      const input = {
        id: 'prod-123',
        purchasePrice: 120,
        salePrice: 180,
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingProduct);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.isProfitable()).toBe(true);
      expect(result.calculateProfit()).toBe(60);
      expect(result.calculateProfitMargin()).toBeCloseTo(33.33, 1);
    });
  });
});
