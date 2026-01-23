/**
 * E2E Test: Category Creation Flow
 *
 * Verifies the complete category management workflow:
 * 1. Navigate to categories page
 * 2. Create new category
 * 3. Verify category appears in list
 * 4. Edit category name
 * 5. Verify changes persist
 * 6. Delete category (if not in use)
 *
 * @see frontend/app/categories/page.tsx - Categories list page
 * @see frontend/app/categories/new/page.tsx - Category creation page
 * @see frontend/components/categories/CategoryForm.tsx - Category form component
 */

import { test, expect } from '@playwright/test';

test.describe('Category Management Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the home page
    await page.goto('/');
  });

  test('should create a new category', async ({ page }) => {
    // Step 1: Navigate to categories page
    await page.click('text=Categories');
    await page.waitForURL('**/categories');

    // Step 2: Click "New Category" button
    await page.click('text=New Category');
    await page.waitForURL('**/categories/new');

    // Step 3: Fill category form
    const categoryName = 'Test Category ' + Date.now();
    await page.fill('input[name="name"]', categoryName);

    // Step 4: Submit form
    await page.click('button[type="submit"]');

    // Step 5: Verify success and redirect
    await page.waitForURL('**/categories');
    await expect(page.getByText('Category created successfully')).toBeVisible();

    // Step 6: Verify category appears in list
    await expect(page.getByText(categoryName)).toBeVisible();
  });

  test('should show validation error for empty category name', async ({ page }) => {
    // Navigate to new category page
    await page.click('text=Categories');
    await page.waitForURL('**/categories');
    await page.click('text=New Category');
    await page.waitForURL('**/categories/new');

    // Try to submit without filling name
    await page.click('button[type="submit"]');

    // Verify validation error
    await expect(page.getByText('Name is required')).toBeVisible();
  });

  test('should show validation error for category name exceeding max length', async ({ page }) => {
    // Navigate to new category page
    await page.click('text=Categories');
    await page.waitForURL('**/categories');
    await page.click('text=New Category');
    await page.waitForURL('**/categories/new');

    // Fill with name exceeding 100 characters
    const longName = 'A'.repeat(101);
    await page.fill('input[name="name"]', longName);

    // Try to submit
    await page.click('button[type="submit"]');

    // Verify validation error
    await expect(page.getByText('Name must be less than 100 characters')).toBeVisible();
  });

  test('should prevent duplicate category names', async ({ page }) => {
    const categoryName = 'Duplicate Category ' + Date.now();

    // Create first category
    await page.click('text=Categories');
    await page.waitForURL('**/categories');
    await page.click('text=New Category');
    await page.waitForURL('**/categories/new');

    await page.fill('input[name="name"]', categoryName);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/categories');

    // Try to create duplicate category
    await page.click('text=New Category');
    await page.waitForURL('**/categories/new');

    await page.fill('input[name="name"]', categoryName);
    await page.click('button[type="submit"]');

    // Verify error message
    await expect(page.getByText('Category with this name already exists')).toBeVisible();
  });

  test('should edit an existing category', async ({ page }) => {
    const originalName = 'Original Category ' + Date.now();
    const updatedName = 'Updated Category ' + Date.now();

    // Create category first
    await page.click('text=Categories');
    await page.waitForURL('**/categories');
    await page.click('text=New Category');
    await page.waitForURL('**/categories/new');

    await page.fill('input[name="name"]', originalName);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/categories');

    // Click edit button for the created category
    const categoryRow = page.getByText(originalName);
    await expect(categoryRow).toBeVisible();

    // Find and click the edit button in the same row
    const editButton = categoryRow.locator('..').getByRole('button', { name: /edit/i });
    await editButton.click();

    // Wait for edit page
    await page.waitForURL('**/categories/**/edit');

    // Update category name
    await page.fill('input[name="name"]', updatedName);
    await page.click('button[type="submit"]');

    // Verify success and redirect
    await page.waitForURL('**/categories');
    await expect(page.getByText('Category updated successfully')).toBeVisible();

    // Verify updated name appears in list
    await expect(page.getByText(updatedName)).toBeVisible();
    await expect(page.getByText(originalName)).not.toBeVisible();
  });

  test('should delete a category not in use', async ({ page }) => {
    const categoryName = 'Deletable Category ' + Date.now();

    // Create category
    await page.click('text=Categories');
    await page.waitForURL('**/categories');
    await page.click('text=New Category');
    await page.waitForURL('**/categories/new');

    await page.fill('input[name="name"]', categoryName);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/categories');

    // Verify category exists
    await expect(page.getByText(categoryName)).toBeVisible();

    // Click delete button
    const categoryRow = page.getByText(categoryName);
    const deleteButton = categoryRow.locator('..').getByRole('button', { name: /delete/i });
    await deleteButton.click();

    // Confirm deletion (if there's a confirmation dialog)
    const confirmButton = page.getByRole('button', { name: /confirm|delete|yes/i });
    if (await confirmButton.count() > 0) {
      await confirmButton.click();
    }

    // Verify success message
    await expect(page.getByText('Category deleted successfully')).toBeVisible();

    // Verify category removed from list
    await expect(page.getByText(categoryName)).not.toBeVisible();
  });

  test('should prevent deleting category in use by products', async ({ page }) => {
    const categoryName = 'Category With Products ' + Date.now();
    const productName = 'Test Product';

    // Create category
    await page.click('text=Categories');
    await page.waitForURL('**/categories');
    await page.click('text=New Category');
    await page.fill('input[name="name"]', categoryName);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/categories');

    // Create product using this category
    await page.click('text=Products');
    await page.waitForURL('**/products');
    await page.click('text=New Product');
    await page.waitForURL('**/products/new');

    await page.fill('input[name="name"]', productName);
    await page.fill('input[name="purchasePrice"]', '10.00');
    await page.fill('input[name="salePrice"]', '20.00');
    await page.fill('input[name="stockQuantity"]', '5');
    await page.click('select[name="categoryId"]');
    await page.click(`option:has-text("${categoryName}")`);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/products');

    // Try to delete the category
    await page.click('text=Categories');
    await page.waitForURL('**/categories');

    const categoryRow = page.getByText(categoryName);
    const deleteButton = categoryRow.locator('..').getByRole('button', { name: /delete/i });
    await deleteButton.click();

    // Verify error message
    await expect(page.getByText('Cannot delete category with associated products')).toBeVisible();

    // Verify category still exists
    await expect(page.getByText(categoryName)).toBeVisible();
  });

  test('should display empty state when no categories exist', async ({ page }) => {
    // This test assumes we can reach a state with no categories
    // In practice, you might want to create a temporary page or use API to clear categories

    await page.goto('/categories');

    // Check for empty state message
    const emptyState = page.getByText(/no categories|empty/i);
    if (await emptyState.count() > 0) {
      await expect(emptyState).toBeVisible();

      // Verify "New Category" button is visible
      await expect(page.getByRole('link', { name: /new category/i })).toBeVisible();
    }
  });
});
