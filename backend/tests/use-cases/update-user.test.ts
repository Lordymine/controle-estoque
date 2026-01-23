/**
 * UpdateUser Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UpdateUserUseCase } from '@/use-cases/UpdateUser';
import { IUserRepository } from '@/repositories/IUserRepository';
import { User } from '@/entities/User';

/**
 * Test suite for UpdateUser use case
 *
 * Tests user update workflow with validation.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('UpdateUserUseCase', () => {
  let useCase: UpdateUserUseCase;
  let mockRepository: IUserRepository;
  let existingUser: User;

  /**
   * Setup: Create mocked User Repository and existing user
   */
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();

    // Create existing user for testing
    existingUser = User.fromObject({
      id: 'user-123',
      name: 'John Doe',
      email: 'john@example.com',
      role: 'user',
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
      exists: vi.fn(),
      findByEmail: vi.fn(),
    } as unknown as IUserRepository;

    useCase = new UpdateUserUseCase(mockRepository);
  });

  /**
   * Test: Update user fields
   */
  describe('execute', () => {
    it('should update user name', async () => {
      // Arrange
      const input = {
        id: 'user-123',
        name: 'John Updated',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingUser);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(User);
      expect(result.id).toBe('user-123');
      expect(result.name).toBe('John Updated');
      expect(result.email).toBe('john@example.com'); // Unchanged
      expect(result.role).toBe('user'); // Unchanged
      expect(result.createdAt).toEqual(existingUser.createdAt); // Unchanged
      expect(result.updatedAt).not.toEqual(existingUser.updatedAt); // Updated
      expect(mockRepository.findById).toHaveBeenCalledTimes(1);
      expect(mockRepository.findById).toHaveBeenCalledWith('user-123');
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should update user email', async () => {
      // Arrange
      const input = {
        id: 'user-123',
        email: 'john.updated@example.com',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingUser);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(User);
      expect(result.name).toBe('John Doe'); // Unchanged
      expect(result.email).toBe('john.updated@example.com');
      expect(result.role).toBe('user'); // Unchanged
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should update user role', async () => {
      // Arrange
      const input = {
        id: 'user-123',
        role: 'admin',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingUser);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(User);
      expect(result.name).toBe('John Doe'); // Unchanged
      expect(result.email).toBe('john@example.com'); // Unchanged
      expect(result.role).toBe('admin');
      expect(result.isAdmin()).toBe(true);
      expect(result.hasElevatedPrivileges()).toBe(true);
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should update multiple fields at once', async () => {
      // Arrange
      const input = {
        id: 'user-123',
        name: 'John Smith',
        email: 'john.smith@example.com',
        role: 'manager',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingUser);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(User);
      expect(result.name).toBe('John Smith');
      expect(result.email).toBe('john.smith@example.com');
      expect(result.role).toBe('manager');
      expect(result.isManager()).toBe(true);
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should update updatedAt timestamp', async () => {
      // Arrange
      const originalUpdatedAt = existingUser.updatedAt;
      const input = {
        id: 'user-123',
        name: 'Updated Name',
      };

      mockRepository.findById = vi.fn().mockResolvedValue(existingUser);
      mockRepository.update = vi.fn().mockResolvedValue(undefined);

      // Act
      const beforeUpdate = new Date();
      const result = await useCase.execute(input);
      const afterUpdate = new Date();

      // Assert
      expect(result.updatedAt).not.toEqual(originalUpdatedAt);
      expect(result.updatedAt.getTime()).toBeGreaterThanOrEqual(
        beforeUpdate.getTime()
      );
      expect(result.updatedAt.getTime()).toBeLessThanOrEqual(
        afterUpdate.getTime()
      );
    });

    /**
     * Test: User not found
     */
    describe('user not found', () => {
      it('should throw error when user does not exist', async () => {
        // Arrange
        const input = {
          id: 'nonexistent',
          name: 'Updated Name',
        };

        mockRepository.findById = vi.fn().mockResolvedValue(null);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow(
          "User with ID 'nonexistent' not found"
        );
        expect(mockRepository.findById).toHaveBeenCalledTimes(1);
        expect(mockRepository.update).not.toHaveBeenCalled();
      });

      it('should not call update when user not found', async () => {
        // Arrange
        const input = {
          id: 'nonexistent',
          name: 'Updated Name',
        };

        mockRepository.findById = vi.fn().mockResolvedValue(null);
        mockRepository.update = vi.fn();

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow();
        expect(mockRepository.update).not.toHaveBeenCalled();
      });
    });

    /**
     * Test: Validation - Name field
     */
    describe('name validation', () => {
      it('should reject empty name', async () => {
        // Arrange
        const input = {
          id: 'user-123',
          name: '',
        };

        mockRepository.findById = vi.fn().mockResolvedValue(existingUser);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow('User name is required');
        expect(mockRepository.update).not.toHaveBeenCalled();
      });

      it('should reject name exceeding 200 characters', async () => {
        // Arrange
        const input = {
          id: 'user-123',
          name: 'a'.repeat(201),
        };

        mockRepository.findById = vi.fn().mockResolvedValue(existingUser);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow(
          'User name cannot exceed 200 characters'
        );
        expect(mockRepository.update).not.toHaveBeenCalled();
      });

      it('should accept valid name update', async () => {
        // Arrange
        const input = {
          id: 'user-123',
          name: 'Valid Updated Name',
        };

        mockRepository.findById = vi.fn().mockResolvedValue(existingUser);
        mockRepository.update = vi.fn().mockResolvedValue(undefined);

        // Act
        const result = await useCase.execute(input);

        // Assert
        expect(result.name).toBe('Valid Updated Name');
        expect(mockRepository.update).toHaveBeenCalledTimes(1);
      });
    });

    /**
     * Test: Validation - Email field
     */
    describe('email validation', () => {
      it('should reject invalid email format', async () => {
        // Arrange
        const input = {
          id: 'user-123',
          email: 'invalidemail',
        };

        mockRepository.findById = vi.fn().mockResolvedValue(existingUser);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow('Invalid email format');
        expect(mockRepository.update).not.toHaveBeenCalled();
      });

      it('should reject email exceeding 255 characters', async () => {
        // Arrange
        const input = {
          id: 'user-123',
          email: `a${'b'.repeat(254)}@example.com`,
        };

        mockRepository.findById = vi.fn().mockResolvedValue(existingUser);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow(
          'Email cannot exceed 255 characters'
        );
        expect(mockRepository.update).not.toHaveBeenCalled();
      });

      it('should accept valid email update', async () => {
        // Arrange
        const input = {
          id: 'user-123',
          email: 'new.email@example.com',
        };

        mockRepository.findById = vi.fn().mockResolvedValue(existingUser);
        mockRepository.update = vi.fn().mockResolvedValue(undefined);

        // Act
        const result = await useCase.execute(input);

        // Assert
        expect(result.email).toBe('new.email@example.com');
        expect(mockRepository.update).toHaveBeenCalledTimes(1);
      });
    });

    /**
     * Test: Validation - Role field
     */
    describe('role validation', () => {
      it('should reject invalid role', async () => {
        // Arrange
        const input = {
          id: 'user-123',
          role: 'superadmin',
        };

        mockRepository.findById = vi.fn().mockResolvedValue(existingUser);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow('Invalid role');
        expect(mockRepository.update).not.toHaveBeenCalled();
      });

      it('should accept all valid roles', async () => {
        // Arrange
        const validRoles = ['user', 'admin', 'manager'];

        mockRepository.findById = vi.fn().mockResolvedValue(existingUser);
        mockRepository.update = vi.fn().mockResolvedValue(undefined);

        // Act & Assert
        for (const role of validRoles) {
          const input = {
            id: 'user-123',
            role,
          };

          const result = await useCase.execute(input);

          expect(result.role).toBe(role);
          mockRepository.update.mockClear();
        }
      });
    });

    /**
     * Test: Partial updates
     */
    describe('partial updates', () => {
      it('should keep original name when not provided', async () => {
        // Arrange
        const input = {
          id: 'user-123',
          role: 'admin',
        };

        mockRepository.findById = vi.fn().mockResolvedValue(existingUser);
        mockRepository.update = vi.fn().mockResolvedValue(undefined);

        // Act
        const result = await useCase.execute(input);

        // Assert
        expect(result.name).toBe('John Doe'); // Original name preserved
        expect(result.role).toBe('admin'); // New role
      });

      it('should keep original email when not provided', async () => {
        // Arrange
        const input = {
          id: 'user-123',
          name: 'New Name',
        };

        mockRepository.findById = vi.fn().mockResolvedValue(existingUser);
        mockRepository.update = vi.fn().mockResolvedValue(undefined);

        // Act
        const result = await useCase.execute(input);

        // Assert
        expect(result.name).toBe('New Name'); // New name
        expect(result.email).toBe('john@example.com'); // Original email preserved
      });

      it('should keep original role when not provided', async () => {
        // Arrange
        const input = {
          id: 'user-123',
          email: 'newemail@example.com',
        };

        mockRepository.findById = vi.fn().mockResolvedValue(existingUser);
        mockRepository.update = vi.fn().mockResolvedValue(undefined);

        // Act
        const result = await useCase.execute(input);

        // Assert
        expect(result.email).toBe('newemail@example.com'); // New email
        expect(result.role).toBe('user'); // Original role preserved
      });
    });

    /**
     * Test: Repository error handling
     */
    describe('repository error handling', () => {
      it('should propagate repository errors on update', async () => {
        // Arrange
        const input = {
          id: 'user-123',
          name: 'Updated Name',
        };

        mockRepository.findById = vi.fn().mockResolvedValue(existingUser);
        const repositoryError = new Error('Database connection failed');
        mockRepository.update = vi.fn().mockRejectedValue(repositoryError);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow(
          'Database connection failed'
        );
        expect(mockRepository.update).toHaveBeenCalledTimes(1);
      });

      it('should propagate repository errors on findById', async () => {
        // Arrange
        const input = {
          id: 'user-123',
          name: 'Updated Name',
        };

        const repositoryError = new Error('Database connection failed');
        mockRepository.findById = vi.fn().mockRejectedValue(repositoryError);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow(
          'Database connection failed'
        );
        expect(mockRepository.update).not.toHaveBeenCalled();
      });
    });
  });
});
