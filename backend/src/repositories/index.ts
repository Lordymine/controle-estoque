/**
 * Repository exports
 *
 * Centralized exports for all repository interfaces and implementations.
 * Provides clean imports for use cases and other layers.
 */

// Product
export type { IProductRepository } from './IProductRepository';
export { PrismaProductRepository } from './PrismaProductRepository';

// Category
export type { ICategoryRepository } from './ICategoryRepository';
export { PrismaCategoryRepository } from './PrismaCategoryRepository';

// User
export type { IUserRepository } from './IUserRepository';
export { PrismaUserRepository } from './PrismaUserRepository';

// Sale
export type { ISaleRepository } from './ISaleRepository';
export { PrismaSaleRepository } from './PrismaSaleRepository';
