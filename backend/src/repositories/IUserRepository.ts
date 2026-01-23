/**
 * User Repository Interface
 *
 * Defines the contract for User data access operations.
 * Following Clean Architecture principles, this interface is independent
 * of any specific implementation (Prisma, MongoDB, SQL, etc.).
 *
 * The repository layer is responsible for:
 * - Data access and persistence
 * - Converting between storage models and domain entities
 * - Abstracting database-specific details from use cases
 *
 * @see User
 */

import { User } from '@/entities/User';

/**
 * User Repository Interface
 *
 * Provides CRUD operations for User entities.
 * All methods return domain entities, not database models.
 */
export interface IUserRepository {
  /**
   * Create a new user
   *
   * @param user - User entity to create
   * @returns Promise that resolves when user is created
   * @throws Error if creation fails (e.g., unique constraint violated)
   *
   * @example
   * ```ts
   * const user = User.fromObject({
   *   id: 'user-123',
   *   name: 'John Doe',
   *   email: 'john@example.com',
   *   role: 'user',
   *   createdAt: new Date(),
   *   updatedAt: new Date()
   * });
   * await repository.create(user);
   * ```
   */
  create(user: User): Promise<void>;

  /**
   * Find a user by ID
   *
   * @param id - User ID to search for
   * @returns User entity if found, null otherwise
   *
   * @example
   * ```ts
   * const user = await repository.findById('user-123');
   * if (user) {
   *   console.log(user.name);
   * } else {
   *   console.log('User not found');
   * }
   * ```
   */
  findById(id: string): Promise<User | null>;

  /**
   * Find all users
   *
   * @returns Array of all users in the database
   *
   * @example
   * ```ts
   * const users = await repository.findAll();
   * users.forEach(user => {
   *   console.log(`${user.name}: ${user.email}`);
   * });
   * ```
   */
  findAll(): Promise<User[]>;

  /**
   * Update an existing user
   *
   * @param user - User entity with updated data
   * @returns Promise that resolves when user is updated
   * @throws Error if user doesn't exist or update fails
   *
   * @example
   * ```ts
   * user.updateInfo({ name: 'John Updated', email: 'john.updated@example.com' });
   * await repository.update(user);
   * ```
   */
  update(user: User): Promise<void>;

  /**
   * Delete a user by ID
   *
   * @param id - User ID to delete
   * @returns Promise that resolves when user is deleted
   * @throws Error if user doesn't exist or deletion fails
   *
   * @example
   * ```ts
   * await repository.delete('user-123');
   * ```
   */
  delete(id: string): Promise<void>;

  /**
   * Check if a user exists by ID
   *
   * @param id - User ID to check
   * @returns true if user exists, false otherwise
   *
   * @example
   * ```ts
   * const exists = await repository.exists('user-123');
   * if (!exists) {
   *   console.log('User not found');
   * }
   * ```
   */
  exists(id: string): Promise<boolean>;

  /**
   * Find a user by email
   *
   * @param email - User email to search for
   * @returns User entity if found, null otherwise
   *
   * @example
   * ```ts
   * const user = await repository.findByEmail('john@example.com');
   * if (user) {
   *   console.log(`User ID: ${user.id}`);
   * }
   * ```
   */
  findByEmail(email: string): Promise<User | null>;
}
