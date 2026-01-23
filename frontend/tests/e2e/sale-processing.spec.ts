/**
 * E2E Test: Sale Processing Flow
 *
 * Verifies the complete sale processing workflow:
 * 1. Navigate to sales page
 * 2. Click "New Sale" button
 * 3. Select user
 * 4. Add products with quantities
 * 5. Verify total calculation
 * 6. Complete sale
 * 7. Verify sale recorded and stock quantities reduced
 *
 * @see frontend/app/sales/page.tsx - Sales list page
 * @see frontend/app/sales/new/page.tsx - Sale creation page
 * @see frontend/components/sales/SaleForm.tsx - Sale form component
 */

import { test, expect } from '@playwright/test';

/**
 * Test data for sale processing
 */
const testUser = {
  name: 'Sales Clerk',
  email: 'sales@example.com',
  role: 'user',
};

const testCategory = {
  name: 'Sale Category',
};

const testProducts = [
  {
    name: 'Product A',
    purchasePrice: '50.00',
    salePrice: '100.00',
    stockQuantity: '20',
  },
  {
    name: 'Product B',
    purchasePrice: '30.00',
    salePrice: '60.00',
    stockQuantity: '15',
  },
];

test.describe('Sale Processing Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the home page
    await page.goto('/');
  });

  test('should process a sale with multiple products', async ({ page }) => {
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

    // Setup: Create products
    await page.click('text=Products');
    await page.waitForURL('**/products');

    for (const product of testProducts) {
      const productExists = await page.getByText(product.name).count();

      if (productExists === 0) {
        await page.click('text=New Product');
        await page.waitForURL('**/products/new');

        await page.fill('input[name="name"]', product.name);
        await page.fill('input[name="purchasePrice"]', product.purchasePrice);
        await page.fill('input[name="salePrice"]', product.salePrice);
        await page.fill('input[name="stockQuantity"]', product.stockQuantity);
        await page.click('select[name="categoryId"]');
        await page.click(`option:has-text("${testCategory.name}")`);
        await page.click('button[type="submit"]');

        await page.waitForURL('**/products');
      }
    }

    // Setup: Create user
    await page.click('text=Users');
    await page.waitForURL('**/users');
    const userExists = await page.getByText(testUser.email).count();

    if (userExists === 0) {
      await page.click('text=New User');
      await page.waitForURL('**/users/new');

      await page.fill('input[name="name"]', testUser.name);
      await page.fill('input[name="email"]', testUser.email);
      await page.click('button[type="submit"]');

      await page.waitForURL('**/users');
    }

    // Step 1: Navigate to sales page
    await page.click('text=Sales');
    await page.waitForURL('**/sales');

    // Step 2: Click "New Sale" button
    await page.click('text=New Sale');
    await page.waitForURL('**/sales/new');

    // Step 3: Select user
    await page.click('select[name="userId"]');
    await page.click(`option:has-text("${testUser.name}")`);

    // Step 4: Add first product
    await page.click('select[name="productId"]'); // First product selector
    await page.click(`option:has-text("${testProducts[0].name}")`);

    // Verify stock info is displayed
    await expect(page.getByText(`Stock: ${testProducts[0].stockQuantity}`)).toBeVisible();

    // Set quantity
    await page.fill('input[name="quantity"]', '5');

    // Verify total calculation: 5 * R$ 100.00 = R$ 500.00
    await expect(page.getByText('R$ 500,00')).toBeVisible();

    // Step 5: Add second product (if there's an "Add Product" button)
    const addButton = page.getByText('Add Product');
    if (await addButton.count() > 0) {
      await addButton.click();

      // Wait for new product row to appear
      await page.waitForTimeout(500);

      // Select second product
      const productSelectors = page.locator('select[name="productId"]');
      await productSelectors.nth(1).selectOption(testProducts[1].name);

      // Set quantity for second product
      const quantityInputs = page.locator('input[name="quantity"]');
      await quantityInputs.nth(1).fill('3');

      // Verify updated total: (5 * 100) + (3 * 60) = 500 + 180 = 680
      await expect(page.getByText('R$ 680,00')).toBeVisible();
    }

    // Step 6: Submit sale
    await page.click('button[type="submit"]');

    // Step 7: Verify success and redirect
    await page.waitForURL('**/sales');
    await expect(page.getByText('Sale created successfully')).toBeVisible();

    // Verify sale appears in list
    await expect(page.getByText('R$ 500,00')).toBeVisible();

    // Step 8: Verify stock was reduced
    await page.click('text=Products');
    await page.waitForURL('**/products');

    // Find Product A row and verify stock is now 15 (20 - 5)
    const productARow = page.getByText(testProducts[0].name);
    await expect(productARow).toBeVisible();

    // Navigate away and back to see updated stock
    await page.reload();
    await expect(page.getByText('15')).toBeVisible(); // Stock reduced from 20 to 15
  });

  test('should validate sale has at least one product', async ({ page }) => {
    // Navigate to new sale page
    await page.click('text=Sales');
    await page.waitForURL('**/sales');
    await page.click('text=New Sale');
    await page.waitForURL('**/sales/new');

    // Try to submit without adding products
    await page.click('button[type="submit"]');

    // Verify validation error
    await expect(page.getByText('At least one product is required')).toBeVisible();
  });

  test('should prevent sale with insufficient stock', async ({ page }) => {
    // Setup: Create category and product with limited stock
    await page.goto('/categories');
    const categoryExists = await page.getByText(testCategory.name).count();

    if (categoryExists === 0) {
      await page.click('text=New Category');
      await page.fill('input[name="name"]', testCategory.name);
      await page.click('button[type="submit"]');
      await page.waitForURL('**/categories');
    }

    await page.goto('/products/new');
    await page.fill('input[name="name"]', 'Low Stock Product');
    await page.fill('input[name="purchasePrice"]', '10.00');
    await page.fill('input[name="salePrice"]', '20.00');
    await page.fill('input[name="stockQuantity"]', '5'); // Only 5 in stock
    await page.click('select[name="categoryId"]');
    await page.click(`option:has-text("${testCategory.name}")`);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/products');

    // Try to create sale with quantity > stock
    await page.goto('/sales/new');
    await page.click('select[name="userId"]');
    await page.click('option:nth-child(2)'); // Select first user

    await page.click('select[name="productId"]');
    await page.click(`option:has-text("Low Stock Product")`);
    await page.fill('input[name="quantity"]', '10'); // Try to sell 10, only 5 in stock

    await page.click('button[type="submit"]');

    // Verify error message
    await expect(page.getByText('Insufficient stock')).toBeVisible();
    await expect(page.getByText('Only 5 items available')).toBeVisible();
  });

  test('should calculate total correctly for single product', async ({ page }) => {
    // Setup: Create category and product
    await page.goto('/categories');
    const categoryExists = await page.getByText(testCategory.name).count();

    if (categoryExists === 0) {
      await page.click('text=New Category');
      await page.fill('input[name="name"]', testCategory.name);
      await page.click('button[type="submit"]');
      await page.waitForURL('**/categories');
    }

    await page.goto('/products/new');
    await page.fill('input[name="name"]', 'Total Test Product');
    await page.fill('input[name="purchasePrice"]', '25.50');
    await page.fill('input[name="salePrice"]', '51.00');
    await page.fill('input[name="stockQuantity"]', '100');
    await page.click('select[name="categoryId"]');
    await page.click(`option:has-text("${testCategory.name}")`);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/products');

    // Create sale with quantity 3
    await page.goto('/sales/new');
    await page.click('select[name="userId"]');
    await page.click('option:nth-child(2)');

    await page.click('select[name="productId"]');
    await page.click(`option:has-text("Total Test Product")`);
    await page.fill('input[name="quantity"]', '3');

    // Verify total: 3 * R$ 51.00 = R$ 153.00
    await expect(page.getByText('R$ 153,00')).toBeVisible();

    await page.click('button[type="submit"]');
    await page.waitForURL('**/sales');

    // Verify sale in list with correct total
    await expect(page.getByText('R$ 153,00')).toBeVisible();
  });
});
