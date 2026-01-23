"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ProductForm } from "@/components/products/ProductForm";
import { api } from "@/lib/api";
import type { Product, Category } from "@/lib/types";
import { Package, AlertCircle } from "lucide-react";

/**
 * Edit Product page component.
 *
 * This page allows users to edit existing products.
 * It fetches the product data and categories, then displays the form.
 *
 * Features:
 * - Data fetching for product and categories
 * - Loading and error states
 * - Client-side form handling with validation
 */

interface EditProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditProductPage({ params }: EditProductPageProps) {
  const router = useRouter();
  const [productId, setProductId] = useState<string>("");
  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Resolve params promise
  useEffect(() => {
    params.then((resolvedParams) => {
      setProductId(resolvedParams.id);
    });
  }, [params]);

  useEffect(() => {
    if (!productId) return;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        // Fetch product and categories in parallel
        const [productData, categoriesData] = await Promise.all([
          api.products.get(productId),
          api.categories.list(),
        ]);

        setProduct(productData);
        setCategories(categoriesData);
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Erro ao carregar dados do produto";
        setError(errorMessage);

        // If product not found, redirect back to products list after a delay
        if (err instanceof Error && err.message.includes("404")) {
          setTimeout(() => {
            router.push("/products");
          }, 3000);
        }
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [productId, router]);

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
              <div className="h-5 w-24 animate-pulse rounded bg-neutral-200"></div>
              <div className="h-10 animate-pulse rounded bg-neutral-200"></div>
            </div>

            <div className="space-y-4">
              <div className="h-5 w-32 animate-pulse rounded bg-neutral-200"></div>
              <div className="h-24 animate-pulse rounded bg-neutral-200"></div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-4">
                <div className="h-5 w-28 animate-pulse rounded bg-neutral-200"></div>
                <div className="h-10 animate-pulse rounded bg-neutral-200"></div>
              </div>
              <div className="space-y-4">
                <div className="h-5 w-28 animate-pulse rounded bg-neutral-200"></div>
                <div className="h-10 animate-pulse rounded bg-neutral-200"></div>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-4">
                <div className="h-5 w-36 animate-pulse rounded bg-neutral-200"></div>
                <div className="h-10 animate-pulse rounded bg-neutral-200"></div>
              </div>
              <div className="space-y-4">
                <div className="h-5 w-20 animate-pulse rounded bg-neutral-200"></div>
                <div className="h-10 animate-pulse rounded bg-neutral-200"></div>
              </div>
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
                  Erro ao carregar produto
                </h3>
                <p className="text-sm text-error-700">{error}</p>
                <p className="mt-2 text-xs text-error-600">
                  Você será redirecionado para a lista de produtos em instantes...
                </p>
              </div>
            </div>
          </div>

          {/* Empty state illustration */}
          <div className="mt-8 flex flex-col items-center justify-center py-8">
            <div className="rounded-full bg-neutral-100 p-6">
              <Package className="h-12 w-12 text-neutral-400" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Success state - render form
  return (
    <div className="container py-8">
      <ProductForm product={product} categories={categories} />
    </div>
  );
}
