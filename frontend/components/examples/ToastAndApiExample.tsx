"use client";

import { useState } from "react";
import { Loader2, CheckCircle, AlertCircle, Info, AlertTriangle } from "lucide-react";
import { useToastContext } from "@/components/providers/ToastProvider";
import { useApiWithToast } from "@/lib/hooks/useApiWithToast";
import { api } from "@/lib/api";

/**
 * Example component demonstrating toast notifications and API integration.
 *
 * This component shows how to:
 * 1. Use toast notifications with the useToastContext hook
 * 2. Combine API calls with automatic toast notifications
 * 3. Handle loading states during API calls
 * 4. Display user-friendly error messages
 *
 * @example
 * ```tsx
 * import { ToastProvider } from "@/components/providers/ToastProvider";
 * import { ToastAndApiExample } from "@/components/examples/ToastAndApiExample";
 *
 * export default function Page() {
 *   return (
 *     <ToastProvider>
 *       <ToastAndApiExample />
 *     </ToastProvider>
 *   );
 * }
 * ```
 */
export function ToastAndApiExample() {
  const toast = useToastContext();
  const { mutateAsync, mutateWithLoading } = useApiWithToast(toast);

  // Loading states for different operations
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [creatingProduct, setCreatingProduct] = useState(false);

  /**
   * Example 1: Simple toast notifications
   */
  const handleShowSuccessToast = () => {
    toast.success("Sucesso!", "A operação foi concluída com sucesso.");
  };

  const handleShowErrorToast = () => {
    toast.error("Erro!", "Ocorreu um erro ao processar sua solicitação.");
  };

  const handleShowWarningToast = () => {
    toast.warning("Atenção!", "Verifique os dados antes de continuar.");
  };

  const handleShowInfoToast = () => {
    toast.info("Informação", "Esta é uma mensagem informativa.");
  };

  /**
   * Example 2: API call with loading state tracking
   */
  const handleLoadProducts = async () => {
    try {
      setLoadingProducts(true);

      // Check if request is loading
      const isLoading = api.isLoading("/api/products", "GET");
      console.log("Is loading products:", isLoading);

      // Load products
      const products = await api.products.list();

      // Show success toast
      toast.success(
        "Produtos carregados",
        `${products.length} produto(s) encontrado(s).`
      );
    } catch (error) {
      // Get user-friendly error message
      const errorMessage = api.getUserMessage(error);
      toast.error("Erro ao carregar produtos", errorMessage);
    } finally {
      setLoadingProducts(false);
    }
  };

  /**
   * Example 3: API call with automatic toast notifications
   */
  const handleCreateProductWithToast = async () => {
    // This method automatically shows success/error toasts
    await mutateAsync({
      apiCall: () =>
        api.products.create({
          name: "Produto de Exemplo",
          description: "Criado para demonstração",
          purchasePrice: 10,
          salePrice: 15,
          stockQuantity: 100,
          categoryId: "example-category-id",
        }),
      successTitle: "Produto criado!",
      successDescription: "O produto foi cadastrado com sucesso.",
      errorTitle: "Erro ao criar produto",
    });
  };

  /**
   * Example 4: API call with loading state and automatic toasts
   */
  const handleCreateProductWithLoading = async () => {
    await mutateWithLoading({
      apiCall: () =>
        api.products.create({
          name: "Produto com Loading",
          description: "Demonstração de loading state",
          purchasePrice: 20,
          salePrice: 30,
          stockQuantity: 50,
          categoryId: "example-category-id",
        }),
      onLoadingChange: setCreatingProduct,
      successTitle: "Produto criado!",
      successDescription: "O produto foi cadastrado com sucesso.",
      errorTitle: "Erro ao criar produto",
    });
  };

  /**
   * Example 5: Check global loading state
   */
  const handleCheckGlobalLoading = () => {
    const hasAnyLoading = api.hasAnyLoading();
    const loadingCount = api.getLoadingCount();

    toast.info(
      "Estado de Loading",
      hasAnyLoading
        ? `${loadingCount} requisição(ões) em andamento`
        : "Nenhuma requisição em andamento"
    );
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-6">
      {/* Section 1: Basic Toast Examples */}
      <section className="space-y-4 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900">
            Notificações Toast
          </h2>
          <p className="text-sm text-neutral-600">
            Exemplos de notificações básicas
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            onClick={handleShowSuccessToast}
            className="flex items-center justify-center gap-2 rounded-lg border-2 border-success-200 bg-success-50 px-4 py-3 text-sm font-medium text-success-700 transition-colors hover:bg-success-100"
          >
            <CheckCircle className="h-4 w-4" />
            Success
          </button>

          <button
            onClick={handleShowErrorToast}
            className="flex items-center justify-center gap-2 rounded-lg border-2 border-error-200 bg-error-50 px-4 py-3 text-sm font-medium text-error-700 transition-colors hover:bg-error-100"
          >
            <AlertCircle className="h-4 w-4" />
            Error
          </button>

          <button
            onClick={handleShowWarningToast}
            className="flex items-center justify-center gap-2 rounded-lg border-2 border-warning-200 bg-warning-50 px-4 py-3 text-sm font-medium text-warning-700 transition-colors hover:bg-warning-100"
          >
            <AlertTriangle className="h-4 w-4" />
            Warning
          </button>

          <button
            onClick={handleShowInfoToast}
            className="flex items-center justify-center gap-2 rounded-lg border-2 border-primary-200 bg-primary-50 px-4 py-3 text-sm font-medium text-primary-700 transition-colors hover:bg-primary-100"
          >
            <Info className="h-4 w-4" />
            Info
          </button>
        </div>
      </section>

      {/* Section 2: API with Loading State */}
      <section className="space-y-4 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900">
            API com Loading Manual
          </h2>
          <p className="text-sm text-neutral-600">
            Exemplo de chamada de API com controle manual de loading
          </p>
        </div>

        <div className="flex flex-wrap gap-4">
          <button
            onClick={handleLoadProducts}
            disabled={loadingProducts}
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingProducts ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Carregando...
              </>
            ) : (
              "Carregar Produtos"
            )}
          </button>

          <button
            onClick={handleCheckGlobalLoading}
            className="rounded-lg border border-neutral-300 px-6 py-3 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50"
          >
            Verificar Loading Global
          </button>
        </div>

        {api.isLoading("/api/products", "GET") && (
          <div className="flex items-center gap-2 text-sm text-primary-600">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Requisição em andamento...</span>
          </div>
        )}
      </section>

      {/* Section 3: API with Automatic Toasts */}
      <section className="space-y-4 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900">
            API com Toasts Automáticos
          </h2>
          <p className="text-sm text-neutral-600">
            Exemplo usando useApiWithToast para toasts automáticos
          </p>
        </div>

        <div className="flex flex-wrap gap-4">
          <button
            onClick={handleCreateProductWithToast}
            className="inline-flex items-center gap-2 rounded-lg bg-success-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-success-700"
          >
            Criar Produto (Toast Automático)
          </button>
        </div>
      </section>

      {/* Section 4: API with Loading and Toasts */}
      <section className="space-y-4 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900">
            API com Loading e Toasts
          </h2>
          <p className="text-sm text-neutral-600">
            Exemplo usando mutateWithLoading
          </p>
        </div>

        <div className="flex flex-wrap gap-4">
          <button
            onClick={handleCreateProductWithLoading}
            disabled={creatingProduct}
            className="inline-flex items-center gap-2 rounded-lg bg-warning-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-warning-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {creatingProduct ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Criando...
              </>
            ) : (
              "Criar Produto (Loading + Toast)"
            )}
          </button>
        </div>
      </section>

      {/* Section 5: Usage Guide */}
      <section className="space-y-4 rounded-lg border border-neutral-200 bg-neutral-50 p-6">
        <h2 className="text-xl font-bold text-neutral-900">Guia de Uso</h2>

        <div className="space-y-3 text-sm text-neutral-700">
          <div>
            <h3 className="font-semibold text-neutral-900">1. ToastProvider</h3>
            <p className="mt-1">
              Adicione <code className="rounded bg-neutral-200 px-1 py-0.5 text-xs">&lt;ToastProvider&gt;</code> no
              layout principal do app (app/layout.tsx).
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-neutral-900">2. useToastContext</h3>
            <p className="mt-1">
              Use o hook <code className="rounded bg-neutral-200 px-1 py-0.5 text-xs">useToastContext()</code> para
              acessar as funções de toast.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-neutral-900">3. API com Loading</h3>
            <p className="mt-1">
              Use <code className="rounded bg-neutral-200 px-1 py-0.5 text-xs">api.isLoading(endpoint, method)</code> para
              verificar se uma requisição está em andamento.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-neutral-900">4. useApiWithToast</h3>
            <p className="mt-1">
              Use o hook <code className="rounded bg-neutral-200 px-1 py-0.5 text-xs">useApiWithToast(toast)</code> para
              chamadas de API com toasts automáticos.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-neutral-900">5. Tratamento de Erros</h3>
            <p className="mt-1">
              Use <code className="rounded bg-neutral-200 px-1 py-0.5 text-xs">api.getUserMessage(error)</code> para
              obter mensagens de erro em português.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
