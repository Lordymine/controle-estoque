/**
 * UpdateUser Use Case
 *
 * Use case responsible for updating existing users in the system.
 * Coordinates between the User entity and User repository.
 * Delegates validation to the entity and persistence to the repository.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for user updates and depends on:
 * - User entity (domain model)
 * - IUserRepository (data access interface)
 *
 * @see User
 * @see IUserRepository
 */

import { User } from '@/entities/User';
import { IUserRepository } from '@/repositories/IUserRepository';

/**
 * Input DTO for updating a user
 *
 * All fields are optional to allow partial updates.
 * At least one field must be provided.
 */
export interface UpdateUserInput {
  id: string;
  name?: string;
  email?: string;
  role?: string;
}

/**
 * UpdateUser Use Case
 *
 * Handles the update of existing users with validation.
 * Ensures business rules are enforced before persisting.
 * Throws error if user doesn't exist.
 */
export class UpdateUserUseCase {
  /**
   * Constructor
   *
   * @param userRepository - User repository (dependency injection for testing)
   */
  constructor(private readonly userRepository: IUserRepository) {}

  /**
   * Execute the use case
   *
   * Updates an existing user with the provided data.
   * User entity handles validation (name length, email format, role validation).
   * Repository handles persistence and verifies user existence.
   *
   * @param input - User update data (partial, all fields optional)
   * @returns Updated User entity
   * @throws Error if user not found, validation fails, or repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new UpdateUserUseCase(userRepository);
   * const user = await useCase.execute({
   *   id: 'user-123',
   *   name: 'John Updated',
   *   role: 'admin'
   * });
   * console.log(user.name); // 'John Updated'
   * console.log(user.updatedAt); // New timestamp
   * ```
   */
  async execute(input: UpdateUserInput): Promise<User> {
    // Retrieve existing user
    const existingUser = await this.userRepository.findById(input.id);

    // Throw error if user doesn't exist
    if (!existingUser) {
      throw new Error(`User with ID '${input.id}' not found`);
    }

    // Build updated user object with new values
    // Use existing values as defaults for fields not provided in input
    const updatedUser = User.fromObject({
      id: existingUser.id,
      name: input.name ?? existingUser.name,
      email: input.email ?? existingUser.email,
      role: input.role ?? existingUser.role,
      createdAt: existingUser.createdAt,
      updatedAt: new Date(), // Update timestamp
    });

    // Persist updated user via repository
    await this.userRepository.update(updatedUser);

    // Return the updated user entity
    return updatedUser;
  }
}
