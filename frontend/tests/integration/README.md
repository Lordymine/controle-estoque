# Frontend Integration Tests

Comprehensive integration tests verifying the complete frontend-backend API integration for all CRUD operations.

## Overview

These tests validate that the frontend API client (`@/lib/api.ts`) correctly communicates with the backend API endpoints. They follow real user flows and verify complete CRUD operations.

## Test Coverage

### Category CRUD
- ✅ Create new category
- ✅ Retrieve category by ID
- ✅ List all categories
- ✅ Update category name
- ✅ Verify persistence after update
- ✅ Handle 404 for non-existent categories

### Product CRUD
- ✅ Create product with category
- ✅ Retrieve product by ID
- ✅ List all products
- ✅ Filter products by category
- ✅ Update product details
- ✅ Verify persistence after update
- ✅ Partial updates (name only)
- ✅ Delete product
- ✅ Verify removal from list
- ✅ Handle 404 for non-existent products

### User CRUD
- ✅ Create new user
- ✅ Retrieve user by ID
- ✅ List all users
- ✅ Update user details
- ✅ Delete user
- ✅ Handle duplicate emails
- ✅ Handle role updates

### Sale Operations
- ✅ Create sale with single product
- ✅ Verify stock deduction
- ✅ Create sale with multiple products
- ✅ Calculate correct total
- ✅ Retrieve sale by ID
- ✅ List all sales
- ✅ Reject sales with insufficient stock
- ✅ Verify transaction rollback on failure
- ✅ Handle foreign key constraints

### Sales Flow with Stock Deduction (Subtask 7-2)
- ✅ Create product with stock=10
- ✅ Create sale with quantity=3
- ✅ Verify sale recorded in database
- ✅ Verify product stock now=7
- ✅ Attempt sale with quantity=10 (insufficient stock)
- ✅ Verify error: insufficient stock (HTTP 422)
- ✅ Verify stock still=7 (transaction rolled back)
- ✅ Sale with exact remaining stock
- ✅ Sale rejection when stock=0
- ✅ Multi-product sales with stock deduction
- ✅ Failure when ANY product has insufficient stock
- ✅ No stock deducted when multi-product sale fails
- ✅ Transaction integrity on concurrent attempts
- ✅ Complete sales flow summary

### Error Handling
- ✅ Validation errors with detailed messages
- ✅ Duplicate resource conflicts (409)
- ✅ Foreign key violations
- ✅ User-friendly error message generation
- ✅ Field error extraction

### End-to-End Flow
- ✅ Complete CRUD flow (create → read → update → delete)
- ✅ Multi-entity operations (category → product → sale)

## Prerequisites

Before running integration tests, ensure:

1. **Backend is running:**
   ```bash
   cd backend
   npm run dev
   ```
   Backend should be available at `http://localhost:3001`

2. **Database is initialized:**
   ```bash
   cd backend
   npx prisma migrate dev
   ```

3. **Environment variables configured:**
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001
   ```

## Running Tests

### Run all integration tests:
```bash
cd frontend
npm run test:integration
```

### Run tests in watch mode:
```bash
npm run test:watch
```

### Run with coverage report:
```bash
npm run test:coverage
```

### Run specific test file:
```bash
npx vitest run tests/integration/api-integration.test.ts
```

## Test Structure

### Test Lifecycle

- **beforeAll**: Verify backend health check
- **afterAll**: Clean up all test data (products, categories, users)
- **describe**: Group related tests
- **it**: Individual test cases

### Test Data Management

All test data is tracked and cleaned up after tests complete:

```typescript
const testData = {
  categoryIds: [] as string[],
  productIds: [] as string[],
  userIds: [] as string[],
  saleIds: [] as string[],
};
```

### Cleanup Strategy

The cleanup function removes resources in dependency order:
1. Sales (immutable, verified existence only)
2. Products (deleted)
3. Categories (deleted)
4. Users (deleted)

## Verification Steps

The integration tests verify the exact flow from subtask-7-1:

1. ✅ Create category via frontend
2. ✅ Verify category appears in backend
3. ✅ Create product with new category
4. ✅ Verify product shows in frontend list
5. ✅ Update product
6. ✅ Verify changes persist
7. ✅ Delete product
8. ✅ Verify product removed

## Example Test Output

```
✓ api-integration.test.ts (43/43)
  ✓ API Integration Tests (7)
    ✓ Category CRUD Integration (6)
      ✓ should create a new category via frontend
      ✓ should retrieve the created category from backend
      ✓ should list all categories including the created one
      ✓ should update category name
      ✓ should return 404 when getting non-existent category
    ✓ Product CRUD Integration (10)
      ✓ should create a product with the test category
      ✓ should retrieve the created product from backend
      ✓ ...
```

## Troubleshooting

### Backend not accessible
```
Error: Backend not accessible at http://localhost:3001
```
**Solution:** Ensure backend is running with `cd backend && npm run dev`

### Database connection errors
```
Error: Can't reach database server
```
**Solution:** Run `cd backend && npx prisma migrate dev` to initialize database

### Timeout errors
```
Error: Test timeout of 10000ms exceeded
```
**Solution:** Check if backend is responsive, increase test timeout in vitest.config.ts

### Cleanup failures
```
Error: Failed to delete test data
```
**Solution:** Manually clean database with `npx prisma migrate reset --force`

## CI/CD Integration

For continuous integration:

```yaml
# .github/workflows/test.yml
steps:
  - name: Start Backend
    run: cd backend && npm run dev &
    wait-on: http://localhost:3001

  - name: Run Integration Tests
    run: cd frontend && npm run test:integration
```

## Best Practices

1. **Isolation**: Each test is independent and can run in any order
2. **Cleanup**: All test data is removed after tests complete
3. **Verification**: Assertions check complete data integrity
4. **Error Cases**: Tests verify both success and failure scenarios
5. **Realism**: Tests use realistic data matching production patterns

## Test Files

- **api-integration.test.ts**: General CRUD integration tests for all entities
- **sales-stock-deduction.test.ts**: Comprehensive sales flow verification (subtask 7-2)

## Next Steps

After integration tests pass:

1. ✅ Run subtask-7-2: Verify sales flow with stock deduction (COMPLETED)
2. Implement subtask-7-3: E2E tests with Playwright
3. Run subtask-7-4: Security audit
4. Complete subtask-7-5: Final dependency verification
