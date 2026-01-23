"use client";

import { useState, useCallback, useEffect } from "react";
import type { Toast, ToastVariant } from "@/components/ui/toast";

/**
 * Toast manager hook for displaying notifications.
 *
 * Provides a simple API for showing toast notifications with automatic
 * cleanup and unique ID generation.
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { toasts, show, dismiss } = useToast();
 *
 *   const handleSuccess = () => {
 *     show('success', 'Sucesso!', 'Operação concluída.');
 *   };
 *
 *   return (
 *     <>
 *       <button onClick={handleSuccess}>Show Success</button>
 *       <ToastContainer>
 *         {toasts.map(toast => (
 *           <Toast key={toast.id} toast={toast} onDismiss={dismiss} />
 *         ))}
 *       </ToastContainer>
 *     </>
 *   );
 * }
 * ```
 */
export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  /**
   * Generates a unique ID for new toasts.
   */
  const generateId = useCallback(() => {
    return `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  /**
   * Shows a new toast notification.
   *
   * @param variant - Toast type (success, error, warning, info)
   * @param title - Toast title
   * @param description - Optional detailed message
   * @param duration - Auto-dismiss duration in ms (0 for no auto-dismiss)
   */
  const show = useCallback(
    (
      variant: ToastVariant,
      title: string,
      description?: string,
      duration?: number
    ) => {
      const id = generateId();
      const newToast: Toast = {
        id,
        variant,
        title,
        description,
        duration,
      };

      setToasts((prev) => [...prev, newToast]);

      return id;
    },
    [generateId]
  );

  /**
   * Dismisses a toast by ID.
   *
   * @param id - Toast ID to dismiss
   */
  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  /**
   * Clears all toasts.
   */
  const clear = useCallback(() => {
    setToasts([]);
  }, []);

  // Convenience methods for common variants
  const success = useCallback(
    (title: string, description?: string, duration?: number) => {
      return show("success", title, description, duration);
    },
    [show]
  );

  const error = useCallback(
    (title: string, description?: string, duration?: number) => {
      return show("error", title, description, duration);
    },
    [show]
  );

  const warning = useCallback(
    (title: string, description?: string, duration?: number) => {
      return show("warning", title, description, duration);
    },
    [show]
  );

  const info = useCallback(
    (title: string, description?: string, duration?: number) => {
      return show("info", title, description, duration);
    },
    [show]
  );

  return {
    toasts,
    show,
    dismiss,
    clear,
    success,
    error,
    warning,
    info,
  };
}

/**
 * Global toast context type for advanced usage.
 *
 * Use this with React Context to share toast state across the app.
 */
export interface ToastContextValue {
  toasts: Toast[];
  show: (variant: ToastVariant, title: string, description?: string, duration?: number) => string;
  dismiss: (id: string) => void;
  clear: () => void;
  success: (title: string, description?: string, duration?: number) => string;
  error: (title: string, description?: string, duration?: number) => string;
  warning: (title: string, description?: string, duration?: number) => string;
  info: (title: string, description?: string, duration?: number) => string;
}
