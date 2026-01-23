/**
 * E2E Test: Product Creation Flow
 *
 * Verifies the complete product creation workflow:
 * 1. Navigate to products page
 * 2. Click "New Product" button
 * 3. Fill form with name, purchase price, sale price, category
 * 4. Submit
 * 5. Verify product appears in list with both prices displayed
 *
 * @see frontend/app/products/page.tsx - Products list page
 * @see frontend/app/products/new/page.tsx - Product creation page
 * @see frontend/components/products/ProductForm.tsx - Product form component
 */

import { test, expect } from '@playwright/test';

/**
 * Test data for product creation
 */
const testProduct = {
  name: 'Wireless Mouse',
  description: 'Ergonomic wireless mouse with RGB lighting',
  purchasePrice: '45.00',
  salePrice: '89.90',
  stockQuantity: '50',
};

const testCategory = {
  name: 'Electronics',
};

test.describe('Product Creation Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the home page
    await page.goto('/');
  });

  test('should create a product with both purchase and sale prices', async ({ page }) => {
    // Step 1: Create a category first (required for product)
    await page.click('text=Categories');
    await page.waitForURL('**/categories');

    // Check if category already exists, if not create it
    const categoryExists = await page.getByText(testCategory.name).count();

    if (categoryExists === 0) {
      await page.click('text=New Category');
      await page.waitForURL('**/categories/new');

      // Fill category form
      await page.fill('input[name="name"]', testCategory.name);
      await page.click('button[type="submit"]');

      // Wait for success and redirect
      await page.waitForURL('**/categories');
      await expect(page.getByText('Category created successfully')).toBeVisible();
    }

    // Step 2: Navigate to products page
    await page.click('text=Products');
    await page.waitForURL('**/products');

    // Step 3: Click "New Product" button
    await page.click('text=New Product');
    await page.waitForURL('**/products/new');

    // Step 4: Fill product form
    await page.fill('input[name="name"]', testProduct.name);
    await page.fill('textarea[name="description"]', testProduct.description);
    await page.fill('input[name="purchasePrice"]', testProduct.purchasePrice);
    await page.fill('input[name="salePrice"]', testProduct.salePrice);
    await page.fill('input[name="stockQuantity"]', testProduct.stockQuantity);

    // Select category from dropdown
    await page.click('select[name="categoryId"]');
    await page.click(`option:has-text("${testCategory.name}")`);

    // Step 5: Submit form
    await page.click('button[type="submit"]');

    // Step 6: Verify success message and redirect
    await page.waitForURL('**/products');
    await expect(page.getByText('Product created successfully')).toBeVisible();

    // Step 7: Verify product appears in list with both prices
    await expect(page.getByText(testProduct.name)).toBeVisible();
    await expect(page.getByText('R$ 45,00')).toBeVisible(); // Purchase price
    await expect(page.getByText('R$ 89,90')).toBeVisible(); // Sale price
    await expect(page.getByText('50')).toBeVisible(); // Stock quantity
  });

  test('should show validation errors for invalid product data', async ({ page }) => {
    // Navigate to new product page
    await page.click('text=Products');
    await page.waitForURL('**/products');
    await page.click('text=New Product');
    await page.waitForURL('**/products/new');

    // Try to submit empty form
    await page.click('button[type="submit"]');

    // Verify validation errors appear
    await expect(page.getByText('Name is required')).toBeVisible();
    await expect(page.getByText('Purchase price is required')).toBeVisible();
    await expect(page.getByText('Sale price is required')).toBeVisible();
    await expect(page.getByText('Stock quantity is required')).toBeVisible();
    await expect(page.getByText('Category is required')).toBeVisible();
  });

  test('should prevent negative or zero prices', async ({ page }) => {
    // Navigate to new product page
    await page.click('text=Products');
    await page.waitForURL('**/products');
    await page.click('text=New Product');
    await page.waitForURL('**/products/new');

    // Fill with negative purchase price
    await page.fill('input[name="name"]', 'Test Product');
    await page.fill('input[name="purchasePrice"]', '-10.00');
    await page.fill('input[name="salePrice"]', '20.00');
    await page.fill('input[name="stockQuantity"]', '10');

    // Try to submit
    await page.click('button[type="submit"]');

    // Verify error message
    await expect(page.getByText('Purchase price must be positive')).toBeVisible();
  });

  test('should prevent negative stock quantity', async ({ page }) => {
    // Navigate to new product page
    await page.click('text=Products');
    await page.waitForURL('**/products');
    await page.click('text=New Product');
    await page.waitForURL('**/products/new');

    // Fill with negative stock
    await page.fill('input[name="name"]', 'Test Product');
    await page.fill('input[name="purchasePrice"]', '10.00');
    await page.fill('input[name="salePrice"]', '20.00');
    await page.fill('input[name="stockQuantity"]', '-5');

    // Try to submit
    await page.click('button[type="submit"]');

    // Verify error message
    await expect(page.getByText('Stock quantity cannot be negative')).toBeVisible();
  });

  test('should display profit margin badge', async ({ page }) => {
    // First create a category if needed
    await page.goto('/categories');
    const categoryExists = await page.getByText(testCategory.name).count();

    if (categoryExists === 0) {
      await page.click('text=New Category');
      await page.fill('input[name="name"]', testCategory.name);
      await page.click('button[type="submit"]');
      await page.waitForURL('**/categories');
    }

    // Create a product with high profit margin
    await page.goto('/products/new');
    await page.fill('input[name="name"]', 'High Margin Product');
    await page.fill('textarea[name="description"]', 'Test description');
    await page.fill('input[name="purchasePrice"]', '50.00');
    await page.fill('input[name="salePrice"]', '150.00');
    await page.fill('input[name="stockQuantity"]', '20');
    await page.click('select[name="categoryId"]');
    await page.click(`option:has-text("${testCategory.name}")`);
    await page.click('button[type="submit"]');

    // Verify profit margin badge appears
    await page.waitForURL('**/products');
    await expect(page.getByText('200%')).toBeVisible(); // (150-50)/50 * 100 = 200%
  });
});
