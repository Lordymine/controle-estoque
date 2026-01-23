"use client";

import { createContext, useContext, type ReactNode } from "react";
import { ToastContainer, Toast } from "@/components/ui/toast";
import { useToast, type ToastContextValue } from "@/lib/hooks/useToast";

/**
 * Toast context for global toast management.
 *
 * Provides toast functionality to all child components via React Context.
 */
const ToastContext = createContext<ToastContextValue | undefined>(undefined);

/**
 * ToastProvider component props.
 */
interface ToastProviderProps {
  /** Child components */
  children: ReactNode;
}

/**
 * ToastProvider component for global toast notifications.
 *
 * Wraps the application with toast functionality.
 * Place this provider high in the component tree (e.g., in layout.tsx).
 *
 * @example
 * ```tsx
 * // app/layout.tsx
 * import { ToastProvider } from "@/components/providers/ToastProvider";
 *
 * export default function RootLayout({ children }) {
 *   return (
 *     <html>
 *       <body>
 *         <ToastProvider>
 *           {children}
 *         </ToastProvider>
 *       </body>
 *     </html>
 *   );
 * }
 * ```
 *
 * Then use in any component:
 * ```tsx
 * import { useToast } from "@/lib/hooks/useToast";
 *
 * function MyComponent() {
 *   const toast = useToast();
 *
 *   const handleClick = () => {
 *     toast.success('Sucesso!', 'Operação concluída.');
 *   };
 *
 *   return <button onClick={handleClick}>Show Toast</button>;
 * }
 * ```
 */
export function ToastProvider({ children }: ToastProviderProps) {
  const toast = useToast();

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer>
        {toast.toasts.map((toastItem) => (
          <Toast
            key={toastItem.id}
            toast={toastItem}
            onDismiss={toast.dismiss}
          />
        ))}
      </ToastContainer>
    </ToastContext.Provider>
  );
}

/**
 * Hook to access toast context.
 *
 * Must be used within a ToastProvider.
 *
 * @throws Error if used outside ToastProvider
 * @returns Toast context value
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { success, error, info, warning } = useToastContext();
 *
 *   return (
 *     <>
 *       <button onClick={() => success('Sucesso!')}>Success</button>
 *       <button onClick={() => error('Erro!')}>Error</button>
 *       <button onClick={() => info('Info!')}>Info</button>
 *       <button onClick={() => warning('Warning!')}>Warning</button>
 *     </>
 *   );
 * }
 * ```
 */
export function useToastContext(): ToastContextValue {
  const context = useContext(ToastContext);

  if (context === undefined) {
    throw new Error("useToastContext must be used within a ToastProvider");
  }

  return context;
}
