"use client";

import { useCallback } from "react";
import { api, ApiRequestError } from "@/lib/api";
import { type ToastContextValue } from "./useToast";

/**
 * API mutation result type.
 */
export interface ApiMutationResult<T> {
  /** Success indicator */
  success: boolean;
  /** Result data (if successful) */
  data?: T;
  /** Error message (if failed) */
  error?: string;
}

/**
 * Custom hook for API operations with automatic toast notifications.
 *
 * Wraps API calls with toast notifications for success and error states.
 * Provides a convenient way to handle API calls with user feedback.
 *
 * @param toast - Toast context value from useToast hook
 * @returns Object with mutation helper methods
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const toast = useToast();
 *   const { mutateAsync } = useApiWithToast(toast);
 *
 *   const handleDelete = async (id: string) => {
 *     await mutateAsync({
 *       apiCall: () => api.products.delete(id),
 *       successTitle: 'Produto excluído',
 *       successDescription: 'O produto foi excluído com sucesso.',
 *       errorTitle: 'Erro ao excluir',
 *     });
 *   };
 *
 *   return <button onClick={() => handleDelete('prod-123')}>Excluir</button>;
 * }
 * ```
 */
export function useApiWithToast(toast: ToastContextValue) {
  /**
   * Executes an API mutation with toast notifications.
   *
   * Shows success toast on successful completion.
   * Shows error toast with user-friendly message on failure.
   *
   * @param options - Mutation options
   * @returns Promise resolving to mutation result
   */
  const mutateAsync = useCallback(
    async <T,>({
      apiCall,
      successTitle,
      successDescription,
      successDuration = 3000,
      errorTitle = "Erro na operação",
      errorDuration = 5000,
    }: {
      /** API call to execute (returns Promise) */
      apiCall: () => Promise<T>;
      /** Toast title on success */
      successTitle: string;
      /** Optional toast description on success */
      successDescription?: string;
      /** Duration for success toast (default: 3000ms) */
      successDuration?: number;
      /** Toast title on error (default: "Erro na operação") */
      errorTitle?: string;
      /** Duration for error toast (default: 5000ms) */
      errorDuration?: number;
    }): Promise<ApiMutationResult<T>> => {
      try {
        const data = await apiCall();

        // Show success toast
        toast.success(successTitle, successDescription, successDuration);

        return { success: true, data };
      } catch (error) {
        // Get user-friendly error message
        const errorMessage = api.getUserMessage(error);

        // Show error toast
        toast.error(errorTitle || "Erro na operação", errorMessage, errorDuration);

        return { success: false, error: errorMessage };
      }
    },
    [toast]
  );

  /**
   * Executes an API mutation with optimistic loading state.
   *
   * Similar to mutateAsync but includes a loading callback for UI feedback.
   *
   * @param options - Mutation options with loading callback
   * @returns Promise resolving to mutation result
   *
   * @example
   * ```tsx
   * const [loading, setLoading] = useState(false);
   *
   * const handleSave = async () => {
   *   await mutateWithLoading({
   *     apiCall: () => api.products.create(data),
   *     successTitle: 'Produto criado',
   *     onLoadingChange: setLoading,
   *   });
   * };
   * ```
   */
  const mutateWithLoading = useCallback(
    async <T,>({
      apiCall,
      onLoadingChange,
      ...options
    }: {
      /** API call to execute */
      apiCall: () => Promise<T>;
      /** Callback to set loading state */
      onLoadingChange: (loading: boolean) => void;
      /** Success/error options */
      successTitle: string;
      successDescription?: string;
      successDuration?: number;
      errorTitle?: string;
      errorDuration?: number;
    }): Promise<ApiMutationResult<T>> => {
      try {
        onLoadingChange(true);
        return await mutateAsync({ apiCall, ...options });
      } finally {
        onLoadingChange(false);
      }
    },
    [mutateAsync]
  );

  /**
   * Executes an API mutation silently (no success toast).
   *
   * Only shows error toasts, not success notifications.
   * Useful for operations that shouldn't interrupt the user.
   *
   * @param options - Mutation options
   * @returns Promise resolving to mutation result
   */
  const mutateSilent = useCallback(
    async <T,>({
      apiCall,
      errorTitle = "Erro na operação",
      errorDuration = 5000,
    }: {
      /** API call to execute */
      apiCall: () => Promise<T>;
      /** Toast title on error */
      errorTitle?: string;
      /** Duration for error toast */
      errorDuration?: number;
    }): Promise<ApiMutationResult<T>> => {
      try {
        const data = await apiCall();
        return { success: true, data };
      } catch (error) {
        const errorMessage = api.getUserMessage(error);
        toast.error(errorTitle || "Erro na operação", errorMessage, errorDuration);
        return { success: false, error: errorMessage };
      }
    },
    [toast]
  );

  return {
    mutateAsync,
    mutateWithLoading,
    mutateSilent,
  };
}

/**
 * Helper function to check if an error is a specific type.
 *
 * @param error - Error to check
 * @param statusCode - Expected status code
 * @returns True if error matches status code
 */
export function isApiErrorWithStatus(
  error: unknown,
  statusCode: number
): error is ApiRequestError {
  return error instanceof ApiRequestError && error.statusCode === statusCode;
}

/**
 * Helper function to extract field-specific errors.
 *
 * Wraps api.getFieldErrors for convenience.
 *
 * @param error - Error from API call
 * @returns Field errors object or null
 */
export function getFieldErrors(error: unknown): Record<string, string> | null {
  return api.getFieldErrors(error);
}
