"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UserForm } from "@/components/users/UserForm";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import { User as UserIcon, AlertCircle } from "lucide-react";

/**
 * Edit User page component.
 *
 * This page allows users to edit existing users.
 * It fetches the user data, then displays the form.
 *
 * Features:
 * - Data fetching for user
 * - Loading and error states
 * - Client-side form handling with validation
 */

interface EditUserPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditUserPage({ params }: EditUserPageProps) {
  const router = useRouter();
  const [userId, setUserId] = useState<string>("");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Resolve params promise
  useEffect(() => {
    params.then((resolvedParams) => {
      setUserId(resolvedParams.id);
    });
  }, [params]);

  useEffect(() => {
    if (!userId) return;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        // Fetch user data
        const userData = await api.users.get(userId);
        setUser(userData);
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Erro ao carregar dados do usuário";
        setError(errorMessage);

        // If user not found, redirect back to users list after a delay
        if (err instanceof Error && err.message.includes("404")) {
          setTimeout(() => {
            router.push("/users");
          }, 3000);
        }
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [userId, router]);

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
                  Erro ao carregar usuário
                </h3>
                <p className="text-sm text-error-700">{error}</p>
                <p className="mt-2 text-xs text-error-600">
                  Você será redirecionado para a lista de usuários em instantes...
                </p>
              </div>
            </div>
          </div>

          {/* Empty state illustration */}
          <div className="mt-8 flex flex-col items-center justify-center py-8">
            <div className="rounded-full bg-neutral-100 p-6">
              <UserIcon className="h-12 w-12 text-neutral-400" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Success state - render form
  return (
    <div className="container py-8">
      <UserForm user={user} />
    </div>
  );
}
