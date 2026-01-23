/**
 * ListUsers Use Case
 *
 * Use case responsible for listing users from the system.
 * Coordinates between the User entity and User repository.
 * Returns all users in the system.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for user listing and depends on:
 * - User entity (domain model)
 * - IUserRepository (data access interface)
 *
 * @see User
 * @see IUserRepository
 */

import { User } from '@/entities/User';
import { IUserRepository } from '@/repositories/IUserRepository';

/**
 * ListUsers Use Case
 *
 * Handles the listing of all users.
 * Returns array of users (empty if none found).
 */
export class ListUsersUseCase {
  /**
   * Constructor
   *
   * @param userRepository - User repository (dependency injection for testing)
   */
  constructor(private readonly userRepository: IUserRepository) {}

  /**
   * Execute the use case
   *
   * Lists all users in the system.
   * Repository handles the actual data retrieval.
   *
   * @returns Array of User entities (empty if none found)
   * @throws Error if repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new ListUsersUseCase(userRepository);
   * const users = await useCase.execute();
   * users.forEach(user => {
   *   console.log(`${user.name}: ${user.email}`);
   * });
   * ```
   */
  async execute(): Promise<User[]> {
    // Return all users via repository
    return await this.userRepository.findAll();
  }
}
