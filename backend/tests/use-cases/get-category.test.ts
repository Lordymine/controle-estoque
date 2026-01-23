/**
 * GetCategory Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GetCategoryUseCase } from '@/use-cases/GetCategory';
import { ICategoryRepository } from '@/repositories/ICategoryRepository';
import { Category } from '@/entities/Category';

/**
 * Test suite for GetCategory use case
 *
 * Tests category retrieval workflow.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('GetCategoryUseCase', () => {
  let useCase: GetCategoryUseCase;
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

    useCase = new GetCategoryUseCase(mockRepository);
  });

  /**
   * Test: Get category by ID
   */
  describe('execute', () => {
    it('should return category when it exists', async () => {
      // Arrange
      const categoryId = 'cat-123';
      const existingCategory = Category.fromObject({
        id: categoryId,
        name: 'Electronics',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingCategory);

      // Act
      const result = await useCase.execute(categoryId);

      // Assert
      expect(result).toBeInstanceOf(Category);
      expect(result?.id).toBe(categoryId);
      expect(result?.name).toBe('Electronics');
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockRepository.findById).toHaveBeenCalledWith(categoryId);
    });

    it('should return null when category does not exist', async () => {
      // Arrange
      const categoryId = 'nonexistent';
      mockRepository.findById = vi.fn().mockResolvedValue(null);

      // Act
      const result = await useCase.execute(categoryId);

      // Assert
      expect(result).toBeNull();
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockRepository.findById).toHaveBeenCalledWith(categoryId);
    });

    it('should propagate repository errors', async () => {
      // Arrange
      const categoryId = 'cat-123';
      const repositoryError = new Error('Database connection failed');
      mockRepository.findById = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(categoryId)).rejects.toThrow(
        'Database connection failed'
      );
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
    });
  });

  /**
   * Test: Business logic
   */
  describe('business logic', () => {
    it('should return category with all business methods available', async () => {
      // Arrange
      const categoryId = 'cat-business';
      const existingCategory = Category.fromObject({
        id: categoryId,
        name: 'Business Category',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingCategory);

      // Act
      const result = await useCase.execute(categoryId);

      // Assert
      expect(result).toBeInstanceOf(Category);
      expect(result?.getNormalizedName()).toBe('business category');
    });

    it('should return category with correct timestamps', async () => {
      // Arrange
      const categoryId = 'cat-timestamps';
      const createdAt = new Date('2024-01-01T00:00:00Z');
      const updatedAt = new Date('2024-01-02T00:00:00Z');
      const existingCategory = Category.fromObject({
        id: categoryId,
        name: 'Timestamp Category',
        createdAt,
        updatedAt,
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingCategory);

      // Act
      const result = await useCase.execute(categoryId);

      // Assert
      expect(result?.createdAt).toEqual(createdAt);
      expect(result?.updatedAt).toEqual(updatedAt);
    });
  });
});
