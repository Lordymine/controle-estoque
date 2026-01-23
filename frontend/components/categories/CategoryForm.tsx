"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Category, CreateCategoryInput, UpdateCategoryInput } from "@/lib/types";
import { ArrowLeft, Save, Loader2, Folder } from "lucide-react";

/**
 * CategoryForm component for creating and editing categories.
 *
 * This component handles both create and edit modes based on whether a category prop is provided.
 * It includes comprehensive validation, loading states, and error handling.
 *
 * @param category - Optional category data for edit mode (null for create mode)
 *
 * Features:
 * - Client-side validation before submission
 * - Loading and error states
 * - Success handling with navigation
 */

interface CategoryFormProps {
  /** Category data for edit mode (undefined for create mode) */
  category?: Category | null;
}

export function CategoryForm({ category }: CategoryFormProps) {
  const router = useRouter();
  const isEditMode = Boolean(category);

  // Form state
  const [formData, setFormData] = useState({
    name: category?.name || "",
  });

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // UI state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  /**
   * Validates form data before submission.
   * Returns true if valid, false otherwise.
   */
  function validateForm(): boolean {
    const newErrors: Record<string, string> = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = "Nome é obrigatório";
    } else if (formData.name.trim().length > 100) {
      newErrors.name = "Nome deve ter no máximo 100 caracteres";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  /**
   * Handles form input changes.
   */
  function handleInputChange(
    e: React.ChangeEvent<HTMLInputElement>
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
      const submitData: CreateCategoryInput | UpdateCategoryInput = {
        name: formData.name.trim(),
      };

      if (isEditMode && category) {
        // Update existing category
        await api.categories.update(category.id, submitData as UpdateCategoryInput);
      } else {
        // Create new category
        await api.categories.create(submitData as CreateCategoryInput);
      }

      // Navigate back to categories list on success
      router.push("/categories");
      router.refresh();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao salvar categoria. Tente novamente.";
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
          Voltar para Categorias
        </button>
        <h1 className="mt-4 text-3xl font-bold text-neutral-900">
          {isEditMode ? "Editar Categoria" : "Nova Categoria"}
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          {isEditMode
            ? "Atualize as informações da categoria"
            : "Preencha os dados para cadastrar uma nova categoria"}
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        {/* Submit error */}
        {submitError && (
          <div className="rounded-lg border-2 border-error-200 bg-error-50 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-error-100 p-2">
                <Folder className="h-4 w-4 text-error-700" />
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
            Nome da Categoria <span className="text-error-600">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            disabled={submitting}
            maxLength={100}
            className={errors.name
              ? "mt-1 block w-full rounded-lg border-2 border-error-300 px-3 py-2 text-sm focus:border-error-500 focus:ring-error-500 focus:outline-none"
              : "mt-1 block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-primary-500 focus:outline-none"
            }
            placeholder="Ex: Eletrônicos, Roupas, Alimentos"
          />
          {errors.name ? (
            <p className="mt-1 text-sm text-error-600">{errors.name}</p>
          ) : (
            <p className="mt-1 text-xs text-neutral-500">
              Máximo 100 caracteres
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
                {isEditMode ? "Atualizar Categoria" : "Criar Categoria"}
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
