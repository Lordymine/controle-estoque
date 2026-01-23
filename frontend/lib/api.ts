/**
 * API Client for Backend Communication
 *
 * Centralized HTTP client for communicating with the backend API.
 * Uses native fetch API with type-safe methods for all CRUD operations.
 *
 * Features:
 * - Type-safe request/response handling
 * - Consistent error handling
 * - Base URL configuration via environment variable
 * - Automatic JSON serialization
 * - Proper HTTP headers and status codes
 *
 * @see frontend/lib/types.ts for request/response types
 */

import type {
  Product,
  Category,
  User,
  Sale,
  CreateProductInput,
  UpdateProductInput,
  CreateCategoryInput,
  UpdateCategoryInput,
  CreateUserInput,
  UpdateUserInput,
  CreateSaleInput,
  ApiError,
  ListResponse,
  ProductListParams,
} from './types';

/**
 * Base URL for the backend API.
 *
 * Reads from NEXT_PUBLIC_API_URL environment variable.
 * Falls back to localhost:3001 for development.
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * HTTP methods enumeration for type-safe API calls.
 */
enum HttpMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
}

/**
 * Custom API Error class with detailed error information.
 *
 * Wraps backend error responses in a throwable error type.
 */
export class ApiRequestError extends Error {
  /** HTTP status code */
  statusCode: number;
  /** Error details from backend */
  details?: ApiError;

  constructor(message: string, statusCode: number, details?: ApiError) {
    super(message);
    this.name = 'ApiRequestError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

/**
 * API Client class for backend communication.
 *
 * Provides type-safe methods for all API endpoints.
 * Implements singleton pattern for consistent configuration.
 *
 * @example
 * ```typescript
 * const api = new ApiClient();
 *
 * // Get all products
 * const products = await api.products.list();
 *
 * // Create new product
 * const product = await api.products.create({
 *   name: 'Widget',
 *   purchasePrice: 10,
 *   salePrice: 15,
 *   stockQuantity: 100,
 *   categoryId: 'cat-123'
 * });
 *
 * // Update product
 * const updated = await api.products.update('prod-123', {
 *   name: 'Updated Widget'
 * });
 *
 * // Delete product
 * await api.products.delete('prod-123');
 * ```
 */
export class ApiClient {
  private baseUrl: string;

  /**
   * Creates a new API client instance.
   *
   * @param baseUrl - Base URL for API requests (defaults to API_URL)
   */
  constructor(baseUrl: string = API_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Core fetch method with error handling.
   *
   * @param endpoint - API endpoint path (e.g., '/products')
   * @param method - HTTP method (GET, POST, PUT, DELETE)
   * @param data - Optional request body for POST/PUT
   * @returns Parsed JSON response
   * @throws ApiRequestError on HTTP errors
   */
  private async fetch<T>(
    endpoint: string,
    method: HttpMethod,
    data?: unknown
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const options: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    // Add body for POST and PUT requests
    if (data && (method === HttpMethod.POST || method === HttpMethod.PUT)) {
      options.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(url, options);

      // Handle successful responses (2xx)
      if (response.ok) {
        // Handle 204 No Content (DELETE responses)
        if (response.status === 204) {
          return undefined as T;
        }
        return response.json();
      }

      // Handle error responses (4xx, 5xx)
      const errorData: ApiError = await response.json().catch(() => ({
        error: 'Unknown Error',
        message: `Request failed with status ${response.status}`,
        statusCode: response.status,
        timestamp: new Date().toISOString(),
      }));

      throw new ApiRequestError(
        errorData.message || `HTTP ${response.status}`,
        response.status,
        errorData
      );
    } catch (error) {
      // Re-throw ApiRequestError as-is
      if (error instanceof ApiRequestError) {
        throw error;
      }

      // Wrap network errors
      throw new ApiRequestError(
        `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        0
      );
    }
  }

  /**
   * Product API methods.
   *
   * Provides CRUD operations for products.
   */
  products = {
    /**
     * Get all products with optional category filtering.
     *
     * @param params - Optional query parameters (categoryId for filtering)
     * @returns Array of products
     */
    list: async (params?: ProductListParams): Promise<Product[]> => {
      const queryParams = new URLSearchParams();
      if (params?.categoryId) {
        queryParams.append('categoryId', params.categoryId);
      }

      const endpoint = `/api/products${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      return this.fetch<Product[]>(endpoint, HttpMethod.GET);
    },

    /**
     * Get a single product by ID.
     *
     * @param id - Product ID
     * @returns Product or null if not found
     * @throws ApiRequestError if product not found (404)
     */
    get: async (id: string): Promise<Product> => {
      return this.fetch<Product>(`/api/products/${id}`, HttpMethod.GET);
    },

    /**
     * Create a new product.
     *
     * @param data - Product creation data
     * @returns Created product with ID and timestamps
     */
    create: async (data: CreateProductInput): Promise<Product> => {
      return this.fetch<Product>('/api/products', HttpMethod.POST, data);
    },

    /**
     * Update an existing product.
     *
     * @param id - Product ID
     * @param data - Partial update data
     * @returns Updated product
     */
    update: async (id: string, data: UpdateProductInput): Promise<Product> => {
      return this.fetch<Product>(`/api/products/${id}`, HttpMethod.PUT, data);
    },

    /**
     * Delete a product.
     *
     * @param id - Product ID
     */
    delete: async (id: string): Promise<void> => {
      await this.fetch<void>(`/api/products/${id}`, HttpMethod.DELETE);
    },
  };

  /**
   * Category API methods.
   *
   * Provides CRUD operations for categories.
   */
  categories = {
    /**
     * Get all categories.
     *
     * @returns Array of categories
     */
    list: async (): Promise<Category[]> => {
      return this.fetch<Category[]>('/api/categories', HttpMethod.GET);
    },

    /**
     * Get a single category by ID.
     *
     * @param id - Category ID
     * @returns Category
     */
    get: async (id: string): Promise<Category> => {
      return this.fetch<Category>(`/api/categories/${id}`, HttpMethod.GET);
    },

    /**
     * Create a new category.
     *
     * @param data - Category creation data
     * @returns Created category with ID and timestamps
     */
    create: async (data: CreateCategoryInput): Promise<Category> => {
      return this.fetch<Category>('/api/categories', HttpMethod.POST, data);
    },

    /**
     * Update an existing category.
     *
     * @param id - Category ID
     * @param data - Update data
     * @returns Updated category
     */
    update: async (id: string, data: UpdateCategoryInput): Promise<Category> => {
      return this.fetch<Category>(`/api/categories/${id}`, HttpMethod.PUT, data);
    },

    /**
     * Delete a category.
     *
     * @param id - Category ID
     */
    delete: async (id: string): Promise<void> => {
      await this.fetch<void>(`/api/categories/${id}`, HttpMethod.DELETE);
    },
  };

  /**
   * User API methods.
   *
   * Provides CRUD operations for users.
   */
  users = {
    /**
     * Get all users.
     *
     * @returns Array of users
     */
    list: async (): Promise<User[]> => {
      return this.fetch<User[]>('/api/users', HttpMethod.GET);
    },

    /**
     * Get a single user by ID.
     *
     * @param id - User ID
     * @returns User
     */
    get: async (id: string): Promise<User> => {
      return this.fetch<User>(`/api/users/${id}`, HttpMethod.GET);
    },

    /**
     * Create a new user.
     *
     * @param data - User creation data
     * @returns Created user with ID and timestamps
     */
    create: async (data: CreateUserInput): Promise<User> => {
      return this.fetch<User>('/api/users', HttpMethod.POST, data);
    },

    /**
     * Update an existing user.
     *
     * @param id - User ID
     * @param data - Partial update data
     * @returns Updated user
     */
    update: async (id: string, data: UpdateUserInput): Promise<User> => {
      return this.fetch<User>(`/api/users/${id}`, HttpMethod.PUT, data);
    },

    /**
     * Delete a user.
     *
     * @param id - User ID
     */
    delete: async (id: string): Promise<void> => {
      await this.fetch<void>(`/api/users/${id}`, HttpMethod.DELETE);
    },
  };

  /**
   * Sale API methods.
   *
   * Provides operations for sales (create and query).
   * Sales are immutable - no update or delete methods.
   */
  sales = {
    /**
     * Get all sales.
     *
     * @returns Array of sales with items
     */
    list: async (): Promise<Sale[]> => {
      return this.fetch<Sale[]>('/api/sales', HttpMethod.GET);
    },

    /**
     * Get a single sale by ID.
     *
     * @param id - Sale ID
     * @returns Sale with items
     */
    get: async (id: string): Promise<Sale> => {
      return this.fetch<Sale>(`/api/sales/${id}`, HttpMethod.GET);
    },

    /**
     * Create a new sale.
     *
     * Automatically deducts stock from products and calculates total.
     *
     * @param data - Sale creation data (user ID and items)
     * @returns Created sale with calculated total and items
     */
    create: async (data: CreateSaleInput): Promise<Sale> => {
      return this.fetch<Sale>('/api/sales', HttpMethod.POST, data);
    },
  };

  /**
   * Health check endpoint.
   *
   * Useful for verifying backend connectivity.
   *
   * @returns Health status object
   */
  healthCheck: async (): Promise<{ status: string; database: string }> => {
    return this.fetch<{ status: string; database: string }>('/health', HttpMethod.GET);
  };
}

/**
 * Singleton API client instance for application-wide use.
 *
 * Use this instance for all API calls to ensure consistent configuration.
 *
 * @example
 * ```typescript
 * import { api } from '@/lib/api';
 *
 * // Get all products
 * const products = await api.products.list();
 *
 * // Create new category
 * const category = await api.categories.create({ name: 'Electronics' });
 * ```
 */
export const api = new ApiClient();

/**
 * Default export for convenience.
 *
 * Allows both named and default imports.
 */
export default api;
