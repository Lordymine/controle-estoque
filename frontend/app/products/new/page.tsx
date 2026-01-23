"use client";

import { Suspense } from "react";
import { ProductForm } from "@/components/products/ProductForm";
import { api } from "@/lib/api";
import type { Category } from "@/lib/types";

/**
 * New Product page component.
 *
 * This page allows users to create new products.
 * It fetches categories and passes them to the ProductForm component.
 *
 * Features:
 * - Server-side data fetching for categories
 * - Loading states with Suspense
 * - Client-side form handling with validation
 */

async function NewProductForm() {
  // Fetch categories on the server
  let categories: Category[] = [];
  try {
    categories = await api.categories.list();
  } catch (error) {
    // If fetching fails, the form will attempt to fetch on the client
    categories = [];
  }

  return <ProductForm product={null} categories={categories} />;
}

/**
 * Loading fallback for the new product page.
 */
function NewProductLoading() {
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

export default function NewProductPage() {
  return (
    <div className="container py-8">
      <Suspense fallback={<NewProductLoading />}>
        <NewProductForm />
      </Suspense>
    </div>
  );
}
