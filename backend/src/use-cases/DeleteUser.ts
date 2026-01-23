/**
 * DeleteUser Use Case
 *
 * Use case responsible for deleting users from the system.
 * Coordinates between the User entity and User repository.
 * Validates user existence before deletion.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for user deletion and depends on:
 * - User entity (domain model)
 * - IUserRepository (data access interface)
 *
 * @see User
 * @see IUserRepository
 */

import { IUserRepository } from '@/repositories/IUserRepository';

/**
 * DeleteUser Use Case
 *
 * Handles the deletion of users by ID.
 * Ensures user exists before deletion.
 * Throws error if user doesn't exist.
 */
export class DeleteUserUseCase {
  /**
   * Constructor
   *
   * @param userRepository - User repository (dependency injection for testing)
   */
  constructor(private readonly userRepository: IUserRepository) {}

  /**
   * Execute the use case
   *
   * Deletes a user by its ID.
   * Verifies user exists before deletion.
   * Repository handles the actual deletion.
   *
   * @param id - User ID to delete
   * @returns Promise that resolves when user is deleted
   * @throws Error if user not found or repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new DeleteUserUseCase(userRepository);
   * await useCase.execute('user-123');
   * console.log('User deleted successfully');
   * ```
   */
  async execute(id: string): Promise<void> {
    // Check if user exists
    const exists = await this.userRepository.exists(id);

    // Throw error if user doesn't exist
    if (!exists) {
      throw new Error(`User with ID '${id}' not found`);
    }

    // Delete user via repository
    await this.userRepository.delete(id);
  }
}
