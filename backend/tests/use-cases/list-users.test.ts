/**
 * ListUsers Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ListUsersUseCase } from '@/use-cases/ListUsers';
import { IUserRepository } from '@/repositories/IUserRepository';
import { User } from '@/entities/User';

/**
 * Test suite for ListUsers use case
 *
 * Tests user listing workflow.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('ListUsersUseCase', () => {
  let useCase: ListUsersUseCase;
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

    useCase = new ListUsersUseCase(mockRepository);
  });

  /**
   * Test: List users
   */
  describe('execute', () => {
    it('should return empty array when no users exist', async () => {
      // Arrange
      mockRepository.findAll = vi.fn().mockResolvedValue([]);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result).toEqual([]);
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(0);
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return array of users', async () => {
      // Arrange
      const users = [
        User.fromObject({
          id: 'user-1',
          name: 'John Doe',
          email: 'john@example.com',
          role: 'user',
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
        User.fromObject({
          id: 'user-2',
          name: 'Jane Smith',
          email: 'jane@example.com',
          role: 'admin',
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ];

      mockRepository.findAll = vi.fn().mockResolvedValue(users);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(User);
      expect(result[1]).toBeInstanceOf(User);
      expect(result[0].id).toBe('user-1');
      expect(result[1].id).toBe('user-2');
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return single user in array', async () => {
      // Arrange
      const users = [
        User.fromObject({
          id: 'user-1',
          name: 'Single User',
          email: 'single@example.com',
          role: 'user',
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ];

      mockRepository.findAll = vi.fn().mockResolvedValue(users);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Single User');
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return all users regardless of role', async () => {
      // Arrange
      const users = [
        User.fromObject({
          id: 'user-1',
          name: 'Regular User',
          email: 'user@example.com',
          role: 'user',
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
        User.fromObject({
          id: 'user-2',
          name: 'Admin User',
          email: 'admin@example.com',
          role: 'admin',
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
        User.fromObject({
          id: 'user-3',
          name: 'Manager User',
          email: 'manager@example.com',
          role: 'manager',
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ];

      mockRepository.findAll = vi.fn().mockResolvedValue(users);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(result).toHaveLength(3);
      expect(result.some((u) => u.role === 'user')).toBe(true);
      expect(result.some((u) => u.role === 'admin')).toBe(true);
      expect(result.some((u) => u.role === 'manager')).toBe(true);
    });

    it('should propagate repository errors', async () => {
      // Arrange
      const repositoryError = new Error('Database connection failed');
      mockRepository.findAll = vi.fn().mockRejectedValue(repositoryError);

      // Act & Assert
      await expect(useCase.execute()).rejects.toThrow('Database connection failed');
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });

    /**
     * Test: Business logic
     */
    describe('business logic', () => {
      it('should return users with all business methods available', async () => {
        // Arrange
        const users = [
          User.fromObject({
            id: 'user-1',
            name: 'Admin User',
            email: 'admin@example.com',
            role: 'admin',
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
          User.fromObject({
            id: 'user-2',
            name: 'Manager User',
            email: 'manager@example.com',
            role: 'manager',
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
          User.fromObject({
            id: 'user-3',
            name: 'Regular User',
            email: 'user@example.com',
            role: 'user',
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
        ];

        mockRepository.findAll = vi.fn().mockResolvedValue(users);

        // Act
        const result = await useCase.execute();

        // Assert
        expect(result[0].isAdmin()).toBe(true);
        expect(result[1].isManager()).toBe(true);
        expect(result[2].hasElevatedPrivileges()).toBe(false);
        expect(result[0].getNormalizedEmail()).toBe('admin@example.com'.toLowerCase());
      });
    });

    /**
     * Test: Large datasets
     */
    describe('large datasets', () => {
      it('should handle large number of users', async () => {
        // Arrange
        const users: User[] = [];
        for (let i = 1; i <= 100; i++) {
          users.push(
            User.fromObject({
              id: `user-${i}`,
              name: `User ${i}`,
              email: `user${i}@example.com`,
              role: 'user',
              createdAt: new Date(),
              updatedAt: new Date(),
            })
          );
        }

        mockRepository.findAll = vi.fn().mockResolvedValue(users);

        // Act
        const result = await useCase.execute();

        // Assert
        expect(result).toHaveLength(100);
        expect(result[0].id).toBe('user-1');
        expect(result[99].id).toBe('user-100');
      });

      it('should preserve order from repository', async () => {
        // Arrange
        const users = [
          User.fromObject({
            id: 'user-3',
            name: 'Third User',
            email: 'third@example.com',
            role: 'user',
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
          User.fromObject({
            id: 'user-1',
            name: 'First User',
            email: 'first@example.com',
            role: 'user',
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
          User.fromObject({
            id: 'user-2',
            name: 'Second User',
            email: 'second@example.com',
            role: 'user',
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
        ];

        mockRepository.findAll = vi.fn().mockResolvedValue(users);

        // Act
        const result = await useCase.execute();

        // Assert
        expect(result[0].id).toBe('user-3');
        expect(result[1].id).toBe('user-1');
        expect(result[2].id).toBe('user-2');
      });
    });

    /**
     * Test: Edge cases
     */
    describe('edge cases', () => {
      it('should handle users with special characters in name', async () => {
        // Arrange
        const users = [
          User.fromObject({
            id: 'user-1',
            name: "José O'Connor",
            email: 'jose@example.com',
            role: 'user',
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
          User.fromObject({
            id: 'user-2',
            name: 'Müller Hans',
            email: 'hans@example.com',
            role: 'user',
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
        ];

        mockRepository.findAll = vi.fn().mockResolvedValue(users);

        // Act
        const result = await useCase.execute();

        // Assert
        expect(result).toHaveLength(2);
        expect(result[0].name).toBe("José O'Connor");
        expect(result[1].name).toBe('Müller Hans');
      });

      it('should handle users with long emails', async () => {
        // Arrange
        const longEmail = 'a'.repeat(200) + '@example.com';
        const users = [
          User.fromObject({
            id: 'user-1',
            name: 'Long Email User',
            email: longEmail,
            role: 'user',
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
        ];

        mockRepository.findAll = vi.fn().mockResolvedValue(users);

        // Act
        const result = await useCase.execute();

        // Assert
        expect(result).toHaveLength(1);
        expect(result[0].email).toBe(longEmail);
      });

      it('should handle users with maximum length name', async () => {
        // Arrange
        const maxLengthName = 'a'.repeat(200);
        const users = [
          User.fromObject({
            id: 'user-1',
            name: maxLengthName,
            email: 'maxlength@example.com',
            role: 'user',
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
        ];

        mockRepository.findAll = vi.fn().mockResolvedValue(users);

        // Act
        const result = await useCase.execute();

        // Assert
        expect(result).toHaveLength(1);
        expect(result[0].name).toBe(maxLengthName);
      });
    });

    /**
     * Test: Timestamps
     */
    describe('timestamps', () => {
      it('should preserve original timestamps', async () => {
        // Arrange
        const createdAt = new Date('2024-01-01');
        const updatedAt = new Date('2024-01-15');
        const users = [
          User.fromObject({
            id: 'user-1',
            name: 'Timestamp User',
            email: 'timestamp@example.com',
            role: 'user',
            createdAt,
            updatedAt,
          }),
        ];

        mockRepository.findAll = vi.fn().mockResolvedValue(users);

        // Act
        const result = await useCase.execute();

        // Assert
        expect(result[0].createdAt).toEqual(createdAt);
        expect(result[0].updatedAt).toEqual(updatedAt);
      });
    });
  });
});
