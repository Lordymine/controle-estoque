"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Category } from "@/lib/types";
import {
  Folder,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";

/**
 * Categories list page.
 *
 * Displays all categories in a table with actions.
 * This is a client component that fetches data from the backend API.
 *
 * Features:
 * - Category table with name, created date, product count
 * - Visual indicators for categories
 * - Responsive design
 * - Loading and error states
 */

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCategories() {
      try {
        setLoading(true);
        setError(null);
        const data = await api.categories.list();
        setCategories(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Erro ao carregar categorias"
        );
      } finally {
        setLoading(false);
      }
    }

    loadCategories();
  }, []);

  /**
   * Handles category deletion with confirmation.
   */
  async function handleDelete(category: Category) {
    if (!confirm(`Tem certeza que deseja excluir a categoria "${category.name}"?`)) {
      return;
    }

    try {
      await api.categories.delete(category.id);
      setCategories((prev) => prev.filter((c) => c.id !== category.id));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao excluir categoria";
      alert(`Erro ao excluir categoria: ${errorMessage}`);
    }
  }

  /**
   * Formats date to Brazilian Portuguese format.
   */
  function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  }

  return (
    <div className="container py-8">
      {/* Page header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-neutral-900">Categorias</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Gerencie as categorias de produtos
          </p>
        </div>
        <Link
          href="/categories/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
        >
          <Plus className="h-4 w-4" />
          Nova Categoria
        </Link>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary-200 border-t-primary-600"></div>
            <p className="mt-4 text-sm text-neutral-600">Carregando categorias...</p>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="rounded-lg border-2 border-error-200 bg-error-50 p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-error-100 p-2">
              <Folder className="h-5 w-5 text-error-700" />
            </div>
            <div>
              <h3 className="font-semibold text-error-900">
                Erro ao carregar categorias
              </h3>
              <p className="text-sm text-error-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Categories table */}
      {!loading && !error && (
        <>
          {categories.length === 0 ? (
            // Empty state
            <div className="flex flex-col items-center justify-center py-12">
              <div className="rounded-full bg-neutral-100 p-6">
                <Folder className="h-12 w-12 text-neutral-400" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-neutral-900">
                Nenhuma categoria cadastrada
              </h3>
              <p className="mt-2 text-sm text-neutral-600">
                Comece adicionando sua primeira categoria
              </p>
              <Link
                href="/categories/new"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700"
              >
                <Plus className="h-4 w-4" />
                Adicionar Categoria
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
                      Categoria
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-neutral-700"
                    >
                      Data de Criação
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
                  {categories.map((category) => (
                    <tr
                      key={category.id}
                      className="transition-colors hover:bg-neutral-50"
                    >
                      {/* Category info */}
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100">
                            <Folder className="h-5 w-5 text-primary-700" />
                          </div>
                          <div>
                            <div className="font-medium text-neutral-900">
                              {category.name}
                            </div>
                            <div className="mt-1 text-xs text-neutral-500">
                              ID: {category.id.slice(0, 8)}...
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Created date */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-neutral-900">
                          {formatDate(category.createdAt)}
                        </div>
                        <div className="text-xs text-neutral-500">
                          {formatDate(category.updatedAt)}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/categories/${category.id}/edit`}
                            className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Editar
                          </Link>
                          <button
                            onClick={() => handleDelete(category)}
                            className="inline-flex items-center gap-1 rounded-lg border border-error-300 px-3 py-1.5 text-sm font-medium text-error-700 transition-colors hover:bg-error-50 focus:outline-none focus:ring-2 focus:ring-error-500 focus:ring-offset-2"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
