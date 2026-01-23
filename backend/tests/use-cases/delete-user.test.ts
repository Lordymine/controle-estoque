/**
 * DeleteUser Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DeleteUserUseCase } from '@/use-cases/DeleteUser';
import { IUserRepository } from '@/repositories/IUserRepository';

/**
 * Test suite for DeleteUser use case
 *
 * Tests user deletion workflow with existence validation.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('DeleteUserUseCase', () => {
  let useCase: DeleteUserUseCase;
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

    useCase = new DeleteUserUseCase(mockRepository);
  });

  /**
   * Test: Delete user by ID
   */
  describe('execute', () => {
    it('should delete existing user', async () => {
      // Arrange
      const userId = 'user-123';
      mockRepository.exists = vi.fn().mockResolvedValue(true);
      mockRepository.delete = vi.fn().mockResolvedValue(undefined);

      // Act
      await useCase.execute(userId);

      // Assert
      expect(mockRepository.exists).toHaveBeenCalledTimes(1);
      expect(mockRepository.exists).toHaveBeenCalledWith(userId);
      expect(mockRepository.delete).toHaveBeenCalledTimes(1);
      expect(mockRepository.delete).toHaveBeenCalledWith(userId);
    });

    it('should throw error when user does not exist', async () => {
      // Arrange
      const userId = 'nonexistent';
      mockRepository.exists = vi.fn().mockResolvedValue(false);

      // Act & Assert
      await expect(useCase.execute(userId)).rejects.toThrow(
        `User with ID '${userId}' not found`
      );
      expect(mockRepository.exists).toHaveBeenCalledTimes(1);
      expect(mockRepository.exists).toHaveBeenCalledWith(userId);
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('should not call delete when user does not exist', async () => {
      // Arrange
      const userId = 'nonexistent';
      mockRepository.exists = vi.fn().mockResolvedValue(false);
      mockRepository.delete = vi.fn();

      // Act & Assert
      await expect(useCase.execute(userId)).rejects.toThrow();
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('should propagate repository errors on exists check', async () => {
      // Arrange
      const userId = 'user-123';
      const repositoryError = new Error('Database connection failed');
      mockRepository.exists = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(userId)).rejects.toThrow(
        'Database connection failed'
      );
      expect(mockRepository.exists).toHaveBeenCalledTimes(1);
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('should propagate repository errors on delete', async () => {
      // Arrange
      const userId = 'user-123';
      mockRepository.exists = vi.fn().mockResolvedValue(true);
      const repositoryError = new Error('Failed to delete user');
      mockRepository.delete = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute(userId)).rejects.toThrow(
        'Failed to delete user'
      );
      expect(mockRepository.exists).toHaveBeenCalledTimes(1);
      expect(mockRepository.delete).toHaveBeenCalledTimes(1);
    });

    /**
     * Test: Edge cases
     */
    describe('edge cases', () => {
      it('should handle empty string ID', async () => {
        // Arrange
        const userId = '';
        mockRepository.exists = vi.fn().mockResolvedValue(false);

        // Act & Assert
        await expect(useCase.execute(userId)).rejects.toThrow(
          "User with ID '' not found"
        );
        expect(mockRepository.exists).toHaveBeenCalledWith('');
      });

      it('should handle special characters in ID', async () => {
        // Arrange
        const userId = 'user-with-special-chars-123';
        mockRepository.exists = vi.fn().mockResolvedValue(true);
        mockRepository.delete = vi.fn().mockResolvedValue(undefined);

        // Act
        await useCase.execute(userId);

        // Assert
        expect(mockRepository.exists).toHaveBeenCalledWith(userId);
        expect(mockRepository.delete).toHaveBeenCalledWith(userId);
      });

      it('should handle numeric string ID', async () => {
        // Arrange
        const userId = '12345';
        mockRepository.exists = vi.fn().mockResolvedValue(true);
        mockRepository.delete = vi.fn().mockResolvedValue(undefined);

        // Act
        await useCase.execute(userId);

        // Assert
        expect(mockRepository.exists).toHaveBeenCalledWith(userId);
        expect(mockRepository.delete).toHaveBeenCalledWith(userId);
      });

      it('should handle very long ID', async () => {
        // Arrange
        const userId = 'a'.repeat(100);
        mockRepository.exists = vi.fn().mockResolvedValue(true);
        mockRepository.delete = vi.fn().mockResolvedValue(undefined);

        // Act
        await useCase.execute(userId);

        // Assert
        expect(mockRepository.exists).toHaveBeenCalledWith(userId);
        expect(mockRepository.delete).toHaveBeenCalledWith(userId);
      });
    });

    /**
     * Test: Multiple deletions
     */
    describe('multiple deletions', () => {
      it('should delete multiple users sequentially', async () => {
        // Arrange
        const userIds = ['user-1', 'user-2', 'user-3'];
        mockRepository.exists = vi.fn().mockResolvedValue(true);
        mockRepository.delete = vi.fn().mockResolvedValue(undefined);

        // Act
        for (const userId of userIds) {
          await useCase.execute(userId);
        }

        // Assert
        expect(mockRepository.exists).toHaveBeenCalledTimes(3);
        expect(mockRepository.delete).toHaveBeenCalledTimes(3);
        userIds.forEach((userId) => {
          expect(mockRepository.exists).toHaveBeenCalledWith(userId);
          expect(mockRepository.delete).toHaveBeenCalledWith(userId);
        });
      });

      it('should handle deletion of non-existent user among existing ones', async () => {
        // Arrange
        const existingUserId = 'user-1';
        const nonExistingUserId = 'user-2';

        mockRepository.exists = vi.fn((id: string) =>
          Promise.resolve(id === existingUserId)
        );
        mockRepository.delete = vi.fn().mockResolvedValue(undefined);

        // Act & Assert - Delete existing user
        await useCase.execute(existingUserId);
        expect(mockRepository.delete).toHaveBeenCalledTimes(1);

        // Act & Assert - Attempt to delete non-existing user
        await expect(useCase.execute(nonExistingUserId)).rejects.toThrow(
          `User with ID '${nonExistingUserId}' not found`
        );
        expect(mockRepository.delete).toHaveBeenCalledTimes(1); // Still called only once
      });
    });

    /**
     * Test: Repository interaction
     */
    describe('repository interaction', () => {
      it('should call exists before delete', async () => {
        // Arrange
        const userId = 'user-123';
        const callOrder: string[] = [];

        mockRepository.exists = vi
          .fn()
          .mockImplementation(async () => {
            callOrder.push('exists');
            return true;
          });
        mockRepository.delete = vi
          .fn()
          .mockImplementation(async () => {
            callOrder.push('delete');
          });

        // Act
        await useCase.execute(userId);

        // Assert
        expect(callOrder).toEqual(['exists', 'delete']);
      });

      it('should not call delete when exists returns false', async () => {
        // Arrange
        const userId = 'user-123';
        mockRepository.exists = vi.fn().mockResolvedValue(false);
        mockRepository.delete = vi.fn();

        // Act & Assert
        await expect(useCase.execute(userId)).rejects.toThrow();
        expect(mockRepository.exists).toHaveBeenCalledTimes(1);
        expect(mockRepository.delete).not.toHaveBeenCalled();
      });
    });
  });
});
