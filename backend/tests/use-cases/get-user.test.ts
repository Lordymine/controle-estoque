/**
 * GetUser Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GetUserUseCase } from '@/use-cases/GetUser';
import { IUserRepository } from '@/repositories/IUserRepository';
import { User } from '@/entities/User';

/**
 * Test suite for GetUser use case
 *
 * Tests user retrieval workflow.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('GetUserUseCase', () => {
  let useCase: GetUserUseCase;
  let mockRepository: IUserRepository;

  /**
   * Setup: Create mocked User Repository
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
      findByEmail: vi.fn(),
    } as unknown as IUserRepository;

    useCase = new GetUserUseCase(mockRepository);
  });

  /**
   * Test: Get user by ID
   */
  describe('execute', () => {
    it('should return user when it exists', async () => {
      // Arrange
      const userId = 'user-123';
      const existingUser = User.fromObject({
        id: userId,
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingUser);

      // Act
      const result = await useCase.execute(userId);

      // Assert
      expect(result).toBeInstanceOf(User);
      expect(result?.id).toBe(userId);
      expect(result?.name).toBe('John Doe');
      expect(result?.email).toBe('john@example.com');
      expect(result?.role).toBe('user');
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockRepository.findById).toHaveBeenCalledWith(userId);
    });

    it('should return null when user does not exist', async () => {
      // Arrange
      const userId = 'nonexistent';
      mockRepository.findById = vi.fn().mockResolvedValue(null);

      // Act
      const result = await useCase.execute(userId);

      // Assert
      expect(result).toBeNull();
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockRepository.findById).toHaveBeenCalledWith(userId);
    });

    it('should propagate repository errors', async () => {
      // Arrange
      const userId = 'user-123';
      const repositoryError = new Error('Database connection failed');
      mockRepository.findById = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(userId)).rejects.toThrow(
        'Database connection failed'
      );
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
    });

    it('should handle different user roles', async () => {
      // Arrange
      const roles = ['user', 'admin', 'manager'];

      for (const role of roles) {
        const userId = `user-${role}`;
        const existingUser = User.fromObject({
          id: userId,
          name: `${role.charAt(0).toUpperCase() + role.slice(1)} User`,
          email: `${role}@example.com`,
          role,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        mockRepository.findById = vi.fn().mockResolvedValue(existingUser);

        // Act
        const result = await useCase.execute(userId);

        // Assert
        expect(result).toBeInstanceOf(User);
        expect(result?.role).toBe(role);
        expect(mockRepository.findById).toHaveBeenCalledWith(userId);
        mockRepository.findById.mockClear();
      }
    });
  });

  /**
   * Test: Business logic
   */
  describe('business logic', () => {
    it('should return user with all business methods available', async () => {
      // Arrange
      const userId = 'user-business';
      const existingUser = User.fromObject({
        id: userId,
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingUser);

      // Act
      const result = await useCase.execute(userId);

      // Assert
      expect(result).toBeInstanceOf(User);
      expect(result?.isAdmin()).toBe(true);
      expect(result?.isManager()).toBe(false);
      expect(result?.hasElevatedPrivileges()).toBe(true);
      expect(result?.getNormalizedEmail()).toBe('admin@example.com');
    });

    it('should return user with manager privileges', async () => {
      // Arrange
      const userId = 'user-manager';
      const existingUser = User.fromObject({
        id: userId,
        name: 'Manager User',
        email: 'manager@example.com',
        role: 'manager',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingUser);

      // Act
      const result = await useCase.execute(userId);

      // Assert
      expect(result).toBeInstanceOf(User);
      expect(result?.isAdmin()).toBe(false);
      expect(result?.isManager()).toBe(true);
      expect(result?.hasElevatedPrivileges()).toBe(true);
    });

    it('should return regular user without elevated privileges', async () => {
      // Arrange
      const userId = 'user-regular';
      const existingUser = User.fromObject({
        id: userId,
        name: 'Regular User',
        email: 'user@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingUser);

      // Act
      const result = await useCase.execute(userId);

      // Assert
      expect(result).toBeInstanceOf(User);
      expect(result?.isAdmin()).toBe(false);
      expect(result?.isManager()).toBe(false);
      expect(result?.hasElevatedPrivileges()).toBe(false);
    });
  });

  /**
   * Test: Edge cases
   */
  describe('edge cases', () => {
    it('should handle empty string ID', async () => {
      // Arrange
      const userId = '';
      mockRepository.findById = vi.fn().mockResolvedValue(null);

      // Act
      const result = await useCase.execute(userId);

      // Assert
      expect(result).toBeNull();
      expect(mockRepository.findById).toHaveBeenCalledWith('');
    });

    it('should handle special characters in ID', async () => {
      // Arrange
      const userId = 'user-with-special-chars-123';
      const existingUser = User.fromObject({
        id: userId,
        name: 'Special User',
        email: 'special@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockRepository.findById = vi.fn().mockResolvedValue(existingUser);

      // Act
      const result = await useCase.execute(userId);

      // Assert
      expect(result).toBeInstanceOf(User);
      expect(result?.id).toBe(userId);
      expect(mockRepository.findById).toHaveBeenCalledWith(userId);
    });
  });
});
