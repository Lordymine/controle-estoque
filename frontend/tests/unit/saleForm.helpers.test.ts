import { describe, expect, it } from "vitest";
import type { Product } from "@/lib/types";
import {
  getAggregatedSaleItems,
  getStockValidationErrors,
  isProductSelectedInAnotherItem,
  type SaleFormItemInput,
} from "@/components/sales/saleForm.helpers";

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: overrides.id ?? "product-1",
    name: overrides.name ?? "Produto teste",
    description: overrides.description ?? null,
    purchasePrice: overrides.purchasePrice ?? 10,
    salePrice: overrides.salePrice ?? 20,
    stockQuantity: overrides.stockQuantity ?? 10,
    categoryId: overrides.categoryId ?? "category-1",
    createdAt: overrides.createdAt ?? "2026-01-01T00:00:00.000Z",
    updatedAt: overrides.updatedAt ?? "2026-01-01T00:00:00.000Z",
  };
}

describe("saleForm.helpers", () => {
  it("agrega itens repetidos por productId antes do submit", () => {
    const items: SaleFormItemInput[] = [
      { productId: "product-1", quantity: "2" },
      { productId: "product-2", quantity: "1" },
      { productId: "product-1", quantity: "3" },
      { productId: "", quantity: "5" },
      { productId: "product-3", quantity: "0" },
    ];

    expect(getAggregatedSaleItems(items)).toEqual([
      { productId: "product-1", quantity: 5 },
      { productId: "product-2", quantity: 1 },
    ]);
  });

  it("marca todas as linhas do mesmo produto quando a soma excede o estoque", () => {
    const items: SaleFormItemInput[] = [
      { productId: "product-1", quantity: "6" },
      { productId: "product-1", quantity: "5" },
      { productId: "product-2", quantity: "2" },
    ];

    const products = [
      makeProduct({ id: "product-1", stockQuantity: 10 }),
      makeProduct({ id: "product-2", stockQuantity: 5 }),
    ];

    expect(getStockValidationErrors(items, products)).toEqual({
      "item-0": "Estoque insuficiente. Disponivel: 10. Solicitado no total: 11.",
      "item-1": "Estoque insuficiente. Disponivel: 10. Solicitado no total: 11.",
    });
  });

  it("nao marca erro quando a soma agregada cabe no estoque", () => {
    const items: SaleFormItemInput[] = [
      { productId: "product-1", quantity: "4" },
      { productId: "product-1", quantity: "6" },
    ];

    const products = [makeProduct({ id: "product-1", stockQuantity: 10 })];

    expect(getStockValidationErrors(items, products)).toEqual({});
  });

  it("identifica quando um produto ja esta selecionado em outra linha", () => {
    const items: SaleFormItemInput[] = [
      { productId: "product-1", quantity: "2" },
      { productId: "product-2", quantity: "1" },
    ];

    expect(isProductSelectedInAnotherItem(items, "product-1", 1)).toBe(true);
    expect(isProductSelectedInAnotherItem(items, "product-2", 1)).toBe(false);
    expect(isProductSelectedInAnotherItem(items, "", 1)).toBe(false);
  });
});
