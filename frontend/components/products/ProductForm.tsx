"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Product, Category, CreateProductInput, UpdateProductInput } from "@/lib/types";
import { ArrowLeft, Save, Loader2, Package } from "lucide-react";

/**
 * ProductForm component for creating and editing products.
 *
 * This component handles both create and edit modes based on whether a product prop is provided.
 * It includes comprehensive validation, loading states, and error handling.
 *
 * @param product - Optional product data for edit mode (null for create mode)
 * @param categories - Array of available categories for the dropdown
 *
 * Features:
 * - Client-side validation before submission
 * - Category dropdown populated from API
 * - Loading and error states
 * - Success handling with navigation
 * - Brazilian Real currency formatting hints
 */

interface ProductFormProps {
  /** Product data for edit mode (undefined for create mode) */
  product?: Product | null;
  /** Categories array (if undefined, will fetch from API) */
  categories?: Category[];
}

export function ProductForm({ product, categories: initialCategories }: ProductFormProps) {
  const router = useRouter();
  const isEditMode = Boolean(product);

  // Form state
  const [formData, setFormData] = useState({
    name: product?.name || "",
    description: product?.description || "",
    purchasePrice: product?.purchasePrice?.toString() || "",
    salePrice: product?.salePrice?.toString() || "",
    stockQuantity: product?.stockQuantity?.toString() || "",
    categoryId: product?.categoryId || "",
  });

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // UI state
  const [categories, setCategories] = useState<Category[]>(initialCategories || []);
  const [loadingCategories, setLoadingCategories] = useState(!initialCategories);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Fetch categories on mount if not provided
  useEffect(() => {
    async function loadCategories() {
      if (initialCategories) return;

      try {
        setLoadingCategories(true);
        const data = await api.categories.list();
        setCategories(data);
      } catch (err) {
        setErrors((prev) => ({
          ...prev,
          categoryId: "Erro ao carregar categorias",
        }));
      } finally {
        setLoadingCategories(false);
      }
    }

    loadCategories();
  }, [initialCategories]);

  /**
   * Validates form data before submission.
   * Returns true if valid, false otherwise.
   */
  function validateForm(): boolean {
    const newErrors: Record<string, string> = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = "Nome é obrigatório";
    } else if (formData.name.trim().length > 200) {
      newErrors.name = "Nome deve ter no máximo 200 caracteres";
    }

    // Description validation (optional but has max length)
    if (formData.description && formData.description.length > 1000) {
      newErrors.description = "Descrição deve ter no máximo 1000 caracteres";
    }

    // Purchase price validation
    if (!formData.purchasePrice) {
      newErrors.purchasePrice = "Preço de compra é obrigatório";
    } else {
      const purchasePrice = Number.parseFloat(formData.purchasePrice);
      if (Number.isNaN(purchasePrice) || purchasePrice <= 0) {
        newErrors.purchasePrice = "Preço de compra deve ser um número positivo";
      }
    }

    // Sale price validation
    if (!formData.salePrice) {
      newErrors.salePrice = "Preço de venda é obrigatório";
    } else {
      const salePrice = Number.parseFloat(formData.salePrice);
      if (Number.isNaN(salePrice) || salePrice <= 0) {
        newErrors.salePrice = "Preço de venda deve ser um número positivo";
      }
    }

    // Validate that sale price is greater than purchase price (warning, not error)
    if (
      formData.purchasePrice &&
      formData.salePrice &&
      Number.parseFloat(formData.salePrice) <= Number.parseFloat(formData.purchasePrice)
    ) {
      newErrors.salePrice = "Preço de venda deve ser maior que o preço de compra";
    }

    // Stock quantity validation
    if (!formData.stockQuantity) {
      newErrors.stockQuantity = "Quantidade em estoque é obrigatória";
    } else {
      const stockQuantity = Number.parseInt(formData.stockQuantity, 10);
      if (Number.isNaN(stockQuantity) || stockQuantity < 0) {
        newErrors.stockQuantity = "Quantidade em estoque deve ser um número inteiro não negativo";
      }
    }

    // Category validation
    if (!formData.categoryId) {
      newErrors.categoryId = "Categoria é obrigatória";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  /**
   * Handles form input changes.
   */
  function handleInputChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }

    // Clear submit error when user makes changes
    if (submitError) {
      setSubmitError(null);
    }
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

    try {
      setSubmitting(true);
      setSubmitError(null);

      // Prepare form data based on mode
      // Note: categoryId is immutable and cannot be changed after creation
      const submitData: CreateProductInput | UpdateProductInput = isEditMode ? {
        // Update mode - exclude categoryId (immutable)
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        purchasePrice: Number.parseFloat(formData.purchasePrice),
        salePrice: Number.parseFloat(formData.salePrice),
        stockQuantity: Number.parseInt(formData.stockQuantity, 10),
      } : {
        // Create mode - include all fields including categoryId
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        purchasePrice: Number.parseFloat(formData.purchasePrice),
        salePrice: Number.parseFloat(formData.salePrice),
        stockQuantity: Number.parseInt(formData.stockQuantity, 10),
        categoryId: formData.categoryId,
      };

      if (isEditMode && product) {
        // Update existing product
        await api.products.update(product.id, submitData as UpdateProductInput);
      } else {
        // Create new product
        await api.products.create(submitData as CreateProductInput);
      }

      // Navigate back to products list on success
      router.push("/products");
      router.refresh();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao salvar produto. Tente novamente.";
      setSubmitError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  }

  /**
   * Formats number as Brazilian Real currency.
   */
  function formatCurrency(value: string): string {
    const num = Number.parseFloat(value);
    if (Number.isNaN(num)) return "R$ 0,00";
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(num);
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Header */}
      <div className="mb-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-medium text-neutral-700 transition-colors hover:text-neutral-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Produtos
        </button>
        <h1 className="mt-4 text-3xl font-bold text-neutral-900">
          {isEditMode ? "Editar Produto" : "Novo Produto"}
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          {isEditMode
            ? "Atualize as informações do produto"
            : "Preencha os dados para cadastrar um novo produto"}
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        {/* Submit error */}
        {submitError && (
          <div className="rounded-lg border-2 border-error-200 bg-error-50 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-error-100 p-2">
                <Package className="h-4 w-4 text-error-700" />
              </div>
              <div>
                <h3 className="font-semibold text-error-900">Erro ao salvar</h3>
                <p className="text-sm text-error-700">{submitError}</p>
              </div>
            </div>
          </div>
        )}

        {/* Name field */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-neutral-900">
            Nome do Produto <span className="text-error-600">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            disabled={submitting}
            maxLength={200}
            className={errors.name
              ? "mt-1 block w-full rounded-lg border-2 border-error-300 px-3 py-2 text-sm focus:border-error-500 focus:ring-error-500 focus:outline-none"
              : "mt-1 block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-primary-500 focus:outline-none"
            }
            placeholder="Ex: Camiseta Algodão Premium"
          />
          {errors.name ? (
            <p className="mt-1 text-sm text-error-600">{errors.name}</p>
          ) : (
            <p className="mt-1 text-xs text-neutral-500">
              Máximo 200 caracteres
            </p>
          )}
        </div>

        {/* Description field */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-neutral-900">
            Descrição
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            disabled={submitting}
            maxLength={1000}
            rows={4}
            className={errors.description
              ? "mt-1 block w-full rounded-lg border-2 border-error-300 px-3 py-2 text-sm focus:border-error-500 focus:ring-error-500 focus:outline-none"
              : "mt-1 block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-primary-500 focus:outline-none"
            }
            placeholder="Descreva as características do produto (opcional)"
          />
          {errors.description ? (
            <p className="mt-1 text-sm text-error-600">{errors.description}</p>
          ) : (
            <p className="mt-1 text-xs text-neutral-500">
              Máximo 1000 caracteres
            </p>
          )}
        </div>

        {/* Prices row */}
        <div className="grid gap-6 sm:grid-cols-2">
          {/* Purchase price field */}
          <div>
            <label htmlFor="purchasePrice" className="block text-sm font-medium text-neutral-900">
              Preço de Compra <span className="text-error-600">*</span>
            </label>
            <div className="relative mt-1">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm text-neutral-500">
                R$
              </span>
              <input
                type="number"
                id="purchasePrice"
                name="purchasePrice"
                value={formData.purchasePrice}
                onChange={handleInputChange}
                disabled={submitting}
                min="0"
                step="0.01"
                className={errors.purchasePrice
                  ? "block w-full rounded-lg border-2 border-error-300 py-2 pl-10 pr-3 text-sm focus:border-error-500 focus:ring-error-500 focus:outline-none"
                  : "block w-full rounded-lg border border-neutral-300 py-2 pl-10 pr-3 text-sm focus:border-primary-500 focus:ring-primary-500 focus:outline-none"
                }
                placeholder="0,00"
              />
            </div>
            {errors.purchasePrice ? (
              <p className="mt-1 text-sm text-error-600">{errors.purchasePrice}</p>
            ) : (
              <p className="mt-1 text-xs text-neutral-500">
                {formData.purchasePrice ? `≈ ${formatCurrency(formData.purchasePrice)}` : "Valor de custo"}
              </p>
            )}
          </div>

          {/* Sale price field */}
          <div>
            <label htmlFor="salePrice" className="block text-sm font-medium text-neutral-900">
              Preço de Venda <span className="text-error-600">*</span>
            </label>
            <div className="relative mt-1">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm text-neutral-500">
                R$
              </span>
              <input
                type="number"
                id="salePrice"
                name="salePrice"
                value={formData.salePrice}
                onChange={handleInputChange}
                disabled={submitting}
                min="0"
                step="0.01"
                className={errors.salePrice
                  ? "block w-full rounded-lg border-2 border-error-300 py-2 pl-10 pr-3 text-sm focus:border-error-500 focus:ring-error-500 focus:outline-none"
                  : "block w-full rounded-lg border border-neutral-300 py-2 pl-10 pr-3 text-sm focus:border-primary-500 focus:ring-primary-500 focus:outline-none"
                }
                placeholder="0,00"
              />
            </div>
            {errors.salePrice ? (
              <p className="mt-1 text-sm text-error-600">{errors.salePrice}</p>
            ) : (
              <p className="mt-1 text-xs text-neutral-500">
                {formData.salePrice ? `≈ ${formatCurrency(formData.salePrice)}` : "Valor de venda"}
              </p>
            )}
          </div>
        </div>

        {/* Stock quantity and category row */}
        <div className="grid gap-6 sm:grid-cols-2">
          {/* Stock quantity field */}
          <div>
            <label htmlFor="stockQuantity" className="block text-sm font-medium text-neutral-900">
              Quantidade em Estoque <span className="text-error-600">*</span>
            </label>
            <input
              type="number"
              id="stockQuantity"
              name="stockQuantity"
              value={formData.stockQuantity}
              onChange={handleInputChange}
              disabled={submitting}
              min="0"
              step="1"
              className={errors.stockQuantity
                ? "mt-1 block w-full rounded-lg border-2 border-error-300 px-3 py-2 text-sm focus:border-error-500 focus:ring-error-500 focus:outline-none"
                : "mt-1 block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-primary-500 focus:outline-none"
              }
              placeholder="0"
            />
            {errors.stockQuantity ? (
              <p className="mt-1 text-sm text-error-600">{errors.stockQuantity}</p>
            ) : (
              <p className="mt-1 text-xs text-neutral-500">
                Quantidade inicial em estoque
              </p>
            )}
          </div>

          {/* Category dropdown */}
          <div>
            <label htmlFor="categoryId" className="block text-sm font-medium text-neutral-900">
              Categoria <span className="text-error-600">*</span>
            </label>
            <select
              id="categoryId"
              name="categoryId"
              value={formData.categoryId}
              onChange={handleInputChange}
              disabled={submitting || loadingCategories}
              className={errors.categoryId
                ? "mt-1 block w-full rounded-lg border-2 border-error-300 px-3 py-2 text-sm focus:border-error-500 focus:ring-error-500 focus:outline-none"
                : "mt-1 block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-primary-500 focus:outline-none"
              }
            >
              <option value="">Selecione uma categoria</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.categoryId ? (
              <p className="mt-1 text-sm text-error-600">{errors.categoryId}</p>
            ) : loadingCategories ? (
              <p className="mt-1 text-xs text-neutral-500">Carregando categorias...</p>
            ) : categories.length === 0 ? (
              <p className="mt-1 text-xs text-warning-600">
                Nenhuma categoria encontrada.{" "}
                <a href="/categories/new" className="underline">
                  Criar categoria
                </a>
              </p>
            ) : (
              <p className="mt-1 text-xs text-neutral-500">
                Selecione a categoria do produto
              </p>
            )}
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
            disabled={submitting || loadingCategories}
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {isEditMode ? "Atualizar Produto" : "Criar Produto"}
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
