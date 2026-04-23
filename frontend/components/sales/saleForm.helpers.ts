import type { CreateSaleInput, Product } from "@/lib/types";

export interface SaleFormItemInput {
  productId: string;
  quantity: string;
}

function parseQuantity(quantity: string): number | null {
  const parsedQuantity = Number.parseInt(quantity, 10);

  if (Number.isNaN(parsedQuantity) || parsedQuantity <= 0) {
    return null;
  }

  return parsedQuantity;
}

export function getAggregatedSaleItems(
  items: SaleFormItemInput[],
): CreateSaleInput["items"] {
  const aggregatedItems = new Map<string, number>();

  for (const item of items) {
    const quantity = parseQuantity(item.quantity);

    if (!item.productId || quantity === null) {
      continue;
    }

    aggregatedItems.set(
      item.productId,
      (aggregatedItems.get(item.productId) ?? 0) + quantity,
    );
  }

  return Array.from(aggregatedItems.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

export function getStockValidationErrors(
  items: SaleFormItemInput[],
  products: Product[],
): Record<string, string> {
  const aggregatedItems = getAggregatedSaleItems(items);
  const requestedByProductId = new Map(
    aggregatedItems.map((item) => [item.productId, item.quantity]),
  );

  return items.reduce<Record<string, string>>((errors, item, index) => {
    const quantity = parseQuantity(item.quantity);

    if (!item.productId || quantity === null) {
      return errors;
    }

    const product = products.find((currentProduct) => currentProduct.id === item.productId);
    if (!product) {
      return errors;
    }

    const requestedQuantity = requestedByProductId.get(item.productId) ?? quantity;

    if (requestedQuantity > product.stockQuantity) {
      errors[`item-${index}`] =
        `Estoque insuficiente. Disponivel: ${product.stockQuantity}. ` +
        `Solicitado no total: ${requestedQuantity}.`;
    }

    return errors;
  }, {});
}

export function isProductSelectedInAnotherItem(
  items: SaleFormItemInput[],
  productId: string,
  currentIndex: number,
): boolean {
  if (!productId) {
    return false;
  }

  return items.some(
    (item, index) => index !== currentIndex && item.productId === productId,
  );
}
