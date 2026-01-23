/**
 * User Repository Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PrismaClient, Prisma } from '@prisma/client';
import { IUserRepository } from '@/repositories/IUserRepository';
import { PrismaUserRepository } from '@/repositories/PrismaUserRepository';
import { User } from '@/entities/User';

/**
 * Test suite for User repository
 *
 * Tests CRUD operations with mocked Prisma Client for fast, isolated tests.
 */
describe('PrismaUserRepository', () => {
  let repository: IUserRepository;
  let mockPrisma: any;
  let mockUser: any;

  /**
   * Setup: Create mocked Prisma Client
   * Uses vi.mock() for fast, isolated unit tests
   */
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();

    // Create mock for User Prisma model
    mockUser = {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    };

    // Create mock Prisma Client
    mockPrisma = {
      user: mockUser,
    };

    repository = new PrismaUserRepository(mockPrisma as PrismaClient);
  });

  /**
   * Test: Create a new user
   *
   * ARRANGE: Create a user entity
   * ACT: Save user via repository
   * ASSERT: User is saved with correct data
   */
  describe('create', () => {
    it('should create a new user with valid data', async () => {
      // Arrange
      const userData = {
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const user = User.fromObject(userData);

      // Act
      await repository.create(user);

      // Assert
      expect(mockUser.create).toHaveBeenCalledTimes(1);
      expect(mockUser.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          id: 'user-123',
          name: 'John Doe',
          email: 'john@example.com',
          role: 'user',
        }),
      });
    });

    it('should throw error when Prisma unique constraint violated (duplicate email)', async () => {
      // Arrange
      const userData = {
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const user = User.fromObject(userData);

      // Mock Prisma error for unique constraint violation
      const prismaError = {
        code: 'P2002',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockUser.create.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.create(user)).rejects.toThrow(
        'A user with this email already exists'
      );
    });
  });

  /**
   * Test: Find user by ID
   *
   * ARRANGE: Mock Prisma to return a user
   * ACT: Retrieve user by ID
   * ASSERT: Returns user entity
   */
  describe('findById', () => {
    it('should return user when found', async () => {
      // Arrange
      const mockUserModel = {
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockUser.findUnique.mockResolvedValue(mockUserModel);

      // Act
      const user = await repository.findById('user-123');

      // Assert
      expect(user).toBeInstanceOf(User);
      expect(user?.id).toBe('user-123');
      expect(user?.name).toBe('John Doe');
      expect(user?.email).toBe('john@example.com');
      expect(user?.role).toBe('user');
      expect(mockUser.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-123' },
      });
    });

    it('should return null when user not found', async () => {
      // Arrange
      mockUser.findUnique.mockResolvedValue(null);

      // Act
      const user = await repository.findById('non-existent-id');

      // Assert
      expect(user).toBeNull();
      expect(mockUser.findUnique).toHaveBeenCalledWith({
        where: { id: 'non-existent-id' },
      });
    });
  });

  /**
   * Test: Find all users
   *
   * ARRANGE: Mock Prisma to return multiple users
   * ACT: Retrieve all users
   * ASSERT: Returns array of user entities
   */
  describe('findAll', () => {
    it('should return all users', async () => {
      // Arrange
      const mockUsers = [
        {
          id: 'user-1',
          name: 'John Doe',
          email: 'john@example.com',
          role: 'user',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'user-2',
          name: 'Jane Smith',
          email: 'jane@example.com',
          role: 'admin',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      mockUser.findMany.mockResolvedValue(mockUsers);

      // Act
      const users = await repository.findAll();

      // Assert
      expect(users).toHaveLength(2);
      expect(users[0]).toBeInstanceOf(User);
      expect(users[1]).toBeInstanceOf(User);
      expect(users[0].name).toBe('John Doe');
      expect(users[1].name).toBe('Jane Smith');
      expect(mockUser.findMany).toHaveBeenCalled();
    });

    it('should return empty array when no users exist', async () => {
      // Arrange
      mockUser.findMany.mockResolvedValue([]);

      // Act
      const users = await repository.findAll();

      // Assert
      expect(users).toEqual([]);
      expect(mockUser.findMany).toHaveBeenCalled();
    });
  });

  /**
   * Test: Update existing user
   *
   * ARRANGE: Mock Prisma update
   * ACT: Update user with new data
   * ASSERT: User is updated with new data
   */
  describe('update', () => {
    it('should update an existing user', async () => {
      // Arrange
      const updatedUser = User.fromObject({
        id: 'user-123',
        name: 'John Updated',
        email: 'john.updated@example.com',
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUser.update.mockResolvedValue({});

      // Act
      await repository.update(updatedUser);

      // Assert
      expect(mockUser.update).toHaveBeenCalledTimes(1);
      expect(mockUser.update).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        data: expect.objectContaining({
          name: 'John Updated',
          email: 'john.updated@example.com',
          role: 'admin',
        }),
      });
    });

    it('should throw error when updating non-existent user', async () => {
      // Arrange
      const user = User.fromObject({
        id: 'non-existent-id',
        name: 'Test',
        email: 'test@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const prismaError = {
        code: 'P2025',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockUser.update.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.update(user)).rejects.toThrow(
        "User with ID 'non-existent-id' not found"
      );
    });

    it('should throw error when unique constraint violated during update', async () => {
      // Arrange
      const user = User.fromObject({
        id: 'user-123',
        name: 'John Doe',
        email: 'duplicate@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const prismaError = {
        code: 'P2002',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockUser.update.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.update(user)).rejects.toThrow(
        'A user with this email already exists'
      );
    });
  });

  /**
   * Test: Delete user
   *
   * ARRANGE: Mock Prisma delete
   * ACT: Delete user by ID
   * ASSERT: User delete method is called
   */
  describe('delete', () => {
    it('should delete an existing user', async () => {
      // Arrange
      mockUser.delete.mockResolvedValue({});

      // Act
      await repository.delete('user-123');

      // Assert
      expect(mockUser.delete).toHaveBeenCalledTimes(1);
      expect(mockUser.delete).toHaveBeenCalledWith({
        where: { id: 'user-123' },
      });
    });

    it('should throw error when deleting non-existent user', async () => {
      // Arrange
      const prismaError = {
        code: 'P2025',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockUser.delete.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.delete('non-existent-id')).rejects.toThrow(
        "User with ID 'non-existent-id' not found"
      );
    });

    it('should throw error when foreign key constraint violated (user has sales)', async () => {
      // Arrange
      const prismaError = {
        code: 'P2003',
        clientVersion: '1.0.0',
      } as unknown as Prisma.PrismaClientKnownRequestError;
      mockUser.delete.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(repository.delete('user-123')).rejects.toThrow(
        'Cannot delete user with associated sales'
      );
    });
  });

  /**
   * Test: Check if user exists
   *
   * ARRANGE: Mock Prisma count
   * ACT: Check existence by ID
   * ASSERT: Returns boolean indicating existence
   */
  describe('exists', () => {
    it('should return true when user exists', async () => {
      // Arrange
      mockUser.count.mockResolvedValue(1);

      // Act
      const exists = await repository.exists('user-123');

      // Assert
      expect(exists).toBe(true);
      expect(mockUser.count).toHaveBeenCalledWith({
        where: { id: 'user-123' },
      });
    });

    it('should return false when user does not exist', async () => {
      // Arrange
      mockUser.count.mockResolvedValue(0);

      // Act
      const exists = await repository.exists('non-existent-id');

      // Assert
      expect(exists).toBe(false);
      expect(mockUser.count).toHaveBeenCalledWith({
        where: { id: 'non-existent-id' },
      });
    });
  });

  /**
   * Test: Find user by email
   *
   * ARRANGE: Mock Prisma to return a user
   * ACT: Retrieve user by email
   * ASSERT: Returns user entity
   */
  describe('findByEmail', () => {
    it('should return user when found by email', async () => {
      // Arrange
      const mockUserModel = {
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockUser.findUnique.mockResolvedValue(mockUserModel);

      // Act
      const user = await repository.findByEmail('john@example.com');

      // Assert
      expect(user).toBeInstanceOf(User);
      expect(user?.id).toBe('user-123');
      expect(user?.email).toBe('john@example.com');
      expect(mockUser.findUnique).toHaveBeenCalledWith({
        where: { email: 'john@example.com' },
      });
    });

    it('should return null when user email not found', async () => {
      // Arrange
      mockUser.findUnique.mockResolvedValue(null);

      // Act
      const user = await repository.findByEmail('nonexistent@example.com');

      // Assert
      expect(user).toBeNull();
      expect(mockUser.findUnique).toHaveBeenCalledWith({
        where: { email: 'nonexistent@example.com' },
      });
    });
  });
});
