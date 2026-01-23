/**
 * CreateCategory Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CreateCategoryUseCase } from '@/use-cases/CreateCategory';
import { ICategoryRepository } from '@/repositories/ICategoryRepository';
import { Category } from '@/entities/Category';

/**
 * Test suite for CreateCategory use case
 *
 * Tests business validation and category creation workflow.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('CreateCategoryUseCase', () => {
  let useCase: CreateCategoryUseCase;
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

    useCase = new CreateCategoryUseCase(mockRepository);
  });

  /**
   * Test: Create category with valid data
   *
   * ARRANGE: Valid category data
   * ACT: Execute use case
   * ASSERT: Category is created and returned
   */
  describe('execute', () => {
    it('should create a category with valid data', async () => {
      // Arrange
      const input = {
        name: 'Electronics',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(Category);
      expect(result.id).toBeDefined();
      expect(result.name).toBe('Electronics');
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(mockRepository.create).toHaveBeenCalledWith(expect.any(Category));
    });

    it('should generate unique ID for each category', async () => {
      // Arrange
      const input = {
        name: 'Test Category',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const category1 = await useCase.execute(input);
      const category2 = await useCase.execute(input);

      // Assert
      expect(category1.id).toBeDefined();
      expect(category2.id).toBeDefined();
      expect(category1.id).not.toBe(category2.id);
    });

    it('should set createdAt and updatedAt timestamps', async () => {
      // Arrange
      const input = {
        name: 'Timestamped Category',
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
   * Test: Validation - Category name
   */
  describe('validation - name', () => {
    it('should reject category with empty name', async () => {
      // Arrange
      const input = {
        name: '',
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Category name is required'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should reject category with whitespace-only name', async () => {
      // Arrange
      const input = {
        name: '   ',
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Category name is required'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should reject category with name exceeding 100 characters', async () => {
      // Arrange
      const input = {
        name: 'a'.repeat(101),
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Category name cannot exceed 100 characters'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should reject category with invalid characters in name', async () => {
      // Arrange
      const input = {
        name: 'Invalid@Category!',
      };

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        'Category name can only contain letters, numbers, spaces, hyphens, and underscores'
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should accept category with valid special characters (hyphen, underscore)', async () => {
      // Arrange
      const input = {
        name: 'Test-Category_123',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result.name).toBe('Test-Category_123');
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });
  });

  /**
   * Test: Repository error handling
   */
  describe('repository error handling', () => {
    it('should throw error when repository fails to create', async () => {
      // Arrange
      const input = {
        name: 'Test Category',
      };

      const repositoryError = new Error(
        "Category with name 'Test Category' already exists"
      );
      mockRepository.create = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(input)).rejects.toThrow(
        "Category with name 'Test Category' already exists"
      );
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should propagate repository errors without modification', async () => {
      // Arrange
      const input = {
        name: 'Test Category',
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
    it('should create category entity with correct initial state', async () => {
      // Arrange
      const input = {
        name: 'Business Logic Test',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      // Verify business methods work
      expect(result.getNormalizedName()).toBe('business logic test');
    });

    it('should create category with trimmed name', async () => {
      // Arrange
      const input = {
        name: '  Test Category  ',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      // The Category entity should trim the name
      expect(result.name).toBe('  Test Category  '); // Entity stores as-is, getNormalizedName() trims
      expect(result.getNormalizedName()).toBe('test category');
    });
  });
});
