"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { CreateSaleInput, Product, User } from "@/lib/types";
import {
  getAggregatedSaleItems,
  getStockValidationErrors,
  isProductSelectedInAnotherItem,
  type SaleFormItemInput,
} from "./saleForm.helpers";
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Package,
  Plus,
  Save,
  Trash2,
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
  const [items, setItems] = useState<SaleFormItemInput[]>([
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
      } catch {
        setErrors((prev) => ({
          ...prev,
          _form: "Erro ao carregar dados. Tente atualizar a pagina.",
        }));
      } finally {
        setLoadingUsers(false);
        setLoadingProducts(false);
      }
    }

    loadData();
  }, [initialProducts, initialUsers]);

  /**
   * Calculates the total sale amount.
   */
  function calculateTotal(): number {
    let total = 0;

    for (const item of items) {
      if (!item.productId || !item.quantity) {
        continue;
      }

      const product = products.find((currentProduct) => currentProduct.id === item.productId);
      const quantity = Number.parseInt(item.quantity, 10);

      if (product && !Number.isNaN(quantity)) {
        total += product.salePrice * quantity;
      }
    }

    return total;
  }

  /**
   * Validates stock availability for all items.
   */
  function validateStock(targetItems: SaleFormItemInput[] = items): boolean {
    const stockErrors = getStockValidationErrors(targetItems, products);
    setStockValidationErrors(stockErrors);
    return Object.keys(stockErrors).length === 0;
  }

  /**
   * Validates form data before submission.
   */
  function validateForm(): boolean {
    const newErrors: Record<string, string> = {};

    if (!userId) {
      newErrors.userId = "Selecione um usuario";
    }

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
            newErrors[`item-${index}-quantity`] = "Quantidade deve ser um numero positivo";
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
        const nextErrors = { ...prev };
        delete nextErrors.userId;
        return nextErrors;
      });
    }

    if (submitError) {
      setSubmitError(null);
    }
  }

  /**
   * Handles item field changes.
   */
  function handleItemChange(index: number, field: keyof SaleFormItemInput, value: string) {
    const newItems = [...items];

    if (newItems[index]) {
      newItems[index][field] = value;
    }

    setItems(newItems);

    const errorKey = `item-${index}-${field === "productId" ? "product" : "quantity"}`;
    if (errors[errorKey]) {
      setErrors((prev) => {
        const nextErrors = { ...prev };
        delete nextErrors[errorKey];
        return nextErrors;
      });
    }

    if (submitError) {
      setSubmitError(null);
    }

    validateStock(newItems);
  }

  /**
   * Adds a new item row.
   */
  function addItem() {
    const newItems = [...items, { productId: "", quantity: "" }];
    setItems(newItems);
    validateStock(newItems);
  }

  /**
   * Removes an item row.
   */
  function removeItem(index: number) {
    if (items.length <= 1) {
      return;
    }

    const newItems = items.filter((_, currentIndex) => currentIndex !== index);
    setItems(newItems);

    const errorKeys = Object.keys(errors).filter((key) => key.startsWith(`item-${index}-`));
    if (errorKeys.length > 0) {
      setErrors((prev) => {
        const nextErrors = { ...prev };
        errorKeys.forEach((key) => delete nextErrors[key]);
        return nextErrors;
      });
    }

    validateStock(newItems);
  }

  /**
   * Handles form submission.
   */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (!validateStock(items)) {
      setSubmitError("Alguns itens tem estoque insuficiente. Verifique as quantidades.");
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError(null);

      const saleData: CreateSaleInput = {
        userId,
        items: getAggregatedSaleItems(items),
      };

      await api.sales.create(saleData);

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

      <form onSubmit={handleSubmit} className="space-y-6 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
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

        <div>
          <label htmlFor="userId" className="block text-sm font-medium text-neutral-900">
            Usuario <span className="text-error-600">*</span>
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
            <option value="">Selecione um usuario</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
          {errors.userId ? (
            <p className="mt-1 text-sm text-error-600">{errors.userId}</p>
          ) : loadingUsers ? (
            <p className="mt-1 text-xs text-neutral-500">Carregando usuarios...</p>
          ) : users.length === 0 ? (
            <p className="mt-1 text-xs text-warning-600">
              Nenhum usuario encontrado.{" "}
              <a href="/users/new" className="underline">
                Criar usuario
              </a>
            </p>
          ) : (
            <p className="mt-1 text-xs text-neutral-500">Selecione o usuario responsavel pela venda</p>
          )}
        </div>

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
                    {products.map((product) => {
                      const selectedInAnotherItem = isProductSelectedInAnotherItem(items, product.id, index);

                      return (
                        <option
                          key={product.id}
                          value={product.id}
                          disabled={selectedInAnotherItem}
                        >
                          {product.name} - {formatCurrency(product.salePrice)} (Estoque: {product.stockQuantity})
                          {selectedInAnotherItem ? " - Ja selecionado" : ""}
                        </option>
                      );
                    })}
                  </select>
                  {errors[`item-${index}-product`] && (
                    <p className="mt-1 text-sm text-error-600">{errors[`item-${index}-product`]}</p>
                  )}
                </div>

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

                {item.productId && item.quantity && (
                  <div className="flex w-40 items-center rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2">
                    <Package className="mr-2 h-4 w-4 text-neutral-500" />
                    <span className="text-sm font-medium text-neutral-900">
                      {formatCurrency(
                        (products.find((product) => product.id === item.productId)?.salePrice ?? 0) *
                          Number.parseInt(item.quantity, 10) || 0,
                      )}
                    </span>
                  </div>
                )}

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

        <p className="text-center text-xs text-neutral-500">
          <span className="text-error-600">*</span> Campos obrigatorios
        </p>
      </form>
    </div>
  );
}
