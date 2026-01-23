"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CategoryForm } from "@/components/categories/CategoryForm";
import { api } from "@/lib/api";
import type { Category } from "@/lib/types";
import { Folder, AlertCircle } from "lucide-react";

/**
 * Edit Category page component.
 *
 * This page allows users to edit existing categories.
 * It fetches the category data and displays the form.
 *
 * Features:
 * - Data fetching for category
 * - Loading and error states
 * - Client-side form handling with validation
 */

interface EditCategoryPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditCategoryPage({ params }: EditCategoryPageProps) {
  const router = useRouter();
  const [categoryId, setCategoryId] = useState<string>("");
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Resolve params promise
  useEffect(() => {
    params.then((resolvedParams) => {
      setCategoryId(resolvedParams.id);
    });
  }, [params]);

  useEffect(() => {
    if (!categoryId) return;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        // Fetch category
        const categoryData = await api.categories.get(categoryId);
        setCategory(categoryData);
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Erro ao carregar dados da categoria";
        setError(errorMessage);

        // If category not found, redirect back to categories list after a delay
        if (err instanceof Error && err.message.includes("404")) {
          setTimeout(() => {
            router.push("/categories");
          }, 3000);
        }
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [categoryId, router]);

  // Loading state
  if (loading) {
    return (
      <div className="container py-8">
        <div className="mx-auto max-w-3xl">
          {/* Header skeleton */}
          <div className="mb-6">
            <div className="h-4 w-32 animate-pulse rounded bg-neutral-200"></div>
            <div className="mt-4 h-8 w-48 animate-pulse rounded bg-neutral-200"></div>
            <div className="mt-2 h-4 w-64 animate-pulse rounded bg-neutral-200"></div>
          </div>

          {/* Form skeleton */}
          <div className="space-y-6 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
            <div className="space-y-4">
              <div className="h-5 w-40 animate-pulse rounded bg-neutral-200"></div>
              <div className="h-10 animate-pulse rounded bg-neutral-200"></div>
            </div>

            {/* Actions skeleton */}
            <div className="flex items-center justify-end gap-3 border-t border-neutral-200 pt-6">
              <div className="h-9 w-20 animate-pulse rounded bg-neutral-200"></div>
              <div className="h-9 w-32 animate-pulse rounded bg-neutral-200"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container py-8">
        <div className="mx-auto max-w-3xl">
          {/* Error message */}
          <div className="rounded-lg border-2 border-error-200 bg-error-50 p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-error-100 p-2">
                <AlertCircle className="h-5 w-5 text-error-700" />
              </div>
              <div>
                <h3 className="font-semibold text-error-900">
                  Erro ao carregar categoria
                </h3>
                <p className="text-sm text-error-700">{error}</p>
                <p className="mt-2 text-xs text-error-600">
                  Você será redirecionado para a lista de categorias em instantes...
                </p>
              </div>
            </div>
          </div>

          {/* Empty state illustration */}
          <div className="mt-8 flex flex-col items-center justify-center py-8">
            <div className="rounded-full bg-neutral-100 p-6">
              <Folder className="h-12 w-12 text-neutral-400" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Success state - render form
  return (
    <div className="container py-8">
      <CategoryForm category={category} />
    </div>
  );
}
