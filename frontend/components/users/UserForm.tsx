"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { User, CreateUserInput, UpdateUserInput } from "@/lib/types";
import { ArrowLeft, Save, Loader2, User as UserIcon } from "lucide-react";

/**
 * UserForm component for creating and editing users.
 *
 * This component handles both create and edit modes based on whether a user prop is provided.
 * It includes comprehensive validation, loading states, and error handling.
 *
 * @param user - Optional user data for edit mode (null for create mode)
 *
 * Features:
 * - Client-side validation before submission
 * - Email format validation
 * - Role dropdown
 * - Loading and error states
 * - Success handling with navigation
 */

interface UserFormProps {
  /** User data for edit mode (null for create mode) */
  user?: User | null;
}

export function UserForm({ user }: UserFormProps) {
  const router = useRouter();
  const isEditMode = Boolean(user);

  // Form state
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    role: user?.role || "user",
  });

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // UI state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  /**
   * Validates email format using regex.
   */
  function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validates form data before submission.
   * Returns true if valid, false otherwise.
   */
  function validateForm(): boolean {
    const newErrors: Record<string, string> = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = "Nome é obrigatório";
    } else if (formData.name.trim().length > 200) {
      newErrors.name = "Nome deve ter no máximo 200 caracteres";
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = "Email é obrigatório";
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = "Email inválido";
    } else if (formData.email.length > 255) {
      newErrors.email = "Email deve ter no máximo 255 caracteres";
    }

    // Role validation
    if (!formData.role) {
      newErrors.role = "Função é obrigatória";
    } else if (!["user", "admin", "manager"].includes(formData.role)) {
      newErrors.role = "Função inválida";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  /**
   * Handles form input changes.
   */
  function handleInputChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }

    // Clear submit error when user makes changes
    if (submitError) {
      setSubmitError(null);
    }
  }

  /**
   * Handles form submission.
   */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Validate form
    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError(null);

      // Prepare form data
      const submitData: CreateUserInput | UpdateUserInput = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        role: formData.role,
      };

      if (isEditMode && user) {
        // Update existing user
        await api.users.update(user.id, submitData as UpdateUserInput);
      } else {
        // Create new user
        await api.users.create(submitData as CreateUserInput);
      }

      // Navigate back to users list on success
      router.push("/users");
      router.refresh();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao salvar usuário. Tente novamente.";
      setSubmitError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Header */}
      <div className="mb-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-medium text-neutral-700 transition-colors hover:text-neutral-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Usuários
        </button>
        <h1 className="mt-4 text-3xl font-bold text-neutral-900">
          {isEditMode ? "Editar Usuário" : "Novo Usuário"}
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          {isEditMode
            ? "Atualize as informações do usuário"
            : "Preencha os dados para cadastrar um novo usuário"}
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        {/* Submit error */}
        {submitError && (
          <div className="rounded-lg border-2 border-error-200 bg-error-50 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-error-100 p-2">
                <UserIcon className="h-4 w-4 text-error-700" />
              </div>
              <div>
                <h3 className="font-semibold text-error-900">Erro ao salvar</h3>
                <p className="text-sm text-error-700">{submitError}</p>
              </div>
            </div>
          </div>
        )}

        {/* Name field */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-neutral-900">
            Nome Completo <span className="text-error-600">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            disabled={submitting}
            maxLength={200}
            className={errors.name
              ? "mt-1 block w-full rounded-lg border-2 border-error-300 px-3 py-2 text-sm focus:border-error-500 focus:ring-error-500 focus:outline-none"
              : "mt-1 block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-primary-500 focus:outline-none"
            }
            placeholder="Ex: João Silva"
          />
          {errors.name ? (
            <p className="mt-1 text-sm text-error-600">{errors.name}</p>
          ) : (
            <p className="mt-1 text-xs text-neutral-500">
              Máximo 200 caracteres
            </p>
          )}
        </div>

        {/* Email field */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-neutral-900">
            Email <span className="text-error-600">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            disabled={submitting}
            maxLength={255}
            autoComplete="email"
            className={errors.email
              ? "mt-1 block w-full rounded-lg border-2 border-error-300 px-3 py-2 text-sm focus:border-error-500 focus:ring-error-500 focus:outline-none"
              : "mt-1 block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-primary-500 focus:outline-none"
            }
            placeholder="Ex: joao.silva@empresa.com"
          />
          {errors.email ? (
            <p className="mt-1 text-sm text-error-600">{errors.email}</p>
          ) : (
            <p className="mt-1 text-xs text-neutral-500">
              Máximo 255 caracteres
            </p>
          )}
        </div>

        {/* Role dropdown */}
        <div>
          <label htmlFor="role" className="block text-sm font-medium text-neutral-900">
            Função <span className="text-error-600">*</span>
          </label>
          <select
            id="role"
            name="role"
            value={formData.role}
            onChange={handleInputChange}
            disabled={submitting}
            className={errors.role
              ? "mt-1 block w-full rounded-lg border-2 border-error-300 px-3 py-2 text-sm focus:border-error-500 focus:ring-error-500 focus:outline-none"
              : "mt-1 block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-primary-500 focus:outline-none"
            }
          >
            <option value="">Selecione uma função</option>
            <option value="user">Usuário</option>
            <option value="manager">Gerente</option>
            <option value="admin">Administrador</option>
          </select>
          {errors.role ? (
            <p className="mt-1 text-sm text-error-600">{errors.role}</p>
          ) : (
            <p className="mt-1 text-xs text-neutral-500">
              Selecione a função do usuário no sistema
            </p>
          )}
        </div>

        {/* Form actions */}
        <div className="flex items-center justify-end gap-3 border-t border-neutral-200 pt-6">
          <button
            type="button"
            onClick={() => router.back()}
            disabled={submitting}
            className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {isEditMode ? "Atualizar Usuário" : "Criar Usuário"}
              </>
            )}
          </button>
        </div>

        {/* Required fields notice */}
        <p className="text-center text-xs text-neutral-500">
          <span className="text-error-600">*</span> Campos obrigatórios
        </p>
      </form>
    </div>
  );
}
