#!/bin/bash

echo "========================================="
echo "Network Error Handling Verification"
echo "========================================="
echo ""

echo "Checking API client network error handling..."
echo ""

# Check 1: Verify network error handling exists in API client
echo "Check 1: Network error wrapping in fetch method"
if grep -q "Wrap network errors" lib/api.ts; then
    echo "✓ PASS: Network error wrapping code found"
else
    echo "✗ FAIL: Network error wrapping not found"
fi

# Check 2: Verify status code 0 handling
echo ""
echo "Check 2: Status code 0 handling in getUserMessage"
if grep -q 'statusCode === 0' lib/api.ts; then
    echo "✓ PASS: Status code 0 handler found"
else
    echo "✗ FAIL: Status code 0 handler not found"
fi

# Check 3: Verify Portuguese error message
echo ""
echo "Check 3: Portuguese error message for network errors"
if grep -q "Erro de conexão" lib/api.ts; then
    echo "✓ PASS: Portuguese error message found"
    echo "  Message: \"Erro de conexão. Verifique sua internet e tente novamente.\""
else
    echo "✗ FAIL: Portuguese error message not found"
fi

# Check 4: Verify all list pages have error handling
echo ""
echo "Check 4: List pages error handling"
pages=("app/products/page.tsx" "app/categories/page.tsx" "app/users/page.tsx" "app/sales/page.tsx")
for page in "${pages[@]}"; do
    if grep -q "} catch (err)" "$page"; then
        echo "✓ PASS: $page has error handling"
    else
        echo "✗ FAIL: $page missing error handling"
    fi
done

# Check 5: Verify form components have error handling
echo ""
echo "Check 5: Form components error handling"
forms=("components/products/ProductForm.tsx" "components/sales/SaleForm.tsx")
for form in "${forms[@]}"; do
    if grep -q "} catch (err)" "$form"; then
        echo "✓ PASS: $form has error handling"
    else
        echo "✗ FAIL: $form missing error handling"
    fi
done

echo ""
echo "========================================="
echo "Verification Complete"
echo "========================================="
