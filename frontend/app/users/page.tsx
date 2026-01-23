"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import { User as UserIcon, Plus, Pencil, Trash2, Shield, ShieldAlert } from "lucide-react";

/**
 * Users list page.
 *
 * Displays all users in a table with name, email, and role information.
 * This is a client component that fetches data from the backend API.
 *
 * Features:
 * - User table with name, email, role
 * - Visual indicators for user roles
 * - Email validation
 * - Responsive design
 * - Loading and error states
 */

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadUsers() {
      try {
        setLoading(true);
        setError(null);
        const data = await api.users.list();
        setUsers(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Erro ao carregar usuários"
        );
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
  }, []);

  /**
   * Handles user deletion with confirmation.
   */
  async function handleDelete(user: User) {
    if (!confirm(`Tem certeza que deseja excluir o usuário "${user.name}"?`)) {
      return;
    }

    try {
      await api.users.delete(user.id);
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao excluir usuário";
      alert(`Erro ao excluir usuário: ${errorMessage}`);
    }
  }

  return (
    <div className="container py-8">
      {/* Page header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-neutral-900">Usuários</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Gerencie os usuários do sistema
          </p>
        </div>
        <Link
          href="/users/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
        >
          <Plus className="h-4 w-4" />
          Novo Usuário
        </Link>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary-200 border-t-primary-600"></div>
            <p className="mt-4 text-sm text-neutral-600">Carregando usuários...</p>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="rounded-lg border-2 border-error-200 bg-error-50 p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-error-100 p-2">
              <UserIcon className="h-5 w-5 text-error-700" />
            </div>
            <div>
              <h3 className="font-semibold text-error-900">
                Erro ao carregar usuários
              </h3>
              <p className="text-sm text-error-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Users table */}
      {!loading && !error && (
        <>
          {users.length === 0 ? (
            // Empty state
            <div className="flex flex-col items-center justify-center py-12">
              <div className="rounded-full bg-neutral-100 p-6">
                <UserIcon className="h-12 w-12 text-neutral-400" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-neutral-900">
                Nenhum usuário cadastrado
              </h3>
              <p className="mt-2 text-sm text-neutral-600">
                Comece adicionando seu primeiro usuário ao sistema
              </p>
              <Link
                href="/users/new"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700"
              >
                <Plus className="h-4 w-4" />
                Adicionar Usuário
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
                      Usuário
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-neutral-700"
                    >
                      Email
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-neutral-700"
                    >
                      Função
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
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-neutral-50"
                    >
                      {/* User info */}
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100">
                            <UserIcon className="h-5 w-5 text-primary-700" />
                          </div>
                          <div>
                            <div className="font-medium text-neutral-900">
                              {user.name}
                            </div>
                            <div className="mt-1 text-xs text-neutral-500">
                              ID: {user.id.slice(0, 8)}...
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-neutral-700">
                          {user.email}
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <RoleBadge role={user.role} />
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/users/${user.id}/edit`}
                            className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
                            title="Editar usuário"
                          >
                            <Pencil className="h-4 w-4" />
                            <span className="hidden sm:inline">Editar</span>
                          </Link>
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-lg border border-error-300 px-3 py-1.5 text-sm font-medium text-error-700 transition-colors hover:bg-error-50 focus:outline-none focus:ring-2 focus:ring-error-500 focus:ring-offset-2"
                            title="Excluir usuário"
                            onClick={() => handleDelete(user)}
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="hidden sm:inline">Excluir</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Summary */}
          {users.length > 0 && (
            <div className="mt-6 rounded-lg bg-neutral-100 p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-neutral-700">
                  Total de usuários: <strong>{users.length}</strong>
                </div>
                <div className="flex gap-4 text-sm">
                  <div className="text-neutral-600">
                    Administradores:{" "}
                    <strong className="text-primary-700">
                      {users.filter((u) => u.role === "admin").length}
                    </strong>
                  </div>
                  <div className="text-neutral-600">
                    Gerentes:{" "}
                    <strong className="text-success-700">
                      {users.filter((u) => u.role === "manager").length}
                    </strong>
                  </div>
                  <div className="text-neutral-600">
                    Usuários:{" "}
                    <strong className="text-neutral-700">
                      {users.filter((u) => u.role === "user").length}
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
 * Badge component for user role display.
 */
function RoleBadge({ role }: { role: string }) {
  const isAdmin = role === "admin";
  const isManager = role === "manager";
  const isUser = role === "user";

  const roleLabels: Record<string, string> = {
    admin: "Administrador",
    manager: "Gerente",
    user: "Usuário",
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${
        isAdmin
          ? "bg-primary-50 text-primary-700"
          : isManager
          ? "bg-success-50 text-success-700"
          : isUser
          ? "bg-neutral-100 text-neutral-700"
          : "bg-warning-50 text-warning-700"
      }`}
    >
      {isAdmin ? (
        <Shield className="h-3 w-3" />
      ) : isManager ? (
        <ShieldAlert className="h-3 w-3" />
      ) : (
        <UserIcon className="h-3 w-3" />
      )}
      <span>{roleLabels[role] || role}</span>
    </div>
  );
}
