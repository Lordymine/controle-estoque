/**
 * Type Definitions for API Models
 *
 * This file contains TypeScript types that mirror the backend API response schemas.
 * These types ensure type-safety when communicating with the backend API.
 *
 * All types use plain JavaScript objects (not Date) for API compatibility.
 * Dates are represented as ISO 8601 strings and converted to Date objects as needed.
 *
 * @see backend/src/presentation/routes/*.ts for corresponding Zod schemas
 */

/**
 * Product type representing a product in the inventory.
 *
 * Features dual pricing (purchase and sale prices) as required by the business.
 */
export interface Product {
  /** Unique product identifier (CUID) */
  id: string;
  /** Product name (max 200 characters) */
  name: string;
  /** Optional product description (max 1000 characters) */
  description: string | null;
  /** Price at which product was purchased (Decimal 10,2) */
  purchasePrice: number;
  /** Price at which product is sold (Decimal 10,2) */
  salePrice: number;
  /** Current stock quantity (non-negative integer) */
  stockQuantity: number;
  /** Category ID this product belongs to */
  categoryId: string;
  /** Timestamp when product was created */
  createdAt: string;
  /** Timestamp when product was last updated */
  updatedAt: string;
}

/**
 * Input type for creating a new product.
 *
 * All fields except description are required.
 * Description can be null or omitted.
 */
export interface CreateProductInput {
  /** Product name (1-200 characters) */
  name: string;
  /** Optional product description (max 1000 characters) */
  description?: string | null;
  /** Purchase price (must be positive) */
  purchasePrice: number;
  /** Sale price (must be positive) */
  salePrice: number;
  /** Initial stock quantity (non-negative integer) */
  stockQuantity: number;
  /** Category ID to assign product to */
  categoryId: string;
}

/**
 * Input type for updating an existing product.
 *
 * All fields are optional - only provide fields to update.
 * Category ID cannot be changed (immutable).
 */
export interface UpdateProductInput {
  /** New product name */
  name?: string;
  /** New description or null to clear */
  description?: string | null;
  /** New purchase price */
  purchasePrice?: number;
  /** New sale price */
  salePrice?: number;
  /** New stock quantity */
  stockQuantity?: number;
}

/**
 * Category type representing a product category.
 *
 * Categories organize products into groups.
 * Category names must be unique.
 */
export interface Category {
  /** Unique category identifier (CUID) */
  id: string;
  /** Category name (unique, max 100 characters) */
  name: string;
  /** Timestamp when category was created */
  createdAt: string;
  /** Timestamp when category was last updated */
  updatedAt: string;
}

/**
 * Input type for creating a new category.
 */
export interface CreateCategoryInput {
  /** Category name (1-100 characters, unique) */
  name: string;
}

/**
 * Input type for updating an existing category.
 */
export interface UpdateCategoryInput {
  /** New category name */
  name: string;
}

/**
 * User type representing a system user.
 *
 * Users can create sales and are assigned roles for access control.
 */
export interface User {
  /** Unique user identifier (CUID) */
  id: string;
  /** User's full name (max 200 characters) */
  name: string;
  /** User's email address (unique, max 255 characters) */
  email: string;
  /** User role: 'user' | 'admin' | 'manager' */
  role: string;
  /** Timestamp when user was created */
  createdAt: string;
  /** Timestamp when user was last updated */
  updatedAt: string;
}

/**
 * Input type for creating a new user.
 *
 * Role is optional and defaults to 'user'.
 */
export interface CreateUserInput {
  /** User's full name (max 200 characters) */
  name: string;
  /** User's email address (unique, valid format) */
  email: string;
  /** Optional user role (defaults to 'user') */
  role?: string;
}

/**
 * Input type for updating an existing user.
 *
 * All fields are optional - only provide fields to update.
 */
export interface UpdateUserInput {
  /** New user name */
  name?: string;
  /** New email address */
  email?: string;
  /** New user role */
  role?: string;
}

/**
 * SaleItem type representing an item within a sale.
 *
 * Links a product to a sale with quantity and price.
 */
export interface SaleItem {
  /** Unique sale item identifier (CUID) */
  id: string;
  /** Quantity sold (positive integer) */
  quantity: number;
  /** Price per item at time of sale */
  price: number;
  /** Sale this item belongs to */
  saleId: string;
  /** Product that was sold */
  productId: string;
}

/**
 * Sale type representing a sales transaction.
 *
 * Contains user, total, and list of items sold.
 * Automatically deducts stock from products when created.
 */
export interface Sale {
  /** Unique sale identifier (CUID) */
  id: string;
  /** User who made the sale */
  userId: string;
  /** Total sale amount (calculated from item quantities * prices) */
  total: number;
  /** Timestamp when sale was created */
  createdAt: string;
  /** Items included in this sale */
  items: SaleItem[];
}

/**
 * Input type for creating a new sale.
 *
 * Requires user ID and at least one item.
 * Total is calculated automatically from product sale prices.
 */
export interface CreateSaleInput {
  /** User ID making the sale */
  userId: string;
  /** Items to include in sale (at least one required) */
  items: {
    /** Product ID to sell */
    productId: string;
    /** Quantity to sell (positive integer) */
    quantity: number;
  }[];
}

/**
 * API Error response type.
 *
 * Returned by the backend when an error occurs.
 */
export interface ApiError {
  /** Error title */
  error: string;
  /** Detailed error message */
  message: string;
  /** HTTP status code */
  statusCode: number;
  /** ISO timestamp of error */
  timestamp: string;
}

/**
 * List response wrapper for paginated or filtered results.
 *
 * Use this for API responses that return arrays of items.
 */
export interface ListResponse<T> {
  /** Array of items */
  data: T[];
  /** Total count (if pagination implemented) */
  total?: number;
  /** Current page (if pagination implemented) */
  page?: number;
  /** Items per page (if pagination implemented) */
  pageSize?: number;
}

/**
 * Query parameters for filtering product lists.
 */
export interface ProductListParams {
  /** Optional category ID to filter products */
  categoryId?: string;
}

/**
 * Utility type to extract date strings to Date objects.
 *
 * Use this when you need Date objects instead of ISO strings.
 */
export type WithDates<T> = {
  [K in keyof T]: K extends 'createdAt' | 'updatedAt' ? Date : T[K];
};
