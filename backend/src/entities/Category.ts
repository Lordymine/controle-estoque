/**
 * Category Entity
 *
 * Domain entity representing a product category.
 * Contains business rules and validation logic.
 * Framework-agnostic (no Prisma types).
 */
export class Category {
  readonly id: string;
  name: string;
  readonly createdAt: Date;
  updatedAt: Date;

  constructor(props: CategoryProps) {
    this.id = props.id;
    this.name = props.name;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;

    this.validate();
  }

  /**
   * Validate category business rules
   * @throws Error if validation fails
   */
  private validate(): void {
    if (!this.name || this.name.trim().length === 0) {
      throw new Error('Category name is required');
    }

    if (this.name.length > 100) {
      throw new Error('Category name cannot exceed 100 characters');
    }

    // Category names should be case-insensitive unique
    // (enforced at repository level, validated here for consistency)
    if (!/^[a-zA-Z0-9\s\-_]+$/.test(this.name)) {
      throw new Error(
        'Category name can only contain letters, numbers, spaces, hyphens, and underscores'
      );
    }
  }

  /**
   * Update category name
   * @param name - New category name
   */
  updateName(name: string): void {
    this.name = name;
    this.validate();
    this.markAsUpdated();
  }

  /**
   * Get normalized name (lowercase, trimmed)
   * Useful for uniqueness comparisons
   */
  getNormalizedName(): string {
    return this.name.trim().toLowerCase();
  }

  /**
   * Mark category as updated (refreshes updatedAt timestamp)
   */
  private markAsUpdated(): void {
    this.updatedAt = new Date();
  }

  /**
   * Create Category from plain object (useful for repository mapping)
   */
  static fromObject(obj: CategoryProps): Category {
    return new Category(obj);
  }

  /**
   * Convert Category to plain object (useful for repository mapping)
   */
  toObject(): CategoryProps {
    return {
      id: this.id,
      name: this.name,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

/**
 * Category entity properties interface
 */
export interface CategoryProps {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}
