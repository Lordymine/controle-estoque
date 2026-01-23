/**
 * GetUser Use Case
 *
 * Use case responsible for retrieving users from the system.
 * Coordinates between the User entity and User repository.
 * Returns user by ID or null if not found.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for user retrieval and depends on:
 * - User entity (domain model)
 * - IUserRepository (data access interface)
 *
 * @see User
 * @see IUserRepository
 */

import { User } from '@/entities/User';
import { IUserRepository } from '@/repositories/IUserRepository';

/**
 * GetUser Use Case
 *
 * Handles the retrieval of users by ID.
 * Returns user entity or null if not found.
 */
export class GetUserUseCase {
  /**
   * Constructor
   *
   * @param userRepository - User repository (dependency injection for testing)
   */
  constructor(private readonly userRepository: IUserRepository) {}

  /**
   * Execute the use case
   *
   * Retrieves a user by its ID.
   * Repository handles the actual data retrieval.
   *
   * @param id - User ID to retrieve
   * @returns User entity if found, null otherwise
   * @throws Error if repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new GetUserUseCase(userRepository);
   * const user = await useCase.execute('user-123');
   * if (user) {
   *   console.log(user.name);
   * } else {
   *   console.log('User not found');
   * }
   * ```
   */
  async execute(id: string): Promise<User | null> {
    // Retrieve user via repository
    // Returns null if user doesn't exist
    return await this.userRepository.findById(id);
  }
}
