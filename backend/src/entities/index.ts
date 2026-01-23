/**
 * Entities Module
 *
 * Exports all domain entities for the inventory system.
 * These are pure TypeScript classes with business logic,
 * following Clean Architecture principles (no database concerns).
 */

export { Product, ProductProps } from './Product';
export { Category, CategoryProps } from './Category';
export { User, UserProps } from './User';
export { Sale, SaleItem, SaleProps, SaleItemProps } from './Sale';
