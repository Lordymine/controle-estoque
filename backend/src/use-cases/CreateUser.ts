/**
 * CreateUser Use Case
 *
 * Use case responsible for creating new users in the system.
 * Coordinates between the User entity and User repository.
 * Delegates validation to the entity and persistence to the repository.
 *
 * This use case is part of the Use Cases layer in Clean Architecture.
 * It contains business logic for user creation and depends on:
 * - User entity (domain model)
 * - IUserRepository (data access interface)
 *
 * @see User
 * @see IUserRepository
 */

import { User } from '@/entities/User';
import { IUserRepository } from '@/repositories/IUserRepository';
import { randomCuid } from '@/shared/randomCuid';

/**
 * Input DTO for creating a user
 *
 * Contains all fields needed to create a new user.
 * The role field is optional and defaults to 'user'.
 */
export interface CreateUserInput {
  name: string;
  email: string;
  role?: string;
}

/**
 * CreateUser Use Case
 *
 * Handles the creation of new users with validation.
 * Ensures business rules are enforced before persisting.
 */
export class CreateUserUseCase {
  /**
   * Constructor
   *
   * @param userRepository - User repository (dependency injection for testing)
   */
  constructor(private readonly userRepository: IUserRepository) {}

  /**
   * Execute the use case
   *
   * Creates a new user with the provided data.
   * User entity handles validation (name length, email format, role validation).
   * Repository handles persistence and checks for unique email.
   *
   * @param input - User creation data
   * @returns Created User entity with generated ID
   * @throws Error if validation fails or repository error occurs
   *
   * @example
   * ```ts
   * const useCase = new CreateUserUseCase(userRepository);
   * const user = await useCase.execute({
   *   name: 'John Doe',
   *   email: 'john@example.com',
   *   role: 'admin'
   * });
   * console.log(user.id); // Generated unique ID
   * ```
   */
  async execute(input: CreateUserInput): Promise<User> {
    // Create User entity with generated ID and current timestamps
    // The User constructor will validate all business rules
    const user = User.fromObject({
      id: randomCuid(),
      name: input.name,
      email: input.email,
      role: input.role || 'user',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Persist user via repository
    // Repository will verify unique email (unique constraint)
    await this.userRepository.create(user);

    // Return the created user entity
    return user;
  }
}
