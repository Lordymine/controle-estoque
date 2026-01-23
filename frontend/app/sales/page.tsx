"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Sale } from "@/lib/types";
import {
  ShoppingCart,
  Plus,
  Calendar,
  User,
  Package,
  AlertCircle,
} from "lucide-react";

/**
 * Sales list page.
 *
 * Displays all sales with their items, totals, and user information.
 * This is a client component that fetches data from the backend API.
 *
 * Features:
 * - Sales table with date, user, items, and total
 * - Detailed item breakdown for each sale
 * - Responsive design
 * - Loading and error states
 * - Summary statistics
 */

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSales() {
      try {
        setLoading(true);
        setError(null);
        const data = await api.sales.list();
        setSales(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao carregar vendas");
      } finally {
        setLoading(false);
      }
    }

    loadSales();
  }, []);

  /**
   * Formats number as Brazilian Real currency.
   */
  function formatCurrency(value: number): string {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  }

  /**
   * Formats date as localized string.
   */
  function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // Calculate statistics
  const totalSales = sales.length;
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
  const averageSale = totalSales > 0 ? totalRevenue / totalSales : 0;

  return (
    <div className="container py-8">
      {/* Page header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-neutral-900">Vendas</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Histórico de vendas e transações
          </p>
        </div>
        <Link
          href="/sales/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
        >
          <Plus className="h-4 w-4" />
          Nova Venda
        </Link>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary-200 border-t-primary-600"></div>
            <p className="mt-4 text-sm text-neutral-600">Carregando vendas...</p>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="rounded-lg border-2 border-error-200 bg-error-50 p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-error-100 p-2">
              <ShoppingCart className="h-5 w-5 text-error-700" />
            </div>
            <div>
              <h3 className="font-semibold text-error-900">
                Erro ao carregar vendas
              </h3>
              <p className="text-sm text-error-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Sales list */}
      {!loading && !error && (
        <>
          {/* Summary statistics */}
          {sales.length > 0 && (
            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-neutral-600">Total de Vendas</p>
                    <p className="mt-2 text-3xl font-bold text-neutral-900">{totalSales}</p>
                  </div>
                  <div className="rounded-full bg-primary-100 p-3">
                    <ShoppingCart className="h-6 w-6 text-primary-600" />
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-neutral-600">Receita Total</p>
                    <p className="mt-2 text-3xl font-bold text-success-700">
                      {formatCurrency(totalRevenue)}
                    </p>
                  </div>
                  <div className="rounded-full bg-success-100 p-3">
                    <Plus className="h-6 w-6 text-success-600" />
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-neutral-600">Ticket Médio</p>
                    <p className="mt-2 text-3xl font-bold text-neutral-900">
                      {formatCurrency(averageSale)}
                    </p>
                  </div>
                  <div className="rounded-full bg-info-100 p-3">
                    <Package className="h-6 w-6 text-info-600" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Empty state */}
          {sales.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-neutral-300 bg-neutral-50 py-12">
              <ShoppingCart className="mb-4 h-12 w-12 text-neutral-400" />
              <h3 className="text-lg font-semibold text-neutral-900">
                Nenhuma venda registrada
              </h3>
              <p className="mt-2 text-sm text-neutral-600">
                Comece a registrar suas vendas para ver o histórico aqui.
              </p>
              <Link
                href="/sales/new"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700"
              >
                <Plus className="h-4 w-4" />
                Criar Primeira Venda
              </Link>
            </div>
          )}

          {/* Sales table */}
          {sales.length > 0 && (
            <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
              <table className="min-w-full divide-y divide-neutral-200">
                <thead className="bg-neutral-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-neutral-500">
                      Data
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-neutral-500">
                      Usuário
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-neutral-500">
                      Itens
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-neutral-500">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {sales.map((sale) => (
                    <tr key={sale.id} className="bg-white transition-colors hover:bg-neutral-50">
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="flex items-center">
                          <Calendar className="mr-2 h-4 w-4 text-neutral-400" />
                          <span className="text-sm text-neutral-900">
                            {formatDate(sale.createdAt)}
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="flex items-center">
                          <User className="mr-2 h-4 w-4 text-neutral-400" />
                          <span className="text-sm text-neutral-900">
                            ID: {sale.userId.slice(0, 8)}...
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          {sale.items.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center gap-2 text-sm text-neutral-600"
                            >
                              <Package className="h-3 w-3 text-neutral-400" />
                              <span>
                                {item.quantity}x (ID: {item.productId.slice(0, 8)}...)
                              </span>
                              <span className="text-xs text-neutral-500">
                                {formatCurrency(item.price)} cada
                              </span>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <span className="text-lg font-semibold text-neutral-900">
                          {formatCurrency(sale.total)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Summary footer */}
          {sales.length > 0 && (
            <div className="mt-4 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-neutral-700">
                  Total de {sales.length} venda{sales.length !== 1 ? "s" : ""}
                </span>
                <span className="text-lg font-bold text-neutral-900">
                  {formatCurrency(totalRevenue)}
                </span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
