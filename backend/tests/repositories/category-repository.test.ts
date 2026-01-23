/**
 * Category Repository Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PrismaClient, Prisma } from '@prisma/client';
import { ICategoryRepository } from '@/repositories/ICategoryRepository';
import { PrismaCategoryRepository } from '@/repositories/PrismaCategoryRepository';
import { Category } from '@/entities/Category';

/**
 * Test suite for Category repository
 *
 * Tests CRUD operations with mocked Prisma Client for fast, isolated tests.
 */
describe('PrismaCategoryRepository', () => {
  let repository: ICategoryRepository;
  let mockPrisma: any;
  let mockCategory: any;

  /**
   * Setup: Create mocked Prisma Client
   * Uses vi.mock() for fast, isolated unit tests
   */
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();

    // Create mock for Category Prisma model
    mockCategory = {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    };

    // Create mock Prisma Client
    mockPrisma = {
      category: mockCategory,
    };

    repository = new PrismaCategoryRepository(mockPrisma as PrismaClient);
  });

  /**
   * Test: Create a new category
   *
   * ARRANGE: Create a category entity
   * ACT: Save category via repository
   * ASSERT: Category is saved with correct data
   */
  describe('create', () => {
    it('should create a new category with valid data', async () => {
      // Arrange
      const categoryData = {
        id: 'cat-123',
        name: 'Electronics',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const category = Category.fromObject(categoryData);

      // Act
      await repository.create(category);

      // Assert
      expect(mockCategory.create).toHaveBeenCalledTimes(1);
      expect(mockCategory.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          id: 'cat-123',
          name: 'Electronics',
        }),
      });
    });

    it('should throw error when Prisma unique constraint violated', async () => {
      // Arrange
      const categoryData = {
        id: 'cat-123',
        name: 'Electronics',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const category = Category.fromObject(categoryData);

      // Mock Prisma error for unique constraint violation
      const prismaError = {
        code: 'P2002',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockCategory.create.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.create(category)).rejects.toThrow(
        'A category with this name already exists'
      );
    });
  });

  /**
   * Test: Find category by ID
   *
   * ARRANGE: Mock Prisma to return a category
   * ACT: Retrieve category by ID
   * ASSERT: Returns category entity
   */
  describe('findById', () => {
    it('should return category when found', async () => {
      // Arrange
      const mockCategoryModel = {
        id: 'cat-123',
        name: 'Electronics',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockCategory.findUnique.mockResolvedValue(mockCategoryModel);

      // Act
      const category = await repository.findById('cat-123');

      // Assert
      expect(category).toBeInstanceOf(Category);
      expect(category?.id).toBe('cat-123');
      expect(category?.name).toBe('Electronics');
      expect(mockCategory.findUnique).toHaveBeenCalledWith({
        where: { id: 'cat-123' },
      });
    });

    it('should return null when category not found', async () => {
      // Arrange
      mockCategory.findUnique.mockResolvedValue(null);

      // Act
      const category = await repository.findById('non-existent-id');

      // Assert
      expect(category).toBeNull();
      expect(mockCategory.findUnique).toHaveBeenCalledWith({
        where: { id: 'non-existent-id' },
      });
    });
  });

  /**
   * Test: Find all categories
   *
   * ARRANGE: Mock Prisma to return multiple categories
   * ACT: Retrieve all categories
   * ASSERT: Returns array of category entities
   */
  describe('findAll', () => {
    it('should return all categories', async () => {
      // Arrange
      const mockCategories = [
        {
          id: 'cat-1',
          name: 'Electronics',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'cat-2',
          name: 'Clothing',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      mockCategory.findMany.mockResolvedValue(mockCategories);

      // Act
      const categories = await repository.findAll();

      // Assert
      expect(categories).toHaveLength(2);
      expect(categories[0]).toBeInstanceOf(Category);
      expect(categories[1]).toBeInstanceOf(Category);
      expect(categories[0].name).toBe('Electronics');
      expect(categories[1].name).toBe('Clothing');
      expect(mockCategory.findMany).toHaveBeenCalled();
    });

    it('should return empty array when no categories exist', async () => {
      // Arrange
      mockCategory.findMany.mockResolvedValue([]);

      // Act
      const categories = await repository.findAll();

      // Assert
      expect(categories).toEqual([]);
      expect(mockCategory.findMany).toHaveBeenCalled();
    });
  });

  /**
   * Test: Update existing category
   *
   * ARRANGE: Mock Prisma update
   * ACT: Update category with new name
   * ASSERT: Category is updated with new data
   */
  describe('update', () => {
    it('should update an existing category', async () => {
      // Arrange
      const updatedCategory = Category.fromObject({
        id: 'cat-123',
        name: 'Updated Electronics',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockCategory.update.mockResolvedValue({});

      // Act
      await repository.update(updatedCategory);

      // Assert
      expect(mockCategory.update).toHaveBeenCalledTimes(1);
      expect(mockCategory.update).toHaveBeenCalledWith({
        where: { id: 'cat-123' },
        data: expect.objectContaining({
          name: 'Updated Electronics',
        }),
      });
    });

    it('should throw error when updating non-existent category', async () => {
      // Arrange
      const category = Category.fromObject({
        id: 'non-existent-id',
        name: 'Test',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const prismaError = {
        code: 'P2025',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockCategory.update.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.update(category)).rejects.toThrow(
        "Category with ID 'non-existent-id' not found"
      );
    });

    it('should throw error when unique constraint violated during update', async () => {
      // Arrange
      const category = Category.fromObject({
        id: 'cat-123',
        name: 'Duplicate Name',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const prismaError = {
        code: 'P2002',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockCategory.update.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.update(category)).rejects.toThrow(
        'A category with this name already exists'
      );
    });
  });

  /**
   * Test: Delete category
   *
   * ARRANGE: Mock Prisma delete
   * ACT: Delete category by ID
   * ASSERT: Category delete method is called
   */
  describe('delete', () => {
    it('should delete an existing category', async () => {
      // Arrange
      mockCategory.delete.mockResolvedValue({});

      // Act
      await repository.delete('cat-123');

      // Assert
      expect(mockCategory.delete).toHaveBeenCalledTimes(1);
      expect(mockCategory.delete).toHaveBeenCalledWith({
        where: { id: 'cat-123' },
      });
    });

    it('should throw error when deleting non-existent category', async () => {
      // Arrange
      const prismaError = {
        code: 'P2025',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockCategory.delete.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.delete('non-existent-id')).rejects.toThrow(
        "Category with ID 'non-existent-id' not found"
      );
    });

    it('should throw error when foreign key constraint violated (category has products)', async () => {
      // Arrange
      const prismaError = {
        code: 'P2003',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockCategory.delete.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.delete('cat-123')).rejects.toThrow(
        'Cannot delete category with associated products'
      );
    });
  });

  /**
   * Test: Check if category exists
   *
   * ARRANGE: Mock Prisma count
   * ACT: Check existence by ID
   * ASSERT: Returns boolean indicating existence
   */
  describe('exists', () => {
    it('should return true when category exists', async () => {
      // Arrange
      mockCategory.count.mockResolvedValue(1);

      // Act
      const exists = await repository.exists('cat-123');

      // Assert
      expect(exists).toBe(true);
      expect(mockCategory.count).toHaveBeenCalledWith({
        where: { id: 'cat-123' },
      });
    });

    it('should return false when category does not exist', async () => {
      // Arrange
      mockCategory.count.mockResolvedValue(0);

      // Act
      const exists = await repository.exists('non-existent-id');

      // Assert
      expect(exists).toBe(false);
      expect(mockCategory.count).toHaveBeenCalledWith({
        where: { id: 'non-existent-id' },
      });
    });
  });

  /**
   * Test: Find category by name
   *
   * ARRANGE: Mock Prisma to return a category
   * ACT: Retrieve category by name
   * ASSERT: Returns category entity
   */
  describe('findByName', () => {
    it('should return category when found by name', async () => {
      // Arrange
      const mockCategoryModel = {
        id: 'cat-123',
        name: 'Electronics',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockCategory.findFirst.mockResolvedValue(mockCategoryModel);

      // Act
      const category = await repository.findByName('Electronics');

      // Assert
      expect(category).toBeInstanceOf(Category);
      expect(category?.id).toBe('cat-123');
      expect(category?.name).toBe('Electronics');
      expect(mockCategory.findFirst).toHaveBeenCalledWith({
        where: { name: 'Electronics' },
      });
    });

    it('should return null when category name not found', async () => {
      // Arrange
      mockCategory.findFirst.mockResolvedValue(null);

      // Act
      const category = await repository.findByName('Non-existent');

      // Assert
      expect(category).toBeNull();
      expect(mockCategory.findFirst).toHaveBeenCalledWith({
        where: { name: 'Non-existent' },
      });
    });
  });
});
