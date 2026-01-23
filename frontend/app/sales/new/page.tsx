import { Suspense } from "react";
import { api } from "@/lib/api";
import { SaleForm } from "@/components/sales/SaleForm";
import { Loader2 } from "lucide-react";

/**
 * New Sale Page
 *
 * Server component that fetches users and products data,
 * then renders the SaleForm client component with the data pre-loaded.
 *
 * This page follows Next.js 16 App Router patterns with Suspense for loading states.
 */

async function NewSalePageContent() {
  // Fetch users and products in parallel on the server
  const [users, products] = await Promise.all([
    api.users.list(),
    api.products.list(),
  ]);

  return <SaleForm users={users} products={products} />;
}

/**
 * Loading component shown while fetching data.
 */
function NewSalePageLoading() {
  return (
    <div className="flex min-h-[400px] items-center justify-center">
      <div className="text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary-600" />
        <p className="mt-2 text-sm text-neutral-600">Carregando dados...</p>
      </div>
    </div>
  );
}

export default function NewSalePage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Suspense fallback={<NewSalePageLoading />}>
        <NewSalePageContent />
      </Suspense>
    </div>
  );
}
