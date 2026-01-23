"use client";

import { useEffect } from "react";
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Toast notification variant types.
 */
export type ToastVariant = "success" | "error" | "warning" | "info";

/**
 * Toast notification data structure.
 */
export interface Toast {
  /** Unique toast identifier */
  id: string;
  /** Toast type/variant */
  variant: ToastVariant;
  /** Toast message title */
  title: string;
  /** Optional detailed message */
  description?: string;
  /** Auto-dismiss after duration (ms) */
  duration?: number;
}

/**
 * Toast component props.
 */
interface ToastProps {
  /** Toast data */
  toast: Toast;
  /** Called when toast is dismissed */
  onDismiss: (id: string) => void;
}

/**
 * Variant-specific configuration for toast styling.
 */
const variantConfig = {
  success: {
    container: "border-success-200 bg-success-50",
    icon: "text-success-700",
    iconBg: "bg-success-100",
    title: "text-success-900",
    description: "text-success-700",
    Icon: CheckCircle,
  },
  error: {
    container: "border-error-200 bg-error-50",
    icon: "text-error-700",
    iconBg: "bg-error-100",
    title: "text-error-900",
    description: "text-error-700",
    Icon: AlertCircle,
  },
  warning: {
    container: "border-warning-200 bg-warning-50",
    icon: "text-warning-700",
    iconBg: "bg-warning-100",
    title: "text-warning-900",
    description: "text-warning-700",
    Icon: AlertTriangle,
  },
  info: {
    container: "border-primary-200 bg-primary-50",
    icon: "text-primary-700",
    iconBg: "bg-primary-100",
    title: "text-primary-900",
    description: "text-primary-700",
    Icon: Info,
  },
};

/**
 * Toast component for displaying notifications.
 *
 * Provides visual feedback for user actions with four variants:
 * - success: Confirmation of successful operations
 * - error: Error messages and validation failures
 * - warning: Warning messages for potential issues
 * - info: General information and status updates
 *
 * Features:
 * - Auto-dismiss after configurable duration
 * - Manual dismiss button
 * - Smooth enter/exit animations
 * - Icon-based visual indicators
 * - Accessible ARIA attributes
 *
 * @example
 * ```tsx
 * <Toast
 *   toast={{
 *     id: 'toast-1',
 *     variant: 'success',
 *     title: 'Produto criado',
 *     description: 'O produto foi criado com sucesso.',
 *     duration: 5000
 *   }}
 *   onDismiss={(id) => console.log('Dismissed', id)}
 * />
 * ```
 */
export function Toast({ toast, onDismiss }: ToastProps) {
  const config = variantConfig[toast.variant];
  const { Icon } = config;

  // Auto-dismiss after duration
  useEffect(() => {
    if (toast.duration === 0) return; // Don't auto-dismiss if duration is 0

    const duration = toast.duration ?? 5000; // Default 5 seconds
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, duration);

    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onDismiss]);

  return (
    <div
      role="alert"
      aria-live="polite"
      className={cn(
        "relative flex w-full items-start gap-3 rounded-lg border-2 p-4 shadow-md transition-all duration-300 ease-in-out",
        "animate-in slide-in-from-right-full fade-in",
        config.container
      )}
    >
      {/* Icon */}
      <div className={cn("flex-shrink-0 rounded-full p-1", config.iconBg)}>
        <Icon className={cn("h-4 w-4", config.icon)} />
      </div>

      {/* Content */}
      <div className="flex-1">
        <h4 className={cn("text-sm font-semibold", config.title)}>
          {toast.title}
        </h4>
        {toast.description && (
          <p className={cn("mt-1 text-sm", config.description)}>
            {toast.description}
          </p>
        )}
      </div>

      {/* Dismiss button */}
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className={cn(
          "flex-shrink-0 rounded-lg p-1 transition-colors",
          "hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-current focus:ring-offset-1",
          config.icon
        )}
        aria-label="Fechar notificação"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

/**
 * ToastContainer component for managing multiple toasts.
 *
 * Displays toasts in a fixed position in the top-right corner of the screen.
 * Supports stacking multiple toasts with proper spacing.
 *
 * @example
 * ```tsx
 * <ToastContainer>
 *   {toasts.map(toast => (
 *     <Toast
 *       key={toast.id}
 *       toast={toast}
 *       onDismiss={dismissToast}
 *     />
 *   ))}
 * </ToastContainer>
 * ```
 */
interface ToastContainerProps {
  children: React.ReactNode;
}

export function ToastContainer({ children }: ToastContainerProps) {
  return (
    <div
      className="fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-3"
      aria-label="Notificações"
      aria-live="polite"
    >
      {children}
    </div>
  );
}
