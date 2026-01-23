/**
 * E2E Test: Stock Validation Flow
 *
 * Verifies stock management and validation:
 * 1. Create product with specific stock quantity
 * 2. Attempt sale with quantity exceeding stock
 * 3. Verify error message shows insufficient stock
 * 4. Verify stock remains unchanged after failed sale
 * 5. Process successful sale
 * 6. Verify stock is correctly reduced
 *
 * @see backend/src/use-cases/CreateSale.ts - Stock validation logic
 * @see frontend/components/sales/SaleForm.tsx - Stock validation UI
 */

import { test, expect } from '@playwright/test';

test.describe('Stock Validation Flow', () => {
  const testCategory = {
    name: 'Stock Test Category',
  };

  const testProduct = {
    name: 'Stock Test Product',
    purchasePrice: '50.00',
    salePrice: '100.00',
    stockQuantity: '10', // Only 10 items in stock
  };

  const testUser = {
    name: 'Stock Test User',
    email: 'stocktest@example.com',
    role: 'user',
  };

  test.beforeEach(async ({ page }) => {
    // Navigate to the home page
    await page.goto('/');

    // Setup: Create category
    await page.click('text=Categories');
    await page.waitForURL('**/categories');

    const categoryExists = await page.getByText(testCategory.name).count();
    if (categoryExists === 0) {
      await page.click('text=New Category');
      await page.fill('input[name="name"]', testCategory.name);
      await page.click('button[type="submit"]');
      await page.waitForURL('**/categories');
    }

    // Setup: Create user
    await page.click('text=Users');
    await page.waitForURL('**/users');

    const userExists = await page.getByText(testUser.email).count();
    if (userExists === 0) {
      await page.click('text=New User');
      await page.fill('input[name="name"]', testUser.name);
      await page.fill('input[name="email"]', testUser.email);
      await page.click('button[type="submit"]');
      await page.waitForURL('**/users');
    }
  });

  test('should prevent sale when stock quantity is insufficient', async ({ page }) => {
    // Create product with limited stock
    await page.click('text=Products');
    await page.waitForURL('**/products');

    const productExists = await page.getByText(testProduct.name).count();
    if (productExists === 0) {
      await page.click('text=New Product');
      await page.waitForURL('**/products/new');

      await page.fill('input[name="name"]', testProduct.name);
      await page.fill('input[name="purchasePrice"]', testProduct.purchasePrice);
      await page.fill('input[name="salePrice"]', testProduct.salePrice);
      await page.fill('input[name="stockQuantity"]', testProduct.stockQuantity);
      await page.click('select[name="categoryId"]');
      await page.click(`option:has-text("${testCategory.name}")`);
      await page.click('button[type="submit"]');
      await page.waitForURL('**/products');
    }

    // Verify initial stock is 10
    await expect(page.getByText(testProduct.name)).toBeVisible();
    await expect(page.getByText('10')).toBeVisible();

    // Navigate to sales and attempt to sell more than available
    await page.click('text=Sales');
    await page.waitForURL('**/sales');
    await page.click('text=New Sale');
    await page.waitForURL('**/sales/new');

    // Select user
    await page.click('select[name="userId"]');
    await page.click(`option:has-text("${testUser.name}")`);

    // Select product
    await page.click('select[name="productId"]');
    await page.click(`option:has-text("${testProduct.name}")`);

    // Verify stock info is displayed
    await expect(page.getByText(`Stock: ${testProduct.stockQuantity}`)).toBeVisible();

    // Try to sell 15 items (only 10 in stock)
    await page.fill('input[name="quantity"]', '15');

    // Try to submit
    await page.click('button[type="submit"]');

    // Verify error message
    await expect(page.getByText(/insufficient stock|not enough items/i)).toBeVisible();
    await expect(page.getByText(/only 10 items available/i)).toBeVisible();

    // Navigate back to products and verify stock is still 10
    await page.click('text=Products');
    await page.waitForURL('**/products');

    // Reload to ensure we have latest data
    await page.reload();

    await expect(page.getByText(testProduct.name)).toBeVisible();
    await expect(page.getByText('10')).toBeVisible();
  });

  test('should allow sale with exact stock quantity', async ({ page }) => {
    // Create product with 5 items
    const exactStockProduct = {
      name: 'Exact Stock Product',
      purchasePrice: '30.00',
      salePrice: '60.00',
      stockQuantity: '5',
    };

    await page.click('text=Products');
    await page.waitForURL('**/products');

    const productExists = await page.getByText(exactStockProduct.name).count();
    if (productExists === 0) {
      await page.click('text=New Product');
      await page.fill('input[name="name"]', exactStockProduct.name);
      await page.fill('input[name="purchasePrice"]', exactStockProduct.purchasePrice);
      await page.fill('input[name="salePrice"]', exactStockProduct.salePrice);
      await page.fill('input[name="stockQuantity"]', exactStockProduct.stockQuantity);
      await page.click('select[name="categoryId"]');
      await page.click(`option:has-text("${testCategory.name}")`);
      await page.click('button[type="submit"]');
      await page.waitForURL('**/products');
    }

    // Create sale with exact stock quantity
    await page.click('text=Sales');
    await page.waitForURL('**/sales');
    await page.click('text=New Sale');
    await page.waitForURL('**/sales/new');

    await page.click('select[name="userId"]');
    await page.click(`option:has-text("${testUser.name}")`);

    await page.click('select[name="productId"]');
    await page.click(`option:has-text("${exactStockProduct.name}")`);

    await page.fill('input[name="quantity"]', '5'); // Exact stock

    await page.click('button[type="submit"]');

    // Verify success
    await page.waitForURL('**/sales');
    await expect(page.getByText('Sale created successfully')).toBeVisible();

    // Verify stock is now 0
    await page.click('text=Products');
    await page.waitForURL('**/products');
    await page.reload();

    await expect(page.getByText(exactStockProduct.name)).toBeVisible();
    await expect(page.getByText('0')).toBeVisible();
  });

  test('should reduce stock after successful sale', async ({ page }) => {
    // Create product
    await page.click('text=Products');
    await page.waitForURL('**/products');

    const productExists = await page.getByText(testProduct.name).count();
    if (productExists === 0) {
      await page.click('text=New Product');
      await page.fill('input[name="name"]', testProduct.name);
      await page.fill('input[name="purchasePrice"]', testProduct.purchasePrice);
      await page.fill('input[name="salePrice"]', testProduct.salePrice);
      await page.fill('input[name="stockQuantity"]', testProduct.stockQuantity);
      await page.click('select[name="categoryId"]');
      await page.click(`option:has-text("${testCategory.name}")`);
      await page.click('button[type="submit"]');
      await page.waitForURL('**/products');
    }

    // Verify initial stock
    await page.reload();
    await expect(page.getByText('10')).toBeVisible();

    // Create sale with 3 items
    await page.click('text=Sales');
    await page.waitForURL('**/sales');
    await page.click('text=New Sale');
    await page.waitForURL('**/sales/new');

    await page.click('select[name="userId"]');
    await page.click(`option:has-text("${testUser.name}")`);

    await page.click('select[name="productId"]');
    await page.click(`option:has-text("${testProduct.name}")`);

    await page.fill('input[name="quantity"]', '3');

    await page.click('button[type="submit"]');

    // Verify success
    await page.waitForURL('**/sales');
    await expect(page.getByText('Sale created successfully')).toBeVisible();

    // Verify stock reduced from 10 to 7
    await page.click('text=Products');
    await page.waitForURL('**/products');
    await page.reload();

    await expect(page.getByText(testProduct.name)).toBeVisible();
    await expect(page.getByText('7')).toBeVisible();
  });

  test('should show low stock indicator', async ({ page }) => {
    // Create product with low stock
    const lowStockProduct = {
      name: 'Low Stock Product',
      purchasePrice: '20.00',
      salePrice: '40.00',
      stockQuantity: '3',
    };

    await page.click('text=Products');
    await page.waitForURL('**/products');

    const productExists = await page.getByText(lowStockProduct.name).count();
    if (productExists === 0) {
      await page.click('text=New Product');
      await page.fill('input[name="name"]', lowStockProduct.name);
      await page.fill('input[name="purchasePrice"]', lowStockProduct.purchasePrice);
      await page.fill('input[name="salePrice"]', lowStockProduct.salePrice);
      await page.fill('input[name="stockQuantity"]', lowStockProduct.stockQuantity);
      await page.click('select[name="categoryId"]');
      await page.click(`option:has-text("${testCategory.name}")`);
      await page.click('button[type="submit"]');
      await page.waitForURL('**/products');
    }

    // Verify low stock badge appears
    await expect(page.getByText(lowStockProduct.name)).toBeVisible();
    await expect(page.getByText(/low stock|baixo estoque/i)).toBeVisible();
  });

  test('should show out of stock indicator', async ({ page }) => {
    // Create product with zero stock
    const outOfStockProduct = {
      name: 'Out of Stock Product',
      purchasePrice: '15.00',
      salePrice: '30.00',
      stockQuantity: '0',
    };

    await page.click('text=Products');
    await page.waitForURL('**/products');

    const productExists = await page.getByText(outOfStockProduct.name).count();
    if (productExists === 0) {
      await page.click('text=New Product');
      await page.fill('input[name="name"]', outOfStockProduct.name);
      await page.fill('input[name="purchasePrice"]', outOfStockProduct.purchasePrice);
      await page.fill('input[name="salePrice"]', outOfStockProduct.salePrice);
      await page.fill('input[name="stockQuantity"]', outOfStockProduct.stockQuantity);
      await page.click('select[name="categoryId"]');
      await page.click(`option:has-text("${testCategory.name}")`);
      await page.click('button[type="submit"]');
      await page.waitForURL('**/products');
    }

    // Verify out of stock badge appears
    await expect(page.getByText(outOfStockProduct.name)).toBeVisible();
    await expect(page.getByText(/out of stock|sem estoque/i)).toBeVisible();
  });

  test('should display stock quantity in product dropdown during sale', async ({ page }) => {
    // Create product
    await page.click('text=Products');
    await page.waitForURL('**/products');

    const productExists = await page.getByText(testProduct.name).count();
    if (productExists === 0) {
      await page.click('text=New Product');
      await page.fill('input[name="name"]', testProduct.name);
      await page.fill('input[name="purchasePrice"]', testProduct.purchasePrice);
      await page.fill('input[name="salePrice"]', testProduct.salePrice);
      await page.fill('input[name="stockQuantity"]', testProduct.stockQuantity);
      await page.click('select[name="categoryId"]');
      await page.click(`option:has-text("${testCategory.name}")`);
      await page.click('button[type="submit"]');
      await page.waitForURL('**/products');
    }

    // Navigate to new sale
    await page.click('text=Sales');
    await page.waitForURL('**/sales');
    await page.click('text=New Sale');
    await page.waitForURL('**/sales/new');

    // Select user
    await page.click('select[name="userId"]');
    await page.click(`option:has-text("${testUser.name}")`);

    // Click product dropdown to see options
    await page.click('select[name="productId"]');

    // Verify stock info is displayed in dropdown
    await expect(page.getByText(/stock: 10|estoque: 10/i)).toBeVisible();
  });
});
