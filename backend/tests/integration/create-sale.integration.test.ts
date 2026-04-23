/**
 * CreateSale integration tests
 *
 * @vitest-environment node
 */

import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { PrismaClient } from '@prisma/client';
import { beforeAll, beforeEach, afterAll, describe, expect, it, vi } from 'vitest';
import { PrismaSaleRepository } from '@/repositories/PrismaSaleRepository';
import { CreateSaleUseCase } from '@/use-cases/CreateSale';
import { randomCuid } from '@/shared/randomCuid';

vi.mock('@/shared/randomCuid', () => ({
  randomCuid: vi.fn(),
}));

const schemaStatements = [
  `CREATE TABLE "Category" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
  )`,
  `CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'user',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
  )`,
  `CREATE TABLE "Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "purchasePrice" DECIMAL NOT NULL,
    "salePrice" DECIMAL NOT NULL,
    "stockQuantity" INTEGER NOT NULL DEFAULT 0,
    "categoryId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
  )`,
  `CREATE TABLE "Sale" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "total" DECIMAL NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Sale_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
  )`,
  `CREATE TABLE "SaleItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "quantity" INTEGER NOT NULL,
    "price" DECIMAL NOT NULL,
    "saleId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    CONSTRAINT "SaleItem_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SaleItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
  )`,
  `CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name")`,
  `CREATE UNIQUE INDEX "User_email_key" ON "User"("email")`,
];

describe('CreateSale integration', () => {
  let prisma: PrismaClient;
  let useCase: CreateSaleUseCase;
  let dbPath: string;

  beforeAll(async () => {
    const tempDir = join(process.cwd(), '.tmp-tests');
    mkdirSync(tempDir, { recursive: true });

    dbPath = join(tempDir, 'create-sale.integration.sqlite');
    rmSync(dbPath, { force: true });
    rmSync(`${dbPath}-journal`, { force: true });
    rmSync(`${dbPath}-wal`, { force: true });
    rmSync(`${dbPath}-shm`, { force: true });

    prisma = new PrismaClient({
      datasources: {
        db: {
          url: `file:${dbPath.replace(/\\/g, '/')}`,
        },
      },
    });

    await prisma.$connect();
    await prisma.$executeRawUnsafe('PRAGMA foreign_keys = ON');

    for (const statement of schemaStatements) {
      await prisma.$executeRawUnsafe(statement);
    }

    useCase = new CreateSaleUseCase(new PrismaSaleRepository(prisma));
  });

  beforeEach(async () => {
    vi.clearAllMocks();

    await prisma.saleItem.deleteMany();
    await prisma.sale.deleteMany();
    await prisma.product.deleteMany();
    await prisma.user.deleteMany();
    await prisma.category.deleteMany();

    await prisma.category.create({
      data: {
        id: 'cat-1',
        name: 'Category 1',
        createdAt: new Date('2026-04-23T12:00:00.000Z'),
        updatedAt: new Date('2026-04-23T12:00:00.000Z'),
      },
    });

    await prisma.user.create({
      data: {
        id: 'user-1',
        name: 'Jane Doe',
        email: 'jane@example.com',
        role: 'user',
        createdAt: new Date('2026-04-23T12:00:00.000Z'),
        updatedAt: new Date('2026-04-23T12:00:00.000Z'),
      },
    });
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.$disconnect();
    }
    rmSync(dbPath, { force: true });
    rmSync(`${dbPath}-journal`, { force: true });
    rmSync(`${dbPath}-wal`, { force: true });
    rmSync(`${dbPath}-shm`, { force: true });
  });

  it('should validate the summed quantity for duplicated products', async () => {
    await prisma.product.create({
      data: {
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 5,
        categoryId: 'cat-1',
        createdAt: new Date('2026-04-23T12:00:00.000Z'),
        updatedAt: new Date('2026-04-23T12:00:00.000Z'),
      },
    });

    vi.mocked(randomCuid)
      .mockReturnValueOnce('sale-1')
      .mockReturnValueOnce('item-1')
      .mockReturnValueOnce('item-2');

    await expect(useCase.execute({
      userId: 'user-1',
      items: [
        { productId: 'prod-1', quantity: 3 },
        { productId: 'prod-1', quantity: 3 },
      ],
    })).rejects.toThrow(
      'Insufficient stock for product Product 1. Available: 5, Requested: 6'
    );

    const product = await prisma.product.findUnique({
      where: { id: 'prod-1' },
    });
    const saleCount = await prisma.sale.count();

    expect(product?.stockQuantity).toBe(5);
    expect(saleCount).toBe(0);
  });

  it('should rollback stock changes when sale persistence fails', async () => {
    await prisma.product.create({
      data: {
        id: 'prod-1',
        name: 'Product 1',
        description: null,
        purchasePrice: 10,
        salePrice: 15,
        stockQuantity: 10,
        categoryId: 'cat-1',
        createdAt: new Date('2026-04-23T12:00:00.000Z'),
        updatedAt: new Date('2026-04-23T12:00:00.000Z'),
      },
    });

    await prisma.sale.create({
      data: {
        id: 'sale-duplicate',
        userId: 'user-1',
        total: 15,
        createdAt: new Date('2026-04-23T12:00:00.000Z'),
      },
    });

    vi.mocked(randomCuid)
      .mockReturnValueOnce('sale-duplicate')
      .mockReturnValueOnce('item-1');

    await expect(useCase.execute({
      userId: 'user-1',
      items: [{ productId: 'prod-1', quantity: 2 }],
    })).rejects.toThrow("Sale with ID 'sale-duplicate' already exists");

    const product = await prisma.product.findUnique({
      where: { id: 'prod-1' },
    });
    const saleCount = await prisma.sale.count();

    expect(product?.stockQuantity).toBe(10);
    expect(saleCount).toBe(1);
  });
});
