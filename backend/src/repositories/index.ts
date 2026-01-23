/**
 * Repository exports
 *
 * Centralized exports for all repository interfaces and implementations.
 * Provides clean imports for use cases and other layers.
 */

// Product
export { IProductRepository } from './IProductRepository';
export { PrismaProductRepository } from './PrismaProductRepository';

// Category
export { ICategoryRepository } from './ICategoryRepository';
export { PrismaCategoryRepository } from './PrismaCategoryRepository';

// User
export { IUserRepository } from './IUserRepository';
export { PrismaUserRepository } from './PrismaUserRepository';

// Sale
export { ISaleRepository } from './ISaleRepository';
export { PrismaSaleRepository } from './PrismaSaleRepository';
