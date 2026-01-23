# End-to-End (E2E) Tests

Playwright E2E tests for the inventory control system.

## Overview

These tests verify complete user workflows by simulating real browser interactions with the application. They test the integration between the frontend UI, API client, and backend services.

## Test Suites

### 1. Product Creation Flow (`product-creation.spec.ts`)

Tests the complete product creation workflow:
- ✅ Create product with both purchase and sale prices
- ✅ Validation errors for invalid data
- ✅ Prevent negative or zero prices
- ✅ Prevent negative stock quantities
- ✅ Display profit margin badges

**Key Validations:**
- Both prices (purchase and sale) must be positive
- Stock quantity cannot be negative
- Category must be selected
- Name and required fields must be provided

### 2. Sale Processing Flow (`sale-processing.spec.ts`)

Tests the sales processing workflow:
- ✅ Process sales with multiple products
- ✅ Validate sale has at least one product
- ✅ Prevent sales with insufficient stock
- ✅ Calculate totals correctly
- ✅ Verify stock deduction after successful sales

**Key Validations:**
- At least one product required
- Sufficient stock must exist
- Total calculation is accurate
- Stock quantities are properly reduced

### 3. Category Management Flow (`category-management.spec.ts`)

Tests category CRUD operations:
- ✅ Create new categories
- ✅ Edit existing categories
- ✅ Delete unused categories
- ✅ Prevent duplicate category names
- ✅ Prevent deleting categories in use

**Key Validations:**
- Name required (max 100 characters)
- Unique names enforced
- Cannot delete if products reference the category

### 4. Stock Validation Flow (`stock-validation.spec.ts`)

Tests inventory management:
- ✅ Prevent sales exceeding available stock
- ✅ Allow sales with exact stock quantity
- ✅ Correctly reduce stock after sales
- ✅ Show low stock indicators (< 10 items)
- ✅ Show out of stock indicators (= 0 items)

**Key Validations:**
- Stock validation prevents negative inventory
- Transaction integrity (failed sales don't deduct stock)
- Visual indicators for stock levels

## Prerequisites

Before running E2E tests, ensure:

1. **Backend is running:**
   ```bash
   cd backend
   npm install
   npx prisma generate
   npx prisma migrate dev
   npm run dev
   ```
   Backend should be running on `http://localhost:3001`

2. **Dependencies installed:**
   ```bash
   cd frontend
   npm install
   npx playwright install
   ```

3. **Environment configured:**
   - `.env` file exists with `NEXT_PUBLIC_API_URL=http://localhost:3001`

## Running Tests

### Run all E2E tests
```bash
cd frontend
npm run test:e2e
```

### Run with UI (recommended for development)
```bash
npm run test:e2e:ui
```

### Run in debug mode
```bash
npm run test:e2e:debug
```

### Run specific test file
```bash
npx playwright test product-creation.spec.ts
```

### Run tests for specific browser
```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

## Test Configuration

Configuration is defined in `playwright.config.ts`:

- **Base URL:** `http://localhost:3000`
- **Test Directory:** `tests/e2e/`
- **Browsers:** Chromium, Firefox, WebKit (Desktop + Mobile)
- **Timeout:** 120 seconds for server startup
- **Retries:** 2 on CI, 0 locally
- **Reporting:** HTML reporter with screenshots/videos on failure

## Understanding Test Structure

### Basic Test Pattern

```typescript
test('should do something', async ({ page }) => {
  // 1. Navigate to page
  await page.goto('/products');

  // 2. Perform actions
  await page.click('text=New Product');
  await page.fill('input[name="name"]', 'Test Product');

  // 3. Assert expectations
  await expect(page.getByText('Product created')).toBeVisible();
});
```

### Locators

Playwright provides multiple locator strategies:

```typescript
// By text
page.getByText('Submit')
page.getByRole('button', { name: /submit/i })

// By label
page.getByLabel('Email')

// By placeholder
page.getByPlaceholder('Search')

// CSS selector
page.locator('input[name="email"]')
page.locator('.submit-button')

// Select options
page.selectOption('select[name="categoryId"]', 'category-id')
```

### Best Practices

1. **Use user-visible locators:**
   ```typescript
   // Good
   page.getByRole('button', { name: 'Submit' })
   page.getByText('Product created')

   // Avoid when possible
   page.locator('#submit-btn-123')
   ```

2. **Wait for navigation:**
   ```typescript
   await page.click('link');
   await page.waitForURL('**/products');
   ```

3. **Explicit assertions:**
   ```typescript
   await expect(page.getByText('Success')).toBeVisible();
   ```

4. **Handle dynamic content:**
   ```typescript
   // Reload for fresh data
   await page.reload();

   // Wait for element
   await page.waitForSelector('text=Loaded');
   ```

## Troubleshooting

### Tests timeout on startup

**Issue:** Tests fail before starting with timeout errors.

**Solution:** Ensure backend is running:
```bash
cd backend && npm run dev
```

### Tests can't find elements

**Issue:** `getByText()` or other locators can't find elements.

**Solutions:**
1. Check if page is fully loaded:
   ```typescript
   await page.waitForLoadState('networkidle');
   ```

2. Use waitForSelector:
   ```typescript
   await page.waitForSelector('text=Expected Text');
   ```

3. Verify you're on the correct URL:
   ```typescript
   await page.waitForURL('**/expected-page');
   ```

### Tests fail due to existing data

**Issue:** Tests fail because test data already exists from previous runs.

**Solutions:**
1. Use unique timestamps in test data:
   ```typescript
   const testName = 'Product ' + Date.now();
   ```

2. Check for existence before creating:
   ```typescript
   const exists = await page.getByText(testName).count();
   if (exists === 0) {
     // Create the entity
   }
   ```

3. Run tests in isolation with clean database state

### Browser not found

**Issue:** Error about missing browsers.

**Solution:** Install Playwright browsers:
```bash
npx playwright install
```

For CI environments:
```bash
npx playwright install --with-deps
```

### Port already in use

**Issue:** Tests fail because port 3000 is already in use.

**Solution:** Either:
1. Stop the existing process:
   ```bash
   # Find and kill process on port 3000
   lsof -ti:3000 | xargs kill -9
   ```

2. Or use a different port in `playwright.config.ts`

## CI/CD Integration

### GitHub Actions Example

```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - Setup Node.js
      - name: Use Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - Install dependencies
        run: |
          cd backend
          npm install
          cd ../frontend
          npm install

      - Install Playwright browsers
        run: npx playwright install --with-deps

      - Start backend
        run: |
          cd backend
          npx prisma generate
          npx prisma migrate dev
          npm run dev &
          sleep 10

      - Run E2E tests
        run: |
          cd frontend
          npm run test:e2e

      - Upload test report
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: frontend/playwright-report/
```

## Test Reports

After running tests, HTML reports are generated in `playwright-report/`:

```bash
# View report
npx playwright show-report
```

Reports include:
- Test results and duration
- Screenshots of failures
- Videos of test execution
- Trace files for debugging

## Writing New Tests

When adding new E2E tests:

1. **Create descriptive test names:**
   ```typescript
   test('should display error when sale quantity exceeds stock', async ({ page }) => {
   ```

2. **Follow AAA pattern (Arrange, Act, Assert):**
   ```typescript
   // Arrange: Setup test data
   await page.goto('/products');
   await page.click('text=New Product');

   // Act: Perform action
   await page.fill('input[name="name"]', 'Test');
   await page.click('button[type="submit"]');

   // Assert: Verify outcome
   await expect(page.getByText('Product created')).toBeVisible();
   ```

3. **Use test.describe for grouping:**
   ```typescript
   test.describe('User Management', () => {
     test.beforeEach(async ({ page }) => {
       await page.goto('/users');
     });

     test('should create user', async ({ page }) => {
       // Test implementation
     });
   });
   ```

4. **Clean up test data:**
   - Use unique names with timestamps
   - Check for existence before creating
   - Consider cleanup in `test.afterEach`

## Additional Resources

- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Playwright Locators Guide](https://playwright.dev/docs/locators)
- [Project Spec](../../../.auto-claude/specs/001-criacao-do-projeto-controle-de-estoque/spec.md)
