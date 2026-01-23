"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Product, User, Sale, CreateSaleInput } from "@/lib/types";
import {
  ArrowLeft,
  Save,
  Loader2,
  ShoppingCart,
  Plus,
  Trash2,
  Package,
  AlertCircle,
} from "lucide-react";

/**
 * SaleForm component for creating new sales.
 *
 * This component handles product selection, quantity input, and total calculation.
 * It validates stock availability before submission.
 *
 * Features:
 * - Product dropdown with stock information
 * - Quantity input with stock validation
 * - Real-time total calculation
 * - Multiple items support
 * - User selection
 * - Stock validation with error display
 * - Loading and error states
 */

interface SaleItemInput {
  productId: string;
  quantity: string;
}

interface SaleFormProps {
  /** Users array (if undefined, will fetch from API) */
  users?: User[];
  /** Products array (if undefined, will fetch from API) */
  products?: Product[];
}

export function SaleForm({ users: initialUsers, products: initialProducts }: SaleFormProps) {
  const router = useRouter();

  // Form state
  const [userId, setUserId] = useState("");
  const [items, setItems] = useState<SaleItemInput[]>([
    { productId: "", quantity: "" },
  ]);

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // UI state
  const [users, setUsers] = useState<User[]>(initialUsers || []);
  const [products, setProducts] = useState<Product[]>(initialProducts || []);
  const [loadingUsers, setLoadingUsers] = useState(!initialUsers);
  const [loadingProducts, setLoadingProducts] = useState(!initialProducts);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [stockValidationErrors, setStockValidationErrors] = useState<Record<string, string>>({});

  // Fetch data on mount if not provided
  useEffect(() => {
    async function loadData() {
      try {
        if (!initialUsers) {
          setLoadingUsers(true);
          const usersData = await api.users.list();
          setUsers(usersData);
        }
        if (!initialProducts) {
          setLoadingProducts(true);
          const productsData = await api.products.list();
          setProducts(productsData);
        }
      } catch (err) {
        setErrors((prev) => ({
          ...prev,
          _form: "Erro ao carregar dados. Tente atualizar a página.",
        }));
      } finally {
        setLoadingUsers(false);
        setLoadingProducts(false);
      }
    }

    loadData();
  }, [initialUsers, initialProducts]);

  /**
   * Calculates the total sale amount.
   */
  function calculateTotal(): number {
    let total = 0;
    for (const item of items) {
      if (item.productId && item.quantity) {
        const product = products.find((p) => p.id === item.productId);
        const quantity = Number.parseInt(item.quantity, 10);
        if (product && !Number.isNaN(quantity)) {
          total += product.salePrice * quantity;
        }
      }
    }
    return total;
  }

  /**
   * Validates stock availability for all items.
   */
  function validateStock(): boolean {
    const stockErrors: Record<string, string> = {};
    let isValid = true;

    items.forEach((item, index) => {
      if (item.productId && item.quantity) {
        const product = products.find((p) => p.id === item.productId);
        const quantity = Number.parseInt(item.quantity, 10);

        if (product && !Number.isNaN(quantity)) {
          if (quantity > product.stockQuantity) {
            stockErrors[`item-${index}`] =
              `Estoque insuficiente. Disponível: ${product.stockQuantity}`;
            isValid = false;
          }
        }
      }
    });

    setStockValidationErrors(stockErrors);
    return isValid;
  }

  /**
   * Validates form data before submission.
   */
  function validateForm(): boolean {
    const newErrors: Record<string, string> = {};

    // User validation
    if (!userId) {
      newErrors.userId = "Selecione um usuário";
    }

    // Items validation
    if (items.length === 0) {
      newErrors._items = "Adicione pelo menos um item";
    } else {
      items.forEach((item, index) => {
        if (!item.productId) {
          newErrors[`item-${index}-product`] = "Selecione um produto";
        }
        if (!item.quantity) {
          newErrors[`item-${index}-quantity`] = "Digite a quantidade";
        } else {
          const quantity = Number.parseInt(item.quantity, 10);
          if (Number.isNaN(quantity) || quantity <= 0) {
            newErrors[`item-${index}-quantity`] = "Quantidade deve ser um número positivo";
          }
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  /**
   * Handles user selection change.
   */
  function handleUserChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setUserId(e.target.value);
    if (errors.userId) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.userId;
        return newErrors;
      });
    }
    if (submitError) {
      setSubmitError(null);
    }
  }

  /**
   * Handles item field changes.
   */
  function handleItemChange(index: number, field: keyof SaleItemInput, value: string) {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);

    // Clear error for this field
    const errorKey = `item-${index}-${field === "productId" ? "product" : "quantity"}`;
    if (errors[errorKey]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[errorKey];
        return newErrors;
      });
    }

    // Clear stock validation error when user changes values
    if (stockValidationErrors[`item-${index}`]) {
      setStockValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[`item-${index}`];
        return newErrors;
      });
    }

    if (submitError) {
      setSubmitError(null);
    }

    // Validate stock after changes
    if (field === "productId" || field === "quantity") {
      setTimeout(() => validateStock(), 0);
    }
  }

  /**
   * Adds a new item row.
   */
  function addItem() {
    setItems([...items, { productId: "", quantity: "" }]);
  }

  /**
   * Removes an item row.
   */
  function removeItem(index: number) {
    if (items.length > 1) {
      const newItems = items.filter((_, i) => i !== index);
      setItems(newItems);

      // Clear errors for removed item
      const errorKeys = Object.keys(errors).filter((key) => key.startsWith(`item-${index}-`));
      if (errorKeys.length > 0) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          errorKeys.forEach((key) => delete newErrors[key]);
          return newErrors;
        });
      }

      // Clear stock validation error for removed item
      if (stockValidationErrors[`item-${index}`]) {
        setStockValidationErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[`item-${index}`];
          return newErrors;
        });
      }
    }
  }

  /**
   * Gets available stock for a product.
   */
  function getProductStock(productId: string): number {
    const product = products.find((p) => p.id === productId);
    return product?.stockQuantity ?? 0;
  }

  /**
   * Handles form submission.
   */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Validate form
    if (!validateForm()) {
      return;
    }

    // Validate stock
    if (!validateStock()) {
      setSubmitError("Alguns itens têm estoque insuficiente. Verifique as quantidades.");
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError(null);

      // Prepare sale data
      const saleData: CreateSaleInput = {
        userId,
        items: items
          .filter((item) => item.productId && item.quantity)
          .map((item) => ({
            productId: item.productId,
            quantity: Number.parseInt(item.quantity, 10),
          })),
      };

      await api.sales.create(saleData);

      // Navigate back to sales list on success
      router.push("/sales");
      router.refresh();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao criar venda. Tente novamente.";
      setSubmitError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  }

  /**
   * Formats number as Brazilian Real currency.
   */
  function formatCurrency(value: number): string {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  }

  const total = calculateTotal();

  return (
    <div className="mx-auto max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-medium text-neutral-700 transition-colors hover:text-neutral-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Vendas
        </button>
        <h1 className="mt-4 text-3xl font-bold text-neutral-900">Nova Venda</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Selecione os produtos e quantidades para registrar uma venda
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        {/* Submit error */}
        {submitError && (
          <div className="rounded-lg border-2 border-error-200 bg-error-50 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-error-100 p-2">
                <AlertCircle className="h-4 w-4 text-error-700" />
              </div>
              <div>
                <h3 className="font-semibold text-error-900">Erro ao criar venda</h3>
                <p className="text-sm text-error-700">{submitError}</p>
              </div>
            </div>
          </div>
        )}

        {/* User selection */}
        <div>
          <label htmlFor="userId" className="block text-sm font-medium text-neutral-900">
            Usuário <span className="text-error-600">*</span>
          </label>
          <select
            id="userId"
            value={userId}
            onChange={handleUserChange}
            disabled={submitting || loadingUsers}
            className={errors.userId
              ? "mt-1 block w-full rounded-lg border-2 border-error-300 px-3 py-2 text-sm focus:border-error-500 focus:ring-error-500 focus:outline-none"
              : "mt-1 block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-primary-500 focus:outline-none"
            }
          >
            <option value="">Selecione um usuário</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
          {errors.userId ? (
            <p className="mt-1 text-sm text-error-600">{errors.userId}</p>
          ) : loadingUsers ? (
            <p className="mt-1 text-xs text-neutral-500">Carregando usuários...</p>
          ) : users.length === 0 ? (
            <p className="mt-1 text-xs text-warning-600">
              Nenhum usuário encontrado.{" "}
              <a href="/users/new" className="underline">
                Criar usuário
              </a>
            </p>
          ) : (
            <p className="mt-1 text-xs text-neutral-500">Selecione o usuário responsável pela venda</p>
          )}
        </div>

        {/* Items section */}
        <div>
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-neutral-900">
              Itens da Venda <span className="text-error-600">*</span>
            </label>
            <button
              type="button"
              onClick={addItem}
              disabled={submitting}
              className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 transition-colors hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Adicionar Item
            </button>
          </div>

          <div className="mt-3 space-y-3">
            {items.map((item, index) => (
              <div key={index} className="flex gap-3">
                {/* Product dropdown */}
                <div className="flex-1">
                  <select
                    value={item.productId}
                    onChange={(e) => handleItemChange(index, "productId", e.target.value)}
                    disabled={submitting || loadingProducts}
                    className={errors[`item-${index}-product`]
                      ? "block w-full rounded-lg border-2 border-error-300 px-3 py-2 text-sm focus:border-error-500 focus:ring-error-500 focus:outline-none"
                      : "block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-primary-500 focus:outline-none"
                    }
                  >
                    <option value="">Selecione um produto</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} - {formatCurrency(product.salePrice)} (Estoque: {product.stockQuantity})
                      </option>
                    ))}
                  </select>
                  {errors[`item-${index}-product`] && (
                    <p className="mt-1 text-sm text-error-600">{errors[`item-${index}-product`]}</p>
                  )}
                </div>

                {/* Quantity input */}
                <div className="w-32">
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                    disabled={submitting || !item.productId}
                    min="1"
                    step="1"
                    placeholder="Qtd"
                    className={errors[`item-${index}-quantity`] || stockValidationErrors[`item-${index}`]
                      ? "block w-full rounded-lg border-2 border-error-300 px-3 py-2 text-sm focus:border-error-500 focus:ring-error-500 focus:outline-none"
                      : "block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-primary-500 focus:outline-none"
                    }
                  />
                  {(errors[`item-${index}-quantity`] || stockValidationErrors[`item-${index}`]) && (
                    <p className="mt-1 text-sm text-error-600">
                      {errors[`item-${index}-quantity`] || stockValidationErrors[`item-${index}`]}
                    </p>
                  )}
                </div>

                {/* Item total */}
                {item.productId && item.quantity && (
                  <div className="flex w-40 items-center rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2">
                    <Package className="mr-2 h-4 w-4 text-neutral-500" />
                    <span className="text-sm font-medium text-neutral-900">
                      {formatCurrency(
                        (products.find((p) => p.id === item.productId)?.salePrice ?? 0) *
                          Number.parseInt(item.quantity) || 0
                      )}
                    </span>
                  </div>
                )}

                {/* Remove button */}
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    disabled={submitting}
                    className="rounded-lg p-2 text-neutral-500 transition-colors hover:bg-error-50 hover:text-error-600 disabled:cursor-not-allowed disabled:opacity-50"
                    title="Remover item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {errors._items && (
            <p className="mt-2 text-sm text-error-600">{errors._items}</p>
          )}
        </div>

        {/* Total section */}
        <div className="rounded-lg bg-primary-50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-primary-900">Total da Venda</h3>
              <p className="text-sm text-primary-700">Soma de todos os itens</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-primary-900">{formatCurrency(total)}</p>
            </div>
          </div>
        </div>

        {/* Form actions */}
        <div className="flex items-center justify-end gap-3 border-t border-neutral-200 pt-6">
          <button
            type="button"
            onClick={() => router.back()}
            disabled={submitting}
            className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={submitting || loadingUsers || loadingProducts}
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Criar Venda
              </>
            )}
          </button>
        </div>

        {/* Required fields notice */}
        <p className="text-center text-xs text-neutral-500">
          <span className="text-error-600">*</span> Campos obrigatórios
        </p>
      </form>
    </div>
  );
}
