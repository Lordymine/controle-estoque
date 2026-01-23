"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

/**
 * Products list page.
 *
 * Displays all products in a table with dual pricing (purchase and sale prices).
 * This is a client component that fetches data from the backend API.
 *
 * Features:
 * - Product table with name, description, prices, stock, category
 * - Visual indicators for low stock
 * - Profit margin calculation
 * - Responsive design
 * - Loading and error states
 */

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        setError(null);
        const data = await api.products.list();
        setProducts(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Erro ao carregar produtos"
        );
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  /**
   * Handles product deletion with confirmation.
   */
  async function handleDelete(product: Product) {
    if (!confirm(`Tem certeza que deseja excluir o produto "${product.name}"?`)) {
      return;
    }

    try {
      await api.products.delete(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao excluir produto";
      alert(`Erro ao excluir produto: ${errorMessage}`);
    }
  }

  return (
    <div className="container py-8">
      {/* Page header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-neutral-900">Produtos</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Gerencie seu catálogo de produtos
          </p>
        </div>
        <Link
          href="/products/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
        >
          <Plus className="h-4 w-4" />
          Novo Produto
        </Link>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary-200 border-t-primary-600"></div>
            <p className="mt-4 text-sm text-neutral-600">Carregando produtos...</p>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="rounded-lg border-2 border-error-200 bg-error-50 p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-error-100 p-2">
              <Package className="h-5 w-5 text-error-700" />
            </div>
            <div>
              <h3 className="font-semibold text-error-900">
                Erro ao carregar produtos
              </h3>
              <p className="text-sm text-error-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Products table */}
      {!loading && !error && (
        <>
          {products.length === 0 ? (
            // Empty state
            <div className="flex flex-col items-center justify-center py-12">
              <div className="rounded-full bg-neutral-100 p-6">
                <Package className="h-12 w-12 text-neutral-400" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-neutral-900">
                Nenhum produto cadastrado
              </h3>
              <p className="mt-2 text-sm text-neutral-600">
                Comece adicionando seu primeiro produto ao catálogo
              </p>
              <Link
                href="/products/new"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700"
              >
                <Plus className="h-4 w-4" />
                Adicionar Produto
              </Link>
            </div>
          ) : (
            // Table
            <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
              <table className="min-w-full divide-y divide-neutral-200">
                <thead className="bg-neutral-50">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-neutral-700"
                    >
                      Produto
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-neutral-700"
                    >
                      Preço de Compra
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-neutral-700"
                    >
                      Preço de Venda
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-neutral-700"
                    >
                      Margem
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-neutral-700"
                    >
                      Estoque
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wide text-neutral-700"
                    >
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {products.map((product) => {
                    const profitMargin = calculateProfitMargin(
                      product.purchasePrice,
                      product.salePrice
                    );
                    const isLowStock = product.stockQuantity < 10;

                    return (
                      <tr
                        key={product.id}
                        className="transition-colors hover:bg-neutral-50"
                      >
                        {/* Product info */}
                        <td className="px-6 py-4">
                          <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100">
                              <Package className="h-5 w-5 text-primary-700" />
                            </div>
                            <div>
                              <div className="font-medium text-neutral-900">
                                {product.name}
                              </div>
                              {product.description && (
                                <div className="mt-1 line-clamp-1 text-sm text-neutral-600">
                                  {product.description}
                                </div>
                              )}
                              <div className="mt-1 text-xs text-neutral-500">
                                ID: {product.id.slice(0, 8)}...
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Purchase price */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-neutral-700">
                            {formatCurrency(product.purchasePrice)}
                          </div>
                          <div className="mt-1 text-xs text-neutral-500">
                            Custo
                          </div>
                        </td>

                        {/* Sale price */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-success-700">
                            {formatCurrency(product.salePrice)}
                          </div>
                          <div className="mt-1 text-xs text-neutral-500">
                            Venda
                          </div>
                        </td>

                        {/* Profit margin */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <ProfitMarginBadge margin={profitMargin} />
                        </td>

                        {/* Stock quantity */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-2 rounded-lg px-3 py-1 text-sm font-medium">
                            {isLowStock ? (
                              <>
                                <TrendingDown className="h-4 w-4 text-warning-600" />
                                <span className="text-warning-700">
                                  {product.stockQuantity} un
                                </span>
                              </>
                            ) : (
                              <>
                                <TrendingUp className="h-4 w-4 text-success-600" />
                                <span className="text-success-700">
                                  {product.stockQuantity} un
                                </span>
                              </>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/products/${product.id}/edit`}
                              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
                              title="Editar produto"
                            >
                              <Pencil className="h-4 w-4" />
                              <span className="hidden sm:inline">Editar</span>
                            </Link>
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 rounded-lg border border-error-300 px-3 py-1.5 text-sm font-medium text-error-700 transition-colors hover:bg-error-50 focus:outline-none focus:ring-2 focus:ring-error-500 focus:ring-offset-2"
                              title="Excluir produto"
                              onClick={() => handleDelete(product)}
                            >
                              <Trash2 className="h-4 w-4" />
                              <span className="hidden sm:inline">Excluir</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Summary */}
          {products.length > 0 && (
            <div className="mt-6 rounded-lg bg-neutral-100 p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-neutral-700">
                  Total de produtos: <strong>{products.length}</strong>
                </div>
                <div className="flex gap-4 text-sm">
                  <div className="text-neutral-600">
                    Baixo estoque:{" "}
                    <strong className="text-warning-700">
                      {products.filter((p) => p.stockQuantity < 10).length}
                    </strong>
                  </div>
                  <div className="text-neutral-600">
                    Valor total em estoque:{" "}
                    <strong className="text-primary-700">
                      {formatCurrency(
                        products.reduce(
                          (total, p) => total + p.salePrice * p.stockQuantity,
                          0
                        )
                      )}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/**
 * Formats a number as Brazilian Real currency.
 */
function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

/**
 * Calculates profit margin percentage.
 */
function calculateProfitMargin(
  purchasePrice: number,
  salePrice: number
): number {
  if (purchasePrice === 0) return 0;
  return ((salePrice - purchasePrice) / purchasePrice) * 100;
}

/**
 * Badge component for profit margin display.
 */
function ProfitMarginBadge({ margin }: { margin: number }) {
  const isPositive = margin > 0;
  const isNeutral = margin === 0;

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
        isPositive
          ? "bg-success-50 text-success-700"
          : isNeutral
          ? "bg-neutral-100 text-neutral-700"
          : "bg-error-50 text-error-700"
      }`}
    >
      {isPositive ? (
        <TrendingUp className="h-3 w-3" />
      ) : (
        <TrendingDown className="h-3 w-3" />
      )}
      <span>{margin.toFixed(1)}%</span>
    </div>
  );
}
