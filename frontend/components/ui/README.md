# Toast Notifications & API Loading States

This document explains how to use the toast notification system and API loading states in the application.

## Features

- ✅ Toast notifications with 4 variants (success, error, warning, info)
- 🔄 Automatic loading state tracking for API requests
- 💬 User-friendly error messages in Portuguese
- 🎨 Consistent styling with Tailwind CSS
- ♿ Accessible with ARIA attributes
- 🎯 Easy integration with existing components

## Quick Start

### 1. Setup ToastProvider

Add the `ToastProvider` to your root layout:

```tsx
// app/layout.tsx
import { ToastProvider } from "@/components/providers/ToastProvider";

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
```

### 2. Use Toasts in Components

```tsx
"use client";

import { useToastContext } from "@/components/providers/ToastProvider";

export function MyComponent() {
  const toast = useToastContext();

  const handleSuccess = () => {
    toast.success("Sucesso!", "Operação concluída.");
  };

  const handleError = () => {
    toast.error("Erro!", "Algo deu errado.");
  };

  return (
    <>
      <button onClick={handleSuccess}>Show Success</button>
      <button onClick={handleError}>Show Error</button>
    </>
  );
}
```

### 3. API Calls with Toasts

```tsx
import { useToastContext } from "@/components/providers/ToastProvider";
import { useApiWithToast } from "@/lib/hooks/useApiWithToast";
import { api } from "@/lib/api";

export function ProductForm() {
  const toast = useToastContext();
  const { mutateAsync } = useApiWithToast(toast);

  const handleCreate = async () => {
    await mutateAsync({
      apiCall: () => api.products.create(productData),
      successTitle: "Produto criado!",
      successDescription: "O produto foi cadastrado com sucesso.",
      errorTitle: "Erro ao criar produto",
    });
  };

  return <button onClick={handleCreate}>Criar Produto</button>;
}
```

## API Reference

### useToastContext()

Hook to access toast functionality.

**Returns:**
```typescript
{
  toasts: Toast[];                    // Current toasts
  show: (variant, title, description?, duration?) => string;
  dismiss: (id: string) => void;
  clear: () => void;
  success: (title, description?, duration?) => string;
  error: (title, description?, duration?) => string;
  warning: (title, description?, duration?) => string;
  info: (title, description?, duration?) => string;
}
```

**Methods:**

- `success(title, description?, duration?)` - Show success toast (green)
- `error(title, description?, duration?)` - Show error toast (red)
- `warning(title, description?, duration?)` - Show warning toast (yellow)
- `info(title, description?, duration?)` - Show info toast (blue)
- `dismiss(id)` - Dismiss specific toast
- `clear()` - Clear all toasts

**Example:**
```tsx
const toast = useToastContext();

toast.success("Sucesso!", "Dados salvos.");
toast.error("Erro!", "Falha ao salvar.");
toast.warning("Atenção!", "Verifique os dados.");
toast.info("Info", "Carregando...");

// Custom duration (default: 5000ms, use 0 for no auto-dismiss)
toast.success("Quick success", "Auto-dismisses in 3s", 3000);
```

### useApiWithToast(toast)

Hook for API operations with automatic toast notifications.

**Parameters:**
- `toast` - Toast context from `useToastContext()`

**Returns:**
```typescript
{
  mutateAsync: (options) => Promise<ApiMutationResult<T>>;
  mutateWithLoading: (options) => Promise<ApiMutationResult<T>>;
  mutateSilent: (options) => Promise<ApiMutationResult<T>>;
}
```

**Methods:**

#### mutateAsync(options)

Executes API call with automatic toast notifications.

```typescript
await mutateAsync({
  apiCall: () => api.products.create(data),
  successTitle: "Produto criado!",
  successDescription: "O produto foi cadastrado.",
  successDuration: 3000,           // Optional
  errorTitle: "Erro ao criar",     // Optional
  errorDuration: 5000,             // Optional
});
```

#### mutateWithLoading(options)

Same as `mutateAsync` but includes loading callback.

```typescript
const [loading, setLoading] = useState(false);

await mutateWithLoading({
  apiCall: () => api.products.create(data),
  onLoadingChange: setLoading,
  successTitle: "Produto criado!",
  // ... other options
});
```

#### mutateSilent(options)

Executes API call with error toasts only (no success notification).

```typescript
await mutateSilent({
  apiCall: () => api.products.update(id, data),
  errorTitle: "Erro ao atualizar",
});
```

### API Loading State Tracking

Check if API requests are in progress:

```typescript
import { api } from "@/lib/api";

// Check specific endpoint
const isLoading = api.isLoading("/api/products", "GET");

// Check any request
const hasAnyLoading = api.hasAnyLoading();

// Get count of loading requests
const count = api.getLoadingCount();
```

### User-Friendly Error Messages

Convert API errors to Portuguese:

```typescript
import { api } from "@/lib/api";

try {
  await api.products.create(data);
} catch (error) {
  // Get user-friendly message
  const message = api.getUserMessage(error);
  console.log(message); // "Dados inválidos. Verifique as informações..."

  // Get field-specific errors
  const fieldErrors = api.getFieldErrors(error);
  if (fieldErrors) {
    console.log(fieldErrors); // { name: "Nome é obrigatório" }
  }
}
```

## Component Examples

### Form with Loading and Toasts

```tsx
"use client";

import { useState } from "react";
import { useToastContext } from "@/components/providers/ToastProvider";
import { useApiWithToast } from "@/lib/hooks/useApiWithToast";
import { api } from "@/lib/api";
import { Loader2, Save } from "lucide-react";

export function ProductCreateForm() {
  const toast = useToastContext();
  const { mutateWithLoading } = useApiWithToast(toast);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = await mutateWithLoading({
      apiCall: () => api.products.create({
        name: "Novo Produto",
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 100,
        categoryId: "cat-123",
      }),
      onLoadingChange: setLoading,
      successTitle: "Produto criado!",
      successDescription: "O produto foi cadastrado com sucesso.",
      errorTitle: "Erro ao criar produto",
    });

    if (result.success) {
      // Navigate or perform other actions
      console.log("Product created:", result.data);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}

      <button
        type="submit"
        disabled={loading}
        className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Salvando...
          </>
        ) : (
          <>
            <Save className="h-4 w-4" />
            Criar Produto
          </>
        )}
      </button>
    </form>
  );
}
```

### Manual Error Handling

```tsx
"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useToastContext } from "@/components/providers/ToastProvider";

export function ProductDeleteButton({ productId }: { productId: string }) {
  const toast = useToastContext();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Tem certeza que deseja excluir?")) return;

    try {
      setDeleting(true);

      // Check loading state
      if (api.isLoading(`/api/products/${productId}`, "DELETE")) {
        toast.info("Aguarde", "Exclusão já em andamento.");
        return;
      }

      await api.products.delete(productId);

      toast.success("Sucesso!", "Produto excluído.");
    } catch (error) {
      const message = api.getUserMessage(error);
      toast.error("Erro ao excluir", message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={deleting}
      className="text-error-600 hover:text-error-700 disabled:opacity-50"
    >
      {deleting ? "Excluindo..." : "Excluir"}
    </button>
  );
}
```

## Styling

Toast notifications use Tailwind CSS with custom color tokens:

### Variants

- **Success**: Green (`success-50`, `success-700`, etc.)
- **Error**: Red (`error-50`, `error-700`, etc.)
- **Warning**: Yellow (`warning-50`, `warning-700`, etc.)
- **Info**: Blue (`primary-50`, `primary-700`, etc.)

### Customization

To customize toast appearance, edit `frontend/components/ui/toast.tsx`:

```typescript
const variantConfig = {
  success: {
    container: "border-success-200 bg-success-50",
    icon: "text-success-700",
    // ... modify colors
  },
  // ... other variants
};
```

## Best Practices

### 1. Always use ToastProvider

Wrap your app with `ToastProvider` once in the root layout.

### 2. Use appropriate variants

- `success` - Successful operations (create, update, delete)
- `error` - Errors and failures
- `warning` - Warnings and potential issues
- `info` - Neutral information

### 3. Keep messages concise

- **Title**: Short and descriptive (max 50 chars)
- **Description**: Additional context if needed (max 200 chars)

### 4. Use automatic toasts for API calls

Prefer `useApiWithToast` over manual try/catch for better consistency.

### 5. Handle loading states

Show loading indicators during API calls for better UX.

### 6. Provide user-friendly errors

Use `api.getUserMessage(error)` to get Portuguese error messages.

## Troubleshooting

### Toasts not showing

Make sure `ToastProvider` is added to your root layout.

### useToastContext error

Ensure you're using the hook within a component wrapped by `ToastProvider`.

### API errors in English

Use `api.getUserMessage(error)` to convert to Portuguese messages.

### Loading state not updating

Use the `onLoadingChange` callback from `mutateWithLoading` or check `api.isLoading()`.

## Files

- `frontend/components/ui/toast.tsx` - Toast components
- `frontend/components/providers/ToastProvider.tsx` - Toast provider and context
- `frontend/lib/hooks/useToast.ts` - Toast hook
- `frontend/lib/hooks/useApiWithToast.ts` - API integration hook
- `frontend/lib/api.ts` - API client with loading tracking
- `frontend/components/examples/ToastAndApiExample.tsx` - Usage examples
