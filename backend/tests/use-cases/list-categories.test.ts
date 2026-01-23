/**
 * ListCategories Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ListCategoriesUseCase } from '@/use-cases/ListCategories';
import { ICategoryRepository } from '@/repositories/ICategoryRepository';
import { Category } from '@/entities/Category';

/**
 * Test suite for ListCategories use case
 *
 * Tests category listing workflow.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('ListCategoriesUseCase', () => {
  let useCase: ListCategoriesUseCase;
  let mockRepository: ICategoryRepository;

  /**
   * Setup: Create mocked Category Repository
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
      exists: vi.fn(),
      findByName: vi.fn(),
    } as unknown as ICategoryRepository;

    useCase = new ListCategoriesUseCase(mockRepository);
  });

  /**
   * Test: List all categories
   */
  describe('execute', () => {
    it('should return all categories', async () => {
      // Arrange
      const categories = [
        Category.fromObject({
          id: 'cat-1',
          name: 'Electronics',
          createdAt: new Date('2024-01-01T00:00:00Z'),
          updatedAt: new Date('2024-01-01T00:00:00Z'),
        }),
        Category.fromObject({
          id: 'cat-2',
          name: 'Clothing',
          createdAt: new Date('2024-01-02T00:00:00Z'),
          updatedAt: new Date('2024-01-02T00:00:00Z'),
        }),
        Category.fromObject({
          id: 'cat-3',
          name: 'Books',
          createdAt: new Date('2024-01-03T00:00:00Z'),
          updatedAt: new Date('2024-01-03T00:00:00Z'),
        }),
      ];

      mockRepository.findAll = vi.fn().mockResolvedValue(categories);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(3);
      expect(result[0]).toBeInstanceOf(Category);
      expect(result[0].name).toBe('Electronics');
      expect(result[1].name).toBe('Clothing');
      expect(result[2].name).toBe('Books');
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return empty array when no categories exist', async () => {
      // Arrange
      mockRepository.findAll = vi.fn().mockResolvedValue([]);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(0);
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it('should propagate repository errors', async () => {
      // Arrange
      const repositoryError = new Error('Database connection failed');
      mockRepository.findAll = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute()).rejects.toThrow(
        'Database connection failed'
      );
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });
  });

  /**
   * Test: Business logic
   */
  describe('business logic', () => {
    it('should return categories with all business methods available', async () => {
      // Arrange
      const categories = [
        Category.fromObject({
          id: 'cat-1',
          name: 'Electronics',
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
        Category.fromObject({
          id: 'cat-2',
          name: 'Clothing',
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ];

      mockRepository.findAll = vi.fn().mockResolvedValue(categories);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result[0].getNormalizedName()).toBe('electronics');
      expect(result[1].getNormalizedName()).toBe('clothing');
    });

    it('should return categories in the order provided by repository', async () => {
      // Arrange
      const categories = [
        Category.fromObject({
          id: 'cat-3',
          name: 'Zebra',
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
        Category.fromObject({
          id: 'cat-1',
          name: 'Apple',
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
        Category.fromObject({
          id: 'cat-2',
          name: 'Mango',
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ];

      mockRepository.findAll = vi.fn().mockResolvedValue(categories);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result[0].name).toBe('Zebra');
      expect(result[1].name).toBe('Apple');
      expect(result[2].name).toBe('Mango');
    });

    it('should return categories with correct timestamps', async () => {
      // Arrange
      const createdAt = new Date('2024-01-01T00:00:00Z');
      const updatedAt = new Date('2024-01-02T00:00:00Z');
      const categories = [
        Category.fromObject({
          id: 'cat-1',
          name: 'Test Category',
          createdAt,
          updatedAt,
        }),
      ];

      mockRepository.findAll = vi.fn().mockResolvedValue(categories);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result[0].createdAt).toEqual(createdAt);
      expect(result[0].updatedAt).toEqual(updatedAt);
    });
  });
});
