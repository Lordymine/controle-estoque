/**
 * UpdateCategory Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UpdateCategoryUseCase } from '@/use-cases/UpdateCategory';
import { ICategoryRepository } from '@/repositories/ICategoryRepository';
import { Category } from '@/entities/Category';

/**
 * Test suite for UpdateCategory use case
 *
 * Tests category update workflow with validation.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('UpdateCategoryUseCase', () => {
  let useCase: UpdateCategoryUseCase;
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

    useCase = new UpdateCategoryUseCase(mockRepository);
  });

  /**
   * Test: Update category with valid data
   */
  describe('execute', () => {
    it('should update category name with valid data', async () => {
      // Arrange
      const existingCategory = Category.fromObject({
        id: 'cat-123',
        name: 'Old Name',
        createdAt: new Date('2024-01-01T00:00:00Z'),
        updatedAt: new Date('2024-01-01T00:00:00Z'),
      });

      const input = {
        id: 'cat-123',
        name: 'New Name',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingCategory);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(Category);
      expect(result.id).toBe('cat-123');
      expect(result.name).toBe('New Name');
      expect(result.createdAt).toEqual(existingCategory.createdAt);
      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(result.updatedAt.getTime()).toBeGreaterThan(
        existingCategory.updatedAt.getTime()
      );
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should throw error when category does not exist', async () => {
      // Arrange
      const input = {
        id: 'nonexistent',
        name: 'Updated Name',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        "Category with ID 'nonexistent' not found"
      );
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should update updatedAt timestamp', async () => {
      // Arrange
      const oldUpdatedAt = new Date('2024-01-01T00:00:00Z');
      const existingCategory = Category.fromObject({
        id: 'cat-123',
        name: 'Old Name',
        createdAt: new Date('2024-01-01T00:00:00Z'),
        updatedAt: oldUpdatedAt,
      });

      const input = {
        id: 'cat-123',
        name: 'Updated Name',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingCategory);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(result.updatedAt.getTime()).toBeGreaterThan(oldUpdatedAt.getTime());
    });

    it('should preserve original createdAt timestamp', async () => {
      // Arrange
      const originalCreatedAt = new Date('2024-01-01T00:00:00Z');
      const existingCategory = Category.fromObject({
        id: 'cat-123',
        name: 'Old Name',
        createdAt: originalCreatedAt,
        updatedAt: new Date('2024-01-01T00:00:00Z'),
      });

      const input = {
        id: 'cat-123',
        name: 'Updated Name',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingCategory);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.createdAt).toEqual(originalCreatedAt);
    });
  });

  /**
   * Test: Validation - Category name
   */
  describe('validation - name', () => {
    it('should reject category with empty name', async () => {
      // Arrange
      const existingCategory = Category.fromObject({
        id: 'cat-123',
        name: 'Old Name',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const input = {
        id: 'cat-123',
        name: '',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingCategory);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Category name is required'
      );
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should reject category with whitespace-only name', async () => {
      // Arrange
      const existingCategory = Category.fromObject({
        id: 'cat-123',
        name: 'Old Name',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const input = {
        id: 'cat-123',
        name: '   ',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingCategory);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Category name is required'
      );
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should reject category with name exceeding 100 characters', async () => {
      // Arrange
      const existingCategory = Category.fromObject({
        id: 'cat-123',
        name: 'Old Name',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const input = {
        id: 'cat-123',
        name: 'a'.repeat(101),
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingCategory);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Category name cannot exceed 100 characters'
      );
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should reject category with invalid characters in name', async () => {
      // Arrange
      const existingCategory = Category.fromObject({
        id: 'cat-123',
        name: 'Old Name',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const input = {
        id: 'cat-123',
        name: 'Invalid@Category!',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingCategory);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Category name can only contain letters, numbers, spaces, hyphens, and underscores'
      );
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('should accept category with valid special characters (hyphen, underscore)', async () => {
      // Arrange
      const existingCategory = Category.fromObject({
        id: 'cat-123',
        name: 'Old Name',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const input = {
        id: 'cat-123',
        name: 'Test-Category_123',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingCategory);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.name).toBe('Test-Category_123');
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });
  });

  /**
   * Test: Repository error handling
   */
  describe('repository error handling', () => {
    it('should throw error when repository fails to update', async () => {
      // Arrange
      const existingCategory = Category.fromObject({
        id: 'cat-123',
        name: 'Old Name',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const input = {
        id: 'cat-123',
        name: 'Updated Name',
      };

      const repositoryError = new Error(
        "Category with name 'Updated Name' already exists"
      );
      mockRepository.findById = vi.fn().mockResolvedValue(existingCategory);
      mockRepository.update = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        "Category with name 'Updated Name' already exists"
      );
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should propagate repository errors without modification', async () => {
      // Arrange
      const existingCategory = Category.fromObject({
        id: 'cat-123',
        name: 'Old Name',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const input = {
        id: 'cat-123',
        name: 'Updated Name',
      };

      const repositoryError = new Error('Database connection failed');
      mockRepository.findById = vi.fn().mockResolvedValue(existingCategory);
      mockRepository.update = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Database connection failed'
      );
    });
  });

  /**
   * Test: Business logic
   */
  describe('business logic', () => {
    it('should update category with correct business methods', async () => {
      // Arrange
      const existingCategory = Category.fromObject({
        id: 'cat-123',
        name: 'Old Name',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const input = {
        id: 'cat-123',
        name: 'Business Category',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingCategory);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.getNormalizedName()).toBe('business category');
    });
  });
});
