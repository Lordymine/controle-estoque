/**
 * DeleteProduct Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DeleteProductUseCase } from '@/use-cases/DeleteProduct';
import { IProductRepository } from '@/repositories/IProductRepository';

/**
 * Test suite for DeleteProduct use case
 *
 * Tests product deletion workflow.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('DeleteProductUseCase', () => {
  let useCase: DeleteProductUseCase;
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

    useCase = new DeleteProductUseCase(mockRepository);
  });

  /**
   * Test: Delete product by ID
   */
  describe('execute', () => {
    it('should delete product when it exists', async () => {
      // Arrange
      const productId = 'prod-123';
      mockRepository.exists = vi.fn().mockResolvedValue(true);
      mockRepository.delete = vi.fn().mockResolvedValue(undefined);

      // Act
      await useCase.execute(productId);

      // Assert
      expect(mockRepository.exists).toHaveBeenCalledTimes(1);
      expect(mockRepository.exists).toHaveBeenCalledWith(productId);
      expect(mockRepository.delete).toHaveBeenCalledTimes(1);
      expect(mockRepository.delete).toHaveBeenCalledWith(productId);
    });

    it('should throw error when product does not exist', async () => {
      // Arrange
      const productId = 'nonexistent';
      mockRepository.exists = vi.fn().mockResolvedValue(false);

      // Act & Assert
      await expect(useCase.execute(productId)).rejects.toThrow(
        "Product with ID 'nonexistent' not found"
      );
      expect(mockRepository.exists).toHaveBeenCalledTimes(1);
      expect(mockRepository.exists).toHaveBeenCalledWith(productId);
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('should propagate repository errors from exists check', async () => {
      // Arrange
      const productId = 'prod-123';
      const repositoryError = new Error('Database connection failed');
      mockRepository.exists = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(productId)).rejects.toThrow(
        'Database connection failed'
      );
      expect(mockRepository.exists).toHaveBeenCalledTimes(1);
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('should propagate repository errors from delete operation', async () => {
      // Arrange
      const productId = 'prod-123';
      const repositoryError = new Error('Foreign key constraint violation');
      mockRepository.exists = vi.fn().mockResolvedValue(true);
      mockRepository.delete = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(productId)).rejects.toThrow(
        'Foreign key constraint violation'
      );
      expect(mockRepository.exists).toHaveBeenCalledTimes(1);
      expect(mockRepository.delete).toHaveBeenCalledTimes(1);
    });
  });

  /**
   * Test: Multiple deletions
   */
  describe('multiple deletions', () => {
    it('should delete multiple products sequentially', async () => {
      // Arrange
      const productIds = ['prod-1', 'prod-2', 'prod-3'];
      mockRepository.exists = vi.fn().mockResolvedValue(true);
      mockRepository.delete = vi.fn().mockResolvedValue(undefined);

      // Act
      for (const id of productIds) {
        await useCase.execute(id);
      }

      // Assert
      expect(mockRepository.exists).toHaveBeenCalledTimes(3);
      expect(mockRepository.delete).toHaveBeenCalledTimes(3);
      productIds.forEach((id) => {
        expect(mockRepository.exists).toHaveBeenCalledWith(id);
        expect(mockRepository.delete).toHaveBeenCalledWith(id);
      });
    });
  });

  /**
   * Test: Error handling
   */
  describe('error handling', () => {
    it('should not delete product if exists check fails', async () => {
      // Arrange
      const productId = 'prod-123';
      mockRepository.exists = vi.fn().mockResolvedValue(false);

      // Act & Assert
      await expect(useCase.execute(productId)).rejects.toThrow();
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('should handle empty product ID', async () => {
      // Arrange
      const productId = '';
      mockRepository.exists = vi.fn().mockResolvedValue(false);

      // Act & Assert
      await expect(useCase.execute(productId)).rejects.toThrow(
        "Product with ID '' not found"
      );
      expect(mockRepository.exists).toHaveBeenCalledTimes(1);
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('should handle special characters in product ID', async () => {
      // Arrange
      const productId = 'prod-with-特殊-characters-123';
      mockRepository.exists = vi.fn().mockResolvedValue(true);
      mockRepository.delete = vi.fn().mockResolvedValue(undefined);

      // Act
      await useCase.execute(productId);

      // Assert
      expect(mockRepository.exists).toHaveBeenCalledWith(productId);
      expect(mockRepository.delete).toHaveBeenCalledWith(productId);
    });
  });
});
