/**
 * User Entity
 *
 * Domain entity representing a system user.
 * Contains business rules and validation logic.
 * Framework-agnostic (no Prisma types).
 */
export class User {
  readonly id: string;
  name: string;
  email: string;
  role: string;
  readonly createdAt: Date;
  updatedAt: Date;

  constructor(props: UserProps) {
    this.id = props.id;
    this.name = props.name;
    this.email = props.email;
    this.role = props.role || 'user';
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;

    this.validate();
  }

  /**
   * Validate user business rules
   * @throws Error if validation fails
   */
  private validate(): void {
    if (!this.name || this.name.trim().length === 0) {
      throw new Error('User name is required');
    }

    if (this.name.length > 200) {
      throw new Error('User name cannot exceed 200 characters');
    }

    if (!this.email || this.email.trim().length === 0) {
      throw new Error('User email is required');
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      throw new Error('Invalid email format');
    }

    if (this.email.length > 255) {
      throw new Error('Email cannot exceed 255 characters');
    }

    // Validate role
    const validRoles = ['user', 'admin', 'manager'];
    if (!validRoles.includes(this.role)) {
      throw new Error(
        `Invalid role. Must be one of: ${validRoles.join(', ')}`
      );
    }
  }

  /**
   * Update user basic information
   */
  updateInfo(props: Partial<Pick<UserProps, 'name' | 'email'>>): void {
    if (props.name !== undefined) {
      this.name = props.name;
    }
    if (props.email !== undefined) {
      this.email = props.email;
    }
    this.validate();
    this.markAsUpdated();
  }

  /**
   * Update user role
   * @param role - New role
   */
  updateRole(role: string): void {
    this.role = role;
    this.validate();
    this.markAsUpdated();
  }

  /**
   * Check if user has admin role
   */
  isAdmin(): boolean {
    return this.role === 'admin';
  }

  /**
   * Check if user has manager role
   */
  isManager(): boolean {
    return this.role === 'manager';
  }

  /**
   * Check if user has elevated privileges (admin or manager)
   */
  hasElevatedPrivileges(): boolean {
    return this.isAdmin() || this.isManager();
  }

  /**
   * Get normalized email (lowercase, trimmed)
   * Useful for uniqueness comparisons
   */
  getNormalizedEmail(): string {
    return this.email.trim().toLowerCase();
  }

  /**
   * Mark user as updated (refreshes updatedAt timestamp)
   */
  private markAsUpdated(): void {
    this.updatedAt = new Date();
  }

  /**
   * Create User from plain object (useful for repository mapping)
   */
  static fromObject(obj: UserProps): User {
    return new User(obj);
  }

  /**
   * Convert User to plain object (useful for repository mapping)
   */
  toObject(): UserProps {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      role: this.role,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

/**
 * User entity properties interface
 */
export interface UserProps {
  id: string;
  name: string;
  email: string;
  role?: string;
  createdAt: Date;
  updatedAt: Date;
}
