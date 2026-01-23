"use client";

import { Suspense } from "react";
import { UserForm } from "@/components/users/UserForm";

/**
 * New User page component.
 *
 * This page allows users to create new users.
 * It passes minimal props to the UserForm component for create mode.
 *
 * Features:
 * - Loading states with Suspense
 * - Client-side form handling with validation
 * - Email validation
 */

function NewUserForm() {
  return <UserForm user={null} />;
}

/**
 * Loading fallback for the new user page.
 */
function NewUserLoading() {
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
            <div className="h-5 w-20 animate-pulse rounded bg-neutral-200"></div>
            <div className="h-10 animate-pulse rounded bg-neutral-200"></div>
          </div>

          <div className="space-y-4">
            <div className="h-5 w-28 animate-pulse rounded bg-neutral-200"></div>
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

export default function NewUserPage() {
  return (
    <div className="container py-8">
      <Suspense fallback={<NewUserLoading />}>
        <NewUserForm />
      </Suspense>
    </div>
  );
}
