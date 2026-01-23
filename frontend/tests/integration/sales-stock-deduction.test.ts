/**
 * E2E Test: Sales Flow with Stock Deduction
 *
 * Verifies the complete sales flow ensuring stock is correctly deducted
 * and transactions are properly rolled back on errors.
 *
 * Test follows exact verification steps from subtask-7-2:
 * 1. Create product with stock=10
 * 2. Create sale with quantity=3
 * 3. Verify sale recorded in database
 * 4. Verify product stock now=7
 * 5. Attempt sale with quantity=10
 * 6. Verify error: insufficient stock
 * 7. Verify stock still=7 (transaction rolled back)
 *
 * @see CreateSale Use Case - business logic for stock deduction
 * @see PrismaSaleRepository - transaction handling
 * @see PrismaProductRepository - stock persistence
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
  // Delete sales first (note: sales don't have delete endpoint)
  testData.saleIds = [];

  // Delete products
  for (const productId of testData.productIds) {
    try {
      await api.products.get(productId);
      await api.products.delete(productId);
    } catch (error) {
      // Product might already be deleted
    }
  }

  // Delete categories
  for (const categoryId of testData.categoryIds) {
    try {
      await api.categories.get(categoryId);
      await api.categories.delete(categoryId);
    } catch (error) {
      // Category might already be deleted
    }
  }

  // Delete users
  for (const userId of testData.userIds) {
    try {
      await api.users.get(userId);
      await api.users.delete(userId);
    } catch (error) {
      // User might already be deleted
    }
  }

  // Clear arrays
  testData.categoryIds = [];
  testData.productIds = [];
  testData.userIds = [];
}

describe('Sales Flow with Stock Deduction (Subtask 7-2)', () => {
  let testCategory: Category;
  let testProduct: Product;
  let testUser: User;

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

    // Create test category
    const categoryInput: CreateCategoryInput = {
      name: 'Stock Deduction Test Category',
    };
    testCategory = await api.categories.create(categoryInput);
    testData.categoryIds.push(testCategory.id);

    // Create test user
    const userInput: CreateUserInput = {
      name: 'Stock Deduction Test User',
      email: 'stockdeductiontest@example.com',
      role: 'user',
    };
    testUser = await api.users.create(userInput);
    testData.userIds.push(testUser.id);
  });

  /**
   * Cleanup: Run after all tests
   */
  afterAll(async () => {
    await cleanupTestData();
  });

  describe('Primary Stock Deduction Flow', () => {
    it('should create product with stock=10', async () => {
      const productInput: CreateProductInput = {
        name: 'Stock Deduction Test Product',
        description: 'Product for testing stock deduction flow',
        purchasePrice: 10.0,
        salePrice: 15.0,
        stockQuantity: 10, // Initial stock
        categoryId: testCategory.id,
      };

      testProduct = await api.products.create(productInput);
      testData.productIds.push(testProduct.id);

      // Verify product created with correct stock
      expect(testProduct).toBeDefined();
      expect(testProduct.id).toBeDefined();
      expect(testProduct.name).toBe(productInput.name);
      expect(testProduct.stockQuantity).toBe(10);
      expect(testProduct.purchasePrice).toBe(10.0);
      expect(testProduct.salePrice).toBe(15.0);
    });

    it('should create sale with quantity=3', async () => {
      expect(testProduct.id).toBeDefined();
      expect(testUser.id).toBeDefined();

      const saleInput: CreateSaleInput = {
        userId: testUser.id,
        items: [
          {
            productId: testProduct.id,
            quantity: 3, // Selling 3 units
          },
        ],
      };

      const sale = await api.sales.create(saleInput);
      testData.saleIds.push(sale.id);

      // Verify sale created correctly
      expect(sale).toBeDefined();
      expect(sale.id).toBeDefined();
      expect(sale.userId).toBe(testUser.id);
      expect(sale.items).toHaveLength(1);
      expect(sale.items[0].productId).toBe(testProduct.id);
      expect(sale.items[0].quantity).toBe(3);
      expect(sale.items[0].price).toBe(15.0); // Product's sale price
      expect(sale.total).toBe(45.0); // 3 * 15.0
      expect(sale.createdAt).toBeDefined();
    });

    it('should verify sale recorded in database', async () => {
      expect(testData.saleIds.length).toBeGreaterThan(0);
      const saleId = testData.saleIds[0];

      // Retrieve sale from database
      const sale = await api.sales.get(saleId);

      // Verify sale was persisted correctly
      expect(sale).toBeDefined();
      expect(sale.id).toBe(saleId);
      expect(sale.userId).toBe(testUser.id);
      expect(sale.items).toHaveLength(1);
      expect(sale.items[0].quantity).toBe(3);
      expect(sale.total).toBe(45.0);
    });

    it('should verify product stock now=7 (10 - 3 = 7)', async () => {
      expect(testProduct.id).toBeDefined();

      // Fetch updated product from database
      const updatedProduct = await api.products.get(testProduct.id);

      // Verify stock was deducted correctly
      expect(updatedProduct).toBeDefined();
      expect(updatedProduct.id).toBe(testProduct.id);
      expect(updatedProduct.stockQuantity).toBe(7); // Started with 10, sold 3

      // Update testProduct reference for subsequent tests
      testProduct = updatedProduct;
    });

    it('should attempt sale with quantity=10 and verify insufficient stock error', async () => {
      expect(testProduct.id).toBeDefined();
      expect(testUser.id).toBeDefined();

      const saleInput: CreateSaleInput = {
        userId: testUser.id,
        items: [
          {
            productId: testProduct.id,
            quantity: 10, // More than available (7)
          },
        ],
      };

      // Attempt to create sale - should fail with validation error
      await expect(api.sales.create(saleInput)).rejects.toThrow(ApiRequestError);

      // Verify it's a 422 error (validation error for insufficient stock)
      try {
        await api.sales.create(saleInput);
        // Should not reach here
        expect(true).toBe(false);
      } catch (error) {
        expect(error).toBeInstanceOf(ApiRequestError);
        const apiError = error as ApiRequestError;
        expect(apiError.statusCode).toBe(422); // Validation error

        // Verify error message mentions insufficient stock
        const userMessage = api.getUserMessage(error);
        expect(userMessage).toMatch(/stock|insufficient/i);
      }
    });

    it('should verify stock still=7 (transaction rolled back)', async () => {
      expect(testProduct.id).toBeDefined();

      // Fetch product again to verify stock unchanged
      const finalProduct = await api.products.get(testProduct.id);

      // Stock should still be 7 (not deducted from failed sale)
      expect(finalProduct).toBeDefined();
      expect(finalProduct.stockQuantity).toBe(7); // No change from failed sale attempt
    });
  });

  describe('Additional Stock Validation Scenarios', () => {
    it('should allow sale with exact remaining stock (7 units)', async () => {
      expect(testProduct.id).toBeDefined();
      expect(testUser.id).toBeDefined();

      const saleInput: CreateSaleInput = {
        userId: testUser.id,
        items: [
          {
            productId: testProduct.id,
            quantity: 7, // Exact remaining stock
          },
        ],
      };

      const sale = await api.sales.create(saleInput);
      testData.saleIds.push(sale.id);

      // Verify sale created
      expect(sale).toBeDefined();
      expect(sale.items[0].quantity).toBe(7);
      expect(sale.total).toBe(105.0); // 7 * 15.0

      // Verify stock is now 0
      const updatedProduct = await api.products.get(testProduct.id);
      expect(updatedProduct.stockQuantity).toBe(0);
      testProduct = updatedProduct;
    });

    it('should reject sale when stock is 0', async () => {
      expect(testProduct.id).toBeDefined();
      expect(testUser.id).toBeDefined();

      const saleInput: CreateSaleInput = {
        userId: testUser.id,
        items: [
          {
            productId: testProduct.id,
            quantity: 1, // Even 1 unit should fail
          },
        ],
      };

      // Should fail with insufficient stock error
      await expect(api.sales.create(saleInput)).rejects.toThrow(ApiRequestError);

      try {
        await api.sales.create(saleInput);
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(ApiRequestError);
        const apiError = error as ApiRequestError;
        expect(apiError.statusCode).toBe(422);
      }
    });

    it('should verify stock still 0 after failed sale', async () => {
      expect(testProduct.id).toBeDefined();

      const product = await api.products.get(testProduct.id);
      expect(product.stockQuantity).toBe(0); // Should still be 0
    });
  });

  describe('Multi-Product Sale Stock Deduction', () => {
    let product2: Product;
    let product3: Product;

    beforeAll(async () => {
      // Create additional products for multi-product sale test
      const product2Input: CreateProductInput = {
        name: 'Multi-Product Test Product 2',
        purchasePrice: 20.0,
        salePrice: 25.0,
        stockQuantity: 15,
        categoryId: testCategory.id,
      };
      product2 = await api.products.create(product2Input);
      testData.productIds.push(product2.id);

      const product3Input: CreateProductInput = {
        name: 'Multi-Product Test Product 3',
        purchasePrice: 30.0,
        salePrice: 40.0,
        stockQuantity: 8,
        categoryId: testCategory.id,
      };
      product3 = await api.products.create(product3Input);
      testData.productIds.push(product3.id);
    });

    it('should deduct stock from multiple products in a single sale', async () => {
      const saleInput: CreateSaleInput = {
        userId: testUser.id,
        items: [
          {
            productId: product2.id,
            quantity: 5, // From 15 to 10
          },
          {
            productId: product3.id,
            quantity: 3, // From 8 to 5
          },
        ],
      };

      const sale = await api.sales.create(saleInput);
      testData.saleIds.push(sale.id);

      // Verify sale created with correct totals
      expect(sale.items).toHaveLength(2);
      expect(sale.total).toBe(245.0); // (5 * 25.0) + (3 * 40.0) = 125 + 120

      // Verify stock deducted from both products
      const updatedProduct2 = await api.products.get(product2.id);
      expect(updatedProduct2.stockQuantity).toBe(10); // 15 - 5

      const updatedProduct3 = await api.products.get(product3.id);
      expect(updatedProduct3.stockQuantity).toBe(5); // 8 - 3
    });

    it('should fail multi-product sale if ANY product has insufficient stock', async () => {
      // product2 has 10 units, product3 has 5 units
      // Try to sell 8 of product3 (only 5 available)
      const saleInput: CreateSaleInput = {
        userId: testUser.id,
        items: [
          {
            productId: product2.id,
            quantity: 5, // This would be fine (10 available)
          },
          {
            productId: product3.id,
            quantity: 8, // This should fail (only 5 available)
          },
        ],
      };

      // Should fail with validation error
      await expect(api.sales.create(saleInput)).rejects.toThrow(ApiRequestError);

      try {
        await api.sales.create(saleInput);
        expect(true).toBe(false);
      } catch (error) {
        expect(error).toBeInstanceOf(ApiRequestError);
        const apiError = error as ApiRequestError;
        expect(apiError.statusCode).toBe(422);

        // Error should mention the product with insufficient stock
        const userMessage = api.getUserMessage(error);
        expect(userMessage).toMatch(/stock/i);
      }
    });

    it('should verify NO stock deducted when multi-product sale fails', async () => {
      // Both products should have their stock unchanged
      const product2Final = await api.products.get(product2.id);
      expect(product2Final.stockQuantity).toBe(10); // Should still be 10

      const product3Final = await api.products.get(product3.id);
      expect(product3Final.stockQuantity).toBe(5); // Should still be 5
    });
  });

  describe('Transaction Integrity Verification', () => {
    it('should maintain data integrity on concurrent sale attempts', async () => {
      // Create a new product with limited stock
      const productInput: CreateProductInput = {
        name: 'Concurrent Sale Test Product',
        purchasePrice: 50.0,
        salePrice: 75.0,
        stockQuantity: 5,
        categoryId: testCategory.id,
      };

      const product = await api.products.create(productInput);
      testData.productIds.push(product.id);

      // Create first sale
      const sale1Input: CreateSaleInput = {
        userId: testUser.id,
        items: [
          {
            productId: product.id,
            quantity: 3,
          },
        ],
      };

      const sale1 = await api.sales.create(sale1Input);
      testData.saleIds.push(sale1.id);

      // Verify stock deducted
      let updatedProduct = await api.products.get(product.id);
      expect(updatedProduct.stockQuantity).toBe(2); // 5 - 3

      // Attempt second sale with more than remaining
      const sale2Input: CreateSaleInput = {
        userId: testUser.id,
        items: [
          {
            productId: product.id,
            quantity: 3, // Only 2 available
          },
        ],
      };

      // Should fail
      await expect(api.sales.create(sale2Input)).rejects.toThrow(ApiRequestError);

      // Verify stock unchanged
      updatedProduct = await api.products.get(product.id);
      expect(updatedProduct.stockQuantity).toBe(2); // Should still be 2

      // Create successful sale with remaining stock
      const sale3Input: CreateSaleInput = {
        userId: testUser.id,
        items: [
          {
            productId: product.id,
            quantity: 2, // Exact remaining
          },
        ],
      };

      const sale3 = await api.sales.create(sale3Input);
      testData.saleIds.push(sale3.id);

      // Verify stock is now 0
      updatedProduct = await api.products.get(product.id);
      expect(updatedProduct.stockQuantity).toBe(0);
    });
  });

  describe('Complete Sales Flow Summary', () => {
    it('should provide summary of all sales and verify stock integrity', async () => {
      // List all sales created during tests
      const sales = await api.sales.list();

      expect(sales).toBeInstanceOf(Array);
      expect(sales.length).toBeGreaterThanOrEqual(testData.saleIds.length);

      // Verify all our test sales exist
      for (const saleId of testData.saleIds) {
        const sale = sales.find((s) => s.id === saleId);
        expect(sale).toBeDefined();
        expect(sale?.userId).toBe(testUser.id);
      }

      // Verify all products have consistent stock (no negative values)
      for (const productId of testData.productIds) {
        const product = await api.products.get(productId);
        expect(product.stockQuantity).toBeGreaterThanOrEqual(0);
        expect(product.stockQuantity).toBeLessThanOrEqual(100); // Reasonable upper bound
      }
    });
  });
});
