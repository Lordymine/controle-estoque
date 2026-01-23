/**
 * ListProducts Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ListProductsUseCase } from '@/use-cases/ListProducts';
import { IProductRepository } from '@/repositories/IProductRepository';
import { Product } from '@/entities/Product';

/**
 * Test suite for ListProducts use case
 *
 * Tests product listing workflow with optional filtering.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('ListProductsUseCase', () => {
  let useCase: ListProductsUseCase;
  let mockRepository: IProductRepository;
  let mockProducts: Product[];

  /**
   * Setup: Create mocked Product Repository and mock products
   */
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();

    // Create mock products
    mockProducts = [
      Product.fromObject({
        id: 'prod-1',
        name: 'Laptop',
        description: 'High-performance laptop',
        purchasePrice: 800,
        salePrice: 1200,
        stockQuantity: 10,
        categoryId: 'cat-electronics',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      }),
      Product.fromObject({
        id: 'prod-2',
        name: 'Mouse',
        description: 'Wireless mouse',
        purchasePrice: 15,
        salePrice: 25,
        stockQuantity: 50,
        categoryId: 'cat-electronics',
        createdAt: new Date('2024-01-02'),
        updatedAt: new Date('2024-01-02'),
      }),
      Product.fromObject({
        id: 'prod-3',
        name: 'Desk',
        description: 'Office desk',
        purchasePrice: 200,
        salePrice: 350,
        stockQuantity: 5,
        categoryId: 'cat-furniture',
        createdAt: new Date('2024-01-03'),
        updatedAt: new Date('2024-01-03'),
      }),
    ];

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

    useCase = new ListProductsUseCase(mockRepository);
  });

  /**
   * Test: List all products
   */
  describe('execute - list all products', () => {
    it('should return all products when no filters provided', async () => {
      // Arrange
      mockRepository.findAll = vi.fn().mockResolvedValue(mockProducts);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result).toHaveLength(3);
      expect(result).toEqual(mockProducts);
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
      expect(mockRepository.findByCategoryId).not.toHaveBeenCalled();
    });

    it('should return all products when empty object provided', async () => {
      // Arrange
      mockRepository.findAll = vi.fn().mockResolvedValue(mockProducts);

      // Act
      const result = await useCase.execute({});

      // Assert
      expect(result).toHaveLength(3);
      expect(result).toEqual(mockProducts);
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
      expect(mockRepository.findByCategoryId).not.toHaveBeenCalled();
    });

    it('should return empty array when no products exist', async () => {
      // Arrange
      mockRepository.findAll = vi.fn().mockResolvedValue([]);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });
  });

  /**
   * Test: List products by category
   */
  describe('execute - filter by category', () => {
    it('should return products in specific category', async () => {
      // Arrange
      const electronicsProducts = [mockProducts[0], mockProducts[1]];
      mockRepository.findByCategoryId = vi
        .fn()
        .mockResolvedValue(electronicsProducts);

      // Act
      const result = await useCase.execute({
        categoryId: 'cat-electronics',
      });

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Laptop');
      expect(result[1].name).toBe('Mouse');
      expect(mockRepository.findByCategoryId).toHaveBeenCalledTimes(1);
      expect(mockRepository.findByCategoryId).toHaveBeenCalledWith(
        'cat-electronics'
      );
      expect(mockRepository.findAll).not.toHaveBeenCalled();
    });

    it('should return empty array when category has no products', async () => {
      // Arrange
      mockRepository.findByCategoryId = vi.fn().mockResolvedValue([]);

      // Act
      const result = await useCase.execute({
        categoryId: 'cat-empty',
      });

      // Assert
      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
      expect(mockRepository.findByCategoryId).toHaveBeenCalledTimes(1);
    });

    it('should return single product when category has one product', async () => {
      // Arrange
      const furnitureProducts = [mockProducts[2]];
      mockRepository.findByCategoryId = vi
        .fn()
        .mockResolvedValue(furnitureProducts);

      // Act
      const result = await useCase.execute({
        categoryId: 'cat-furniture',
      });

      // Assert
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Desk');
      expect(mockRepository.findByCategoryId).toHaveBeenCalledTimes(1);
    });
  });

  /**
   * Test: Business logic
   */
  describe('business logic', () => {
    it('should return products with all business methods available', async () => {
      // Arrange
      mockRepository.findAll = vi.fn().mockResolvedValue(mockProducts);

      // Act
      const result = await useCase.execute();

      // Assert
      result.forEach((product) => {
        expect(product).toBeInstanceOf(Product);
        expect(product.isProfitable).toBeDefined();
        expect(product.calculateProfit).toBeDefined();
        expect(product.hasSufficientStock).toBeDefined();
      });
    });

    it('should preserve product properties in results', async () => {
      // Arrange
      mockRepository.findAll = vi.fn().mockResolvedValue(mockProducts);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result[0].id).toBe('prod-1');
      expect(result[0].name).toBe('Laptop');
      expect(result[0].purchasePrice).toBe(800);
      expect(result[0].salePrice).toBe(1200);
      expect(result[0].stockQuantity).toBe(10);
      expect(result[0].categoryId).toBe('cat-electronics');
    });
  });

  /**
   * Test: Error handling
   */
  describe('error handling', () => {
    it('should propagate repository errors from findAll', async () => {
      // Arrange
      const repositoryError = new Error('Database connection failed');
      mockRepository.findAll = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute()).rejects.toThrow(
        'Database connection failed'
      );
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it('should propagate repository errors from findByCategoryId', async () => {
      // Arrange
      const repositoryError = new Error('Invalid category ID');
      mockRepository.findByCategoryId = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(
        useCase.execute({ categoryId: 'cat-invalid' })
      ).rejects.toThrow('Invalid category ID');
      expect(mockRepository.findByCategoryId).toHaveBeenCalledTimes(1);
    });
  });

  /**
   * Test: Edge cases
   */
  describe('edge cases', () => {
    it('should handle undefined input parameter', async () => {
      // Arrange
      mockRepository.findAll = vi.fn().mockResolvedValue(mockProducts);

      // Act
      const result = await useCase.execute(undefined);

      // Assert
      expect(result).toHaveLength(3);
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it('should handle special characters in category ID', async () => {
      // Arrange
      mockRepository.findByCategoryId = vi.fn().mockResolvedValue([]);

      // Act
      const result = await useCase.execute({
        categoryId: 'cat-特殊-123',
      });

      // Assert
      expect(result).toEqual([]);
      expect(mockRepository.findByCategoryId).toHaveBeenCalledWith(
        'cat-特殊-123'
      );
    });
  });
});
