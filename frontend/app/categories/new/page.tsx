"use client";

import { Suspense } from "react";
import { CategoryForm } from "@/components/categories/CategoryForm";

/**
 * New Category page component.
 *
 * This page allows users to create new categories.
 *
 * Features:
 * - Loading states with Suspense
 * - Client-side form handling with validation
 */

/**
 * Loading fallback for the new category page.
 */
function NewCategoryLoading() {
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

export default function NewCategoryPage() {
  return (
    <div className="container py-8">
      <Suspense fallback={<NewCategoryLoading />}>
        <CategoryForm category={null} />
      </Suspense>
    </div>
  );
}
