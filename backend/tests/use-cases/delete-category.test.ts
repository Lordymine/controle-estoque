/**
 * DeleteCategory Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DeleteCategoryUseCase } from '@/use-cases/DeleteCategory';
import { ICategoryRepository } from '@/repositories/ICategoryRepository';

/**
 * Test suite for DeleteCategory use case
 *
 * Tests category deletion workflow.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('DeleteCategoryUseCase', () => {
  let useCase: DeleteCategoryUseCase;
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

    useCase = new DeleteCategoryUseCase(mockRepository);
  });

  /**
   * Test: Delete category by ID
   */
  describe('execute', () => {
    it('should delete category when it exists', async () => {
      // Arrange
      const categoryId = 'cat-123';
      mockRepository.exists = vi.fn().mockResolvedValue(true);
      mockRepository.delete = vi.fn().mockResolvedValue(undefined);

      // Act
      await useCase.execute(categoryId);

      // Assert
      expect(mockRepository.exists).toHaveBeenCalledTimes(1);
      expect(mockRepository.exists).toHaveBeenCalledWith(categoryId);
      expect(mockRepository.delete).toHaveBeenCalledTimes(1);
      expect(mockRepository.delete).toHaveBeenCalledWith(categoryId);
    });

    it('should throw error when category does not exist', async () => {
      // Arrange
      const categoryId = 'nonexistent';
      mockRepository.exists = vi.fn().mockResolvedValue(false);

      // Act & Assert
      await expect(useCase.execute(categoryId)).rejects.toThrow(
        "Category with ID 'nonexistent' not found"
      );
      expect(mockRepository.exists).toHaveBeenCalledTimes(1);
      expect(mockRepository.exists).toHaveBeenCalledWith(categoryId);
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('should propagate repository errors from exists', async () => {
      // Arrange
      const categoryId = 'cat-123';
      const repositoryError = new Error('Database connection failed');
      mockRepository.exists = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(categoryId)).rejects.toThrow(
        'Database connection failed'
      );
      expect(mockRepository.exists).toHaveBeenCalledTimes(1);
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('should propagate repository errors from delete', async () => {
      // Arrange
      const categoryId = 'cat-123';
      const repositoryError = new Error('Foreign key constraint violated');
      mockRepository.exists = vi.fn().mockResolvedValue(true);
      mockRepository.delete = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(categoryId)).rejects.toThrow(
        'Foreign key constraint violated'
      );
      expect(mockRepository.exists).toHaveBeenCalledTimes(1);
      expect(mockRepository.delete).toHaveBeenCalledTimes(1);
    });

    it('should handle deletion of category with products gracefully', async () => {
      // Arrange
      const categoryId = 'cat-123';
      mockRepository.exists = vi.fn().mockResolvedValue(true);
      mockRepository.delete = vi
        .fn()
        .mockRejectedValue(
          new Error('Cannot delete category with existing products')
        );

      // Act & Assert
      await expect(useCase.execute(categoryId)).rejects.toThrow(
        'Cannot delete category with existing products'
      );
      expect(mockRepository.exists).toHaveBeenCalledTimes(1);
      expect(mockRepository.delete).toHaveBeenCalledTimes(1);
    });
  });

  /**
   * Test: Business logic
   */
  describe('business logic', () => {
    it('should verify existence before deletion', async () => {
      // Arrange
      const categoryId = 'cat-verify';
      mockRepository.exists = vi.fn().mockResolvedValue(true);
      mockRepository.delete = vi.fn().mockResolvedValue(undefined);

      // Act
      await useCase.execute(categoryId);

      // Assert
      expect(mockRepository.exists).toHaveBeenCalledWith(categoryId);
      expect(mockRepository.delete).toHaveBeenCalledWith(categoryId);
    });
  });
});
