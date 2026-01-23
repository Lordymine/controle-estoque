/**
 * Integration Tests: Frontend-Backend API Integration
 *
 * Verifies complete CRUD operations for all entities (Products, Categories, Users, Sales).
 * Tests the full API client implementation against backend endpoints.
 *
 * Test Flow:
 * 1. Create category via frontend
 * 2. Verify category appears in backend
 * 3. Create product with new category
 * 4. Verify product shows in frontend list
 * 5. Update product
 * 6. Verify changes persist
 * 7. Delete product
 * 8. Verify product removed
 *
 * @see frontend/lib/api.ts - API client implementation
 * @see backend/src/presentation/routes/*.ts - API endpoints
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { ApiClient, ApiRequestError } from '@/lib/api';
import type {
  Product,
  Category,
  User,
  Sale,
  CreateProductInput,
  CreateCategoryInput,
  CreateUserInput,
  CreateSaleInput,
} from '@/lib/types';

/**
 * Test configuration
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const api = new ApiClient(API_URL);

/**
 * Test data storage for cleanup
 */
const testData = {
  categoryIds: [] as string[],
  productIds: [] as string[],
  userIds: [] as string[],
  saleIds: [] as string[],
};

/**
 * Cleanup utility - removes all created test data
 */
async function cleanupTestData() {
  // Delete sales first (due to foreign key constraints)
  for (const saleId of testData.saleIds) {
    try {
      await api.sales.get(saleId); // Verify exists
      // Note: Sales don't have delete endpoint (immutable)
    } catch (error) {
      // Sale might not exist, continue
    }
  }

  // Delete products
  for (const productId of testData.productIds) {
    try {
      await api.products.get(productId); // Verify exists
      await api.products.delete(productId);
    } catch (error) {
      // Product might already be deleted
    }
  }

  // Delete categories
  for (const categoryId of testData.categoryIds) {
    try {
      await api.categories.get(categoryId); // Verify exists
      await api.categories.delete(categoryId);
    } catch (error) {
      // Category might already be deleted
    }
  }

  // Delete users
  for (const userId of testData.userIds) {
    try {
      await api.users.get(userId); // Verify exists
      await api.users.delete(userId);
    } catch (error) {
      // User might already be deleted
    }
  }

  // Clear arrays
  testData.categoryIds = [];
  testData.productIds = [];
  testData.userIds = [];
  testData.saleIds = [];
}

describe('API Integration Tests', () => {
  /**
   * Setup: Run before all tests
   */
  beforeAll(async () => {
    // Verify backend is accessible
    try {
      const health = await api.healthCheck();
      expect(health.status).toBe('ok');
      expect(health.database).toBe('connected');
    } catch (error) {
      throw new Error(
        `Backend not accessible at ${API_URL}. Ensure backend is running with 'npm run dev'`
      );
    }
  });

  /**
   * Cleanup: Run after all tests
   */
  afterAll(async () => {
    await cleanupTestData();
  });

  describe('Category CRUD Integration', () => {
    it('should create a new category via frontend', async () => {
      const input: CreateCategoryInput = {
        name: 'Integration Test Category',
      };

      const category = await api.categories.create(input);

      expect(category).toBeDefined();
      expect(category.id).toBeDefined();
      expect(category.name).toBe(input.name);
      expect(category.createdAt).toBeDefined();
      expect(category.updatedAt).toBeDefined();

      // Store for cleanup
      testData.categoryIds.push(category.id);
    });

    it('should retrieve the created category from backend', async () => {
      expect(testData.categoryIds.length).toBeGreaterThan(0);

      const categoryId = testData.categoryIds[0];
      const category = await api.categories.get(categoryId);

      expect(category).toBeDefined();
      expect(category.id).toBe(categoryId);
      expect(category.name).toBe('Integration Test Category');
    });

    it('should list all categories including the created one', async () => {
      const categories = await api.categories.list();

      expect(categories).toBeInstanceOf(Array);
      expect(categories.length).toBeGreaterThan(0);

      // Find our test category
      const testCategory = categories.find((c) => c.id === testData.categoryIds[0]);
      expect(testCategory).toBeDefined();
      expect(testCategory?.name).toBe('Integration Test Category');
    });

    it('should update category name', async () => {
      expect(testData.categoryIds.length).toBeGreaterThan(0);

      const categoryId = testData.categoryIds[0];
      const updated = await api.categories.update(categoryId, {
        name: 'Updated Integration Test Category',
      });

      expect(updated).toBeDefined();
      expect(updated.id).toBe(categoryId);
      expect(updated.name).toBe('Updated Integration Test Category');

      // Verify change persists
      const verified = await api.categories.get(categoryId);
      expect(verified.name).toBe('Updated Integration Test Category');
    });

    it('should return 404 when getting non-existent category', async () => {
      const fakeId = 'cm0000000000000000000000';

      await expect(api.categories.get(fakeId)).rejects.toThrow(ApiRequestError);
      await expect(api.categories.get(fakeId)).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });

  describe('Product CRUD Integration', () => {
    let testProductId: string;

    it('should create a product with the test category', async () => {
      expect(testData.categoryIds.length).toBeGreaterThan(0);

      const input: CreateProductInput = {
        name: 'Integration Test Product',
        description: 'Product created during integration testing',
        purchasePrice: 10.5,
        salePrice: 15.99,
        stockQuantity: 100,
        categoryId: testData.categoryIds[0],
      };

      const product = await api.products.create(input);

      expect(product).toBeDefined();
      expect(product.id).toBeDefined();
      expect(product.name).toBe(input.name);
      expect(product.description).toBe(input.description);
      expect(product.purchasePrice).toBe(input.purchasePrice);
      expect(product.salePrice).toBe(input.salePrice);
      expect(product.stockQuantity).toBe(input.stockQuantity);
      expect(product.categoryId).toBe(testData.categoryIds[0]);
      expect(product.createdAt).toBeDefined();
      expect(product.updatedAt).toBeDefined();

      // Store for cleanup
      testData.productIds.push(product.id);
      testProductId = product.id;
    });

    it('should retrieve the created product from backend', async () => {
      expect(testProductId).toBeDefined();

      const product = await api.products.get(testProductId);

      expect(product).toBeDefined();
      expect(product.id).toBe(testProductId);
      expect(product.name).toBe('Integration Test Product');
      expect(product.purchasePrice).toBe(10.5);
      expect(product.salePrice).toBe(15.99);
      expect(product.stockQuantity).toBe(100);
    });

    it('should list all products including the created one', async () => {
      const products = await api.products.list();

      expect(products).toBeInstanceOf(Array);
      expect(products.length).toBeGreaterThan(0);

      // Find our test product
      const testProduct = products.find((p) => p.id === testProductId);
      expect(testProduct).toBeDefined();
      expect(testProduct?.name).toBe('Integration Test Product');
      expect(testProduct?.purchasePrice).toBe(10.5);
      expect(testProduct?.salePrice).toBe(15.99);
    });

    it('should filter products by category', async () => {
      expect(testData.categoryIds.length).toBeGreaterThan(0);

      const products = await api.products.list({
        categoryId: testData.categoryIds[0],
      });

      expect(products).toBeInstanceOf(Array);
      expect(products.length).toBeGreaterThan(0);

      // All products should have the same category
      products.forEach((product) => {
        expect(product.categoryId).toBe(testData.categoryIds[0]);
      });

      // Our test product should be in the list
      const testProduct = products.find((p) => p.id === testProductId);
      expect(testProduct).toBeDefined();
    });

    it('should update product details', async () => {
      expect(testProductId).toBeDefined();

      const updated = await api.products.update(testProductId, {
        name: 'Updated Integration Test Product',
        purchasePrice: 12.0,
        salePrice: 18.99,
        stockQuantity: 75,
      });

      expect(updated).toBeDefined();
      expect(updated.id).toBe(testProductId);
      expect(updated.name).toBe('Updated Integration Test Product');
      expect(updated.purchasePrice).toBe(12.0);
      expect(updated.salePrice).toBe(18.99);
      expect(updated.stockQuantity).toBe(75);
    });

    it('should verify changes persist after update', async () => {
      expect(testProductId).toBeDefined();

      const product = await api.products.get(testProductId);

      expect(product.name).toBe('Updated Integration Test Product');
      expect(product.purchasePrice).toBe(12.0);
      expect(product.salePrice).toBe(18.99);
      expect(product.stockQuantity).toBe(75);
    });

    it('should partially update product (name only)', async () => {
      expect(testProductId).toBeDefined();

      const originalProduct = await api.products.get(testProductId);

      const updated = await api.products.update(testProductId, {
        name: 'Partially Updated Product',
      });

      expect(updated).toBeDefined();
      expect(updated.name).toBe('Partially Updated Product');
      expect(updated.purchasePrice).toBe(originalProduct.purchasePrice);
      expect(updated.salePrice).toBe(originalProduct.salePrice);
      expect(updated.stockQuantity).toBe(originalProduct.stockQuantity);
    });

    it('should delete product', async () => {
      expect(testProductId).toBeDefined();

      await api.products.delete(testProductId);

      // Verify deletion by attempting to get - should 404
      await expect(api.products.get(testProductId)).rejects.toThrow(ApiRequestError);
      await expect(api.products.get(testProductId)).rejects.toMatchObject({
        statusCode: 404,
      });

      // Remove from test data (already deleted)
      const index = testData.productIds.indexOf(testProductId);
      if (index > -1) {
        testData.productIds.splice(index, 1);
      }
    });

    it('should verify product removed from list', async () => {
      const products = await api.products.list();

      // Product should not be in the list
      const deletedProduct = products.find((p) => p.id === testProductId);
      expect(deletedProduct).toBeUndefined();
    });

    it('should return 404 when updating non-existent product', async () => {
      const fakeId = 'cm0000000000000000000000';

      await expect(
        api.products.update(fakeId, { name: 'Test' })
      ).rejects.toThrow(ApiRequestError);
      await expect(
        api.products.update(fakeId, { name: 'Test' })
      ).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });

  describe('User CRUD Integration', () => {
    let testUserId: string;

    it('should create a new user', async () => {
      const input: CreateUserInput = {
        name: 'Integration Test User',
        email: 'integration-test@example.com',
        role: 'user',
      };

      const user = await api.users.create(input);

      expect(user).toBeDefined();
      expect(user.id).toBeDefined();
      expect(user.name).toBe(input.name);
      expect(user.email).toBe(input.email);
      expect(user.role).toBe(input.role);
      expect(user.createdAt).toBeDefined();
      expect(user.updatedAt).toBeDefined();

      // Store for cleanup
      testData.userIds.push(user.id);
      testUserId = user.id;
    });

    it('should retrieve the created user', async () => {
      expect(testUserId).toBeDefined();

      const user = await api.users.get(testUserId);

      expect(user).toBeDefined();
      expect(user.id).toBe(testUserId);
      expect(user.name).toBe('Integration Test User');
      expect(user.email).toBe('integration-test@example.com');
    });

    it('should list all users', async () => {
      const users = await api.users.list();

      expect(users).toBeInstanceOf(Array);
      expect(users.length).toBeGreaterThan(0);

      const testUser = users.find((u) => u.id === testUserId);
      expect(testUser).toBeDefined();
    });

    it('should update user details', async () => {
      expect(testUserId).toBeDefined();

      const updated = await api.users.update(testUserId, {
        name: 'Updated Integration Test User',
        role: 'admin',
      });

      expect(updated).toBeDefined();
      expect(updated.name).toBe('Updated Integration Test User');
      expect(updated.role).toBe('admin');
      expect(updated.email).toBe('integration-test@example.com'); // Unchanged

      // Verify persists
      const verified = await api.users.get(testUserId);
      expect(verified.name).toBe('Updated Integration Test User');
      expect(verified.role).toBe('admin');
    });

    it('should delete user', async () => {
      expect(testUserId).toBeDefined();

      await api.users.delete(testUserId);

      // Verify 404
      await expect(api.users.get(testUserId)).rejects.toMatchObject({
        statusCode: 404,
      });

      // Remove from test data
      const index = testData.userIds.indexOf(testUserId);
      if (index > -1) {
        testData.userIds.splice(index, 1);
      }
    });
  });

  describe('Sale CRUD Integration', () => {
    let testProductId: string;
    let testUserId: string;
    let testSaleId: string;

    beforeAll(async () => {
      // Create test product with stock
      const productInput: CreateProductInput = {
        name: 'Sale Test Product',
        purchasePrice: 10.0,
        salePrice: 15.0,
        stockQuantity: 50,
        categoryId: testData.categoryIds[0],
      };

      const product = await api.products.create(productInput);
      testData.productIds.push(product.id);
      testProductId = product.id;

      // Create test user
      const userInput: CreateUserInput = {
        name: 'Sale Test User',
        email: 'saletest@example.com',
      };

      const user = await api.users.create(userInput);
      testData.userIds.push(user.id);
      testUserId = user.id;
    });

    it('should create a sale with stock deduction', async () => {
      expect(testProductId).toBeDefined();
      expect(testUserId).toBeDefined();

      const input: CreateSaleInput = {
        userId: testUserId,
        items: [
          {
            productId: testProductId,
            quantity: 5,
          },
        ],
      };

      const sale = await api.sales.create(input);

      expect(sale).toBeDefined();
      expect(sale.id).toBeDefined();
      expect(sale.userId).toBe(testUserId);
      expect(sale.items).toHaveLength(1);
      expect(sale.items[0].productId).toBe(testProductId);
      expect(sale.items[0].quantity).toBe(5);
      expect(sale.items[0].price).toBe(15.0); // Product's sale price
      expect(sale.total).toBe(75.0); // 5 * 15.0
      expect(sale.createdAt).toBeDefined();

      testData.saleIds.push(sale.id);
      testSaleId = sale.id;
    });

    it('should verify stock was deducted after sale', async () => {
      expect(testProductId).toBeDefined();

      const product = await api.products.get(testProductId);

      expect(product.stockQuantity).toBe(45); // Started with 50, sold 5
    });

    it('should retrieve the created sale', async () => {
      expect(testSaleId).toBeDefined();

      const sale = await api.sales.get(testSaleId);

      expect(sale).toBeDefined();
      expect(sale.id).toBe(testSaleId);
      expect(sale.total).toBe(75.0);
      expect(sale.items).toHaveLength(1);
    });

    it('should list all sales', async () => {
      const sales = await api.sales.list();

      expect(sales).toBeInstanceOf(Array);
      expect(sales.length).toBeGreaterThan(0);

      const testSale = sales.find((s) => s.id === testSaleId);
      expect(testSale).toBeDefined();
    });

    it('should reject sale with insufficient stock', async () => {
      expect(testProductId).toBeDefined();
      expect(testUserId).toBeDefined();

      const input: CreateSaleInput = {
        userId: testUserId,
        items: [
          {
            productId: testProductId,
            quantity: 100, // More than available (45)
          },
        ],
      };

      await expect(api.sales.create(input)).rejects.toThrow(ApiRequestError);
      await expect(api.sales.create(input)).rejects.toMatchObject({
        statusCode: 422, // Validation error
      });
    });

    it('should verify stock unchanged after failed sale', async () => {
      expect(testProductId).toBeDefined();

      const product = await api.products.get(testProductId);

      // Stock should still be 45 (not deducted from failed sale)
      expect(product.stockQuantity).toBe(45);
    });

    it('should create sale with multiple products', async () => {
      // Create another product
      const productInput: CreateProductInput = {
        name: 'Second Sale Test Product',
        purchasePrice: 20.0,
        salePrice: 25.0,
        stockQuantity: 30,
        categoryId: testData.categoryIds[0],
      };

      const product2 = await api.products.create(productInput);
      testData.productIds.push(product2.id);

      const input: CreateSaleInput = {
        userId: testUserId,
        items: [
          {
            productId: testProductId,
            quantity: 3,
          },
          {
            productId: product2.id,
            quantity: 2,
          },
        ],
      };

      const sale = await api.sales.create(input);

      expect(sale.items).toHaveLength(2);
      expect(sale.total).toBe(95.0); // (3 * 15.0) + (2 * 25.0) = 45 + 50

      // Verify stock deductions
      const product1 = await api.products.get(testProductId);
      expect(product1.stockQuantity).toBe(42); // 45 - 3

      const product2Updated = await api.products.get(product2.id);
      expect(product2Updated.stockQuantity).toBe(28); // 30 - 2
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle validation errors with detailed messages', async () => {
      // Try to create product with invalid data
      const invalidInput = {
        name: '', // Empty name
        purchasePrice: -5, // Negative price
        salePrice: 0, // Zero price
        stockQuantity: -10, // Negative stock
        categoryId: 'invalid-id',
      };

      await expect(
        api.products.create(invalidInput as CreateProductInput)
      ).rejects.toThrow(ApiRequestError);
    });

    it('should handle duplicate category names', async () => {
      // Create category
      const category1 = await api.categories.create({
        name: 'Duplicate Test Category',
      });
      testData.categoryIds.push(category1.id);

      // Try to create duplicate
      await expect(
        api.categories.create({
          name: 'Duplicate Test Category',
        })
      ).rejects.toMatchObject({
        statusCode: 409, // Conflict
      });
    });

    it('should handle foreign key violations', async () => {
      // Try to create product with non-existent category
      const invalidInput: CreateProductInput = {
        name: 'Invalid Product',
        purchasePrice: 10.0,
        salePrice: 15.0,
        stockQuantity: 5,
        categoryId: 'cm0000000000000000000000', // Non-existent
      };

      await expect(api.products.create(invalidInput)).rejects.toThrow();
    });

    it('should provide user-friendly error messages', async () => {
      try {
        await api.products.get('cm0000000000000000000000');
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(ApiRequestError);

        const apiError = error as ApiRequestError;
        expect(apiError.statusCode).toBe(404);

        const userMessage = api.getUserMessage(error);
        expect(userMessage).toBeDefined();
        expect(typeof userMessage).toBe('string');
      }
    });
  });

  describe('Complete CRUD Flow Integration', () => {
    /**
     * This test follows the exact verification steps from the subtask:
     * 1. Create category via frontend
     * 2. Verify category appears in backend
     * 3. Create product with new category
     * 4. Verify product shows in frontend list
     * 5. Update product
     * 6. Verify changes persist
     * 7. Delete product
     * 8. Verify product removed
     */
    it('should complete full CRUD flow end-to-end', async () => {
      // Step 1: Create category via frontend
      const category = await api.categories.create({
        name: 'E2E Test Category',
      });
      testData.categoryIds.push(category.id);

      expect(category.id).toBeDefined();
      expect(category.name).toBe('E2E Test Category');

      // Step 2: Verify category appears in backend
      const retrievedCategory = await api.categories.get(category.id);
      expect(retrievedCategory.id).toBe(category.id);
      expect(retrievedCategory.name).toBe('E2E Test Category');

      // Step 3: Create product with new category
      const product = await api.products.create({
        name: 'E2E Test Product',
        description: 'Testing complete CRUD flow',
        purchasePrice: 25.0,
        salePrice: 35.0,
        stockQuantity: 20,
        categoryId: category.id,
      });
      testData.productIds.push(product.id);

      expect(product.id).toBeDefined();
      expect(product.name).toBe('E2E Test Product');
      expect(product.categoryId).toBe(category.id);

      // Step 4: Verify product shows in frontend list
      const products = await api.products.list();
      const foundProduct = products.find((p) => p.id === product.id);
      expect(foundProduct).toBeDefined();
      expect(foundProduct?.name).toBe('E2E Test Product');

      // Step 5: Update product
      const updatedProduct = await api.products.update(product.id, {
        name: 'Updated E2E Test Product',
        purchasePrice: 28.0,
        salePrice: 39.0,
        stockQuantity: 15,
      });

      expect(updatedProduct.name).toBe('Updated E2E Test Product');
      expect(updatedProduct.purchasePrice).toBe(28.0);
      expect(updatedProduct.salePrice).toBe(39.0);
      expect(updatedProduct.stockQuantity).toBe(15);

      // Step 6: Verify changes persist
      const verifiedProduct = await api.products.get(product.id);
      expect(verifiedProduct.name).toBe('Updated E2E Test Product');
      expect(verifiedProduct.purchasePrice).toBe(28.0);
      expect(verifiedProduct.salePrice).toBe(39.0);
      expect(verifiedProduct.stockQuantity).toBe(15);

      // Step 7: Delete product
      await api.products.delete(product.id);

      // Step 8: Verify product removed
      await expect(api.products.get(product.id)).rejects.toMatchObject({
        statusCode: 404,
      });

      const finalProducts = await api.products.list();
      const deletedProduct = finalProducts.find((p) => p.id === product.id);
      expect(deletedProduct).toBeUndefined();
    });
  });
});
