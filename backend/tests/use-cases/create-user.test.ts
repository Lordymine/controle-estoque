/**
 * CreateUser Use Case Tests
 *
 * TDD: Tests written first to drive the implementation.
 * Tests follow the AAA pattern (Arrange, Act, Assert).
 *
 * @vitest-environment node
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CreateUserUseCase } from '@/use-cases/CreateUser';
import { IUserRepository } from '@/repositories/IUserRepository';
import { User } from '@/entities/User';

/**
 * Test suite for CreateUser use case
 *
 * Tests business validation and user creation workflow.
 * Uses mocked repository for fast, isolated unit tests.
 */
describe('CreateUserUseCase', () => {
  let useCase: CreateUserUseCase;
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

    useCase = new CreateUserUseCase(mockRepository);
  });

  /**
   * Test: Create user with valid data
   *
   * ARRANGE: Valid user data
   * ACT: Execute use case
   * ASSERT: User is created and returned
   */
  describe('execute', () => {
    it('should create a user with valid data', async () => {
      // Arrange
      const input = {
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(User);
      expect(result.id).toBeDefined();
      expect(result.name).toBe('John Doe');
      expect(result.email).toBe('john@example.com');
      expect(result.role).toBe('user');
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(mockRepository.create).toHaveBeenCalledWith(expect.any(User));
    });

    it('should create a user with default role', async () => {
      // Arrange
      const input = {
        name: 'Jane Smith',
        email: 'jane@example.com',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(User);
      expect(result.name).toBe('Jane Smith');
      expect(result.email).toBe('jane@example.com');
      expect(result.role).toBe('user'); // Default role
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should create an admin user', async () => {
      // Arrange
      const input = {
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'admin',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(User);
      expect(result.role).toBe('admin');
      expect(result.isAdmin()).toBe(true);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should create a manager user', async () => {
      // Arrange
      const input = {
        name: 'Manager User',
        email: 'manager@example.com',
        role: 'manager',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const result = await useCase.execute(input);

      // Assert
      expect(result).toBeInstanceOf(User);
      expect(result.role).toBe('manager');
      expect(result.isManager()).toBe(true);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });

    it('should generate unique ID for each user', async () => {
      // Arrange
      const input1 = {
        name: 'User One',
        email: 'user1@example.com',
      };
      const input2 = {
        name: 'User Two',
        email: 'user2@example.com',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const user1 = await useCase.execute(input1);
      const user2 = await useCase.execute(input2);

      // Assert
      expect(user1.id).toBeDefined();
      expect(user2.id).toBeDefined();
      expect(user1.id).not.toBe(user2.id);
    });

    it('should set createdAt and updatedAt timestamps', async () => {
      // Arrange
      const input = {
        name: 'Timestamp User',
        email: 'timestamp@example.com',
      };

      mockRepository.create = vi.fn().mockResolvedValue(undefined);

      // Act
      const beforeCreation = new Date();
      const result = await useCase.execute(input);
      const afterCreation = new Date();

      // Assert
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(result.createdAt.getTime()).toBeGreaterThanOrEqual(
        beforeCreation.getTime()
      );
      expect(result.createdAt.getTime()).toBeLessThanOrEqual(
        afterCreation.getTime()
      );
      expect(result.updatedAt.getTime()).toBe(result.createdAt.getTime());
    });

    /**
     * Test: Validation - Name field
     */
    describe('name validation', () => {
      it('should reject empty name', async () => {
        // Arrange
        const input = {
          name: '',
          email: 'test@example.com',
        };

        mockRepository.create = vi.fn().mockResolvedValue(undefined);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow('User name is required');
        expect(mockRepository.create).not.toHaveBeenCalled();
      });

      it('should reject whitespace-only name', async () => {
        // Arrange
        const input = {
          name: '   ',
          email: 'test@example.com',
        };

        mockRepository.create = vi.fn().mockResolvedValue(undefined);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow('User name is required');
        expect(mockRepository.create).not.toHaveBeenCalled();
      });

      it('should reject name exceeding 200 characters', async () => {
        // Arrange
        const input = {
          name: 'a'.repeat(201),
          email: 'test@example.com',
        };

        mockRepository.create = vi.fn().mockResolvedValue(undefined);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow(
          'User name cannot exceed 200 characters'
        );
        expect(mockRepository.create).not.toHaveBeenCalled();
      });

      it('should accept name with 200 characters', async () => {
        // Arrange
        const input = {
          name: 'a'.repeat(200),
          email: 'test@example.com',
        };

        mockRepository.create = vi.fn().mockResolvedValue(undefined);

        // Act
        const result = await useCase.execute(input);

        // Assert
        expect(result.name).toBe('a'.repeat(200));
        expect(mockRepository.create).toHaveBeenCalledTimes(1);
      });
    });

    /**
     * Test: Validation - Email field
     */
    describe('email validation', () => {
      it('should reject empty email', async () => {
        // Arrange
        const input = {
          name: 'Test User',
          email: '',
        };

        mockRepository.create = vi.fn().mockResolvedValue(undefined);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow('User email is required');
        expect(mockRepository.create).not.toHaveBeenCalled();
      });

      it('should reject whitespace-only email', async () => {
        // Arrange
        const input = {
          name: 'Test User',
          email: '   ',
        };

        mockRepository.create = vi.fn().mockResolvedValue(undefined);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow('User email is required');
        expect(mockRepository.create).not.toHaveBeenCalled();
      });

      it('should reject invalid email format - missing @', async () => {
        // Arrange
        const input = {
          name: 'Test User',
          email: 'invalidemail.com',
        };

        mockRepository.create = vi.fn().mockResolvedValue(undefined);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow('Invalid email format');
        expect(mockRepository.create).not.toHaveBeenCalled();
      });

      it('should reject invalid email format - missing domain', async () => {
        // Arrange
        const input = {
          name: 'Test User',
          email: 'invalid@',
        };

        mockRepository.create = vi.fn().mockResolvedValue(undefined);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow('Invalid email format');
        expect(mockRepository.create).not.toHaveBeenCalled();
      });

      it('should reject invalid email format - missing local part', async () => {
        // Arrange
        const input = {
          name: 'Test User',
          email: '@example.com',
        };

        mockRepository.create = vi.fn().mockResolvedValue(undefined);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow('Invalid email format');
        expect(mockRepository.create).not.toHaveBeenCalled();
      });

      it('should reject email exceeding 255 characters', async () => {
        // Arrange
        const input = {
          name: 'Test User',
          email: `a${'b'.repeat(254)}@example.com`, // Total > 255
        };

        mockRepository.create = vi.fn().mockResolvedValue(undefined);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow(
          'Email cannot exceed 255 characters'
        );
        expect(mockRepository.create).not.toHaveBeenCalled();
      });

      it('should accept valid email formats', async () => {
        // Arrange
        const validEmails = [
          'test@example.com',
          'user.name@example.com',
          'user+tag@example.co.uk',
          'user_name@example-domain.com',
        ];

        mockRepository.create = vi.fn().mockResolvedValue(undefined);

        // Act & Assert
        for (const email of validEmails) {
          const input = {
            name: 'Test User',
            email,
          };

          const result = await useCase.execute(input);

          expect(result.email).toBe(email);
          expect(mockRepository.create).toHaveBeenCalledTimes(1);
          mockRepository.create.mockClear();
        }
      });
    });

    /**
     * Test: Validation - Role field
     */
    describe('role validation', () => {
      it('should reject invalid role', async () => {
        // Arrange
        const input = {
          name: 'Test User',
          email: 'test@example.com',
          role: 'superadmin',
        };

        mockRepository.create = vi.fn().mockResolvedValue(undefined);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow('Invalid role');
        expect(mockRepository.create).not.toHaveBeenCalled();
      });

      it('should reject empty role', async () => {
        // Arrange
        const input = {
          name: 'Test User',
          email: 'test@example.com',
          role: '',
        };

        mockRepository.create = vi.fn().mockResolvedValue(undefined);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow('Invalid role');
        expect(mockRepository.create).not.toHaveBeenCalled();
      });

      it('should accept all valid roles', async () => {
        // Arrange
        const validRoles = ['user', 'admin', 'manager'];

        mockRepository.create = vi.fn().mockResolvedValue(undefined);

        // Act & Assert
        for (const role of validRoles) {
          const input = {
            name: 'Test User',
            email: `test${role}@example.com`,
            role,
          };

          const result = await useCase.execute(input);

          expect(result.role).toBe(role);
          expect(mockRepository.create).toHaveBeenCalledTimes(1);
          mockRepository.create.mockClear();
        }
      });
    });

    /**
     * Test: Repository error handling
     */
    describe('repository error handling', () => {
      it('should propagate repository errors', async () => {
        // Arrange
        const input = {
          name: 'Test User',
          email: 'test@example.com',
        };

        const repositoryError = new Error('Database connection failed');
        mockRepository.create = vi.fn().mockRejectedValue(repositoryError);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow(
          'Database connection failed'
        );
        expect(mockRepository.create).toHaveBeenCalledTimes(1);
      });

      it('should handle unique constraint violation (duplicate email)', async () => {
        // Arrange
        const input = {
          name: 'Test User',
          email: 'existing@example.com',
        };

        const uniqueError = new Error(
          'Unique constraint failed on the fields: (`email`)'
        );
        mockRepository.create = vi.fn().mockRejectedValue(uniqueError);

        // Act & Assert
        await expect(useCase.execute(input)).rejects.toThrow(
          'Unique constraint failed'
        );
        expect(mockRepository.create).toHaveBeenCalledTimes(1);
      });
    });

    /**
     * Test: Business logic methods
     */
    describe('business logic methods', () => {
      it('should create user with all business methods available', async () => {
        // Arrange
        const input = {
          name: 'Business User',
          email: 'business@example.com',
          role: 'admin',
        };

        mockRepository.create = vi.fn().mockResolvedValue(undefined);

        // Act
        const result = await useCase.execute(input);

        // Assert
        expect(result).toBeInstanceOf(User);
        expect(result.isAdmin()).toBe(true);
        expect(result.isManager()).toBe(false);
        expect(result.hasElevatedPrivileges()).toBe(true);
        expect(result.getNormalizedEmail()).toBe('business@example.com'.toLowerCase());
      });
    });
  });
});
