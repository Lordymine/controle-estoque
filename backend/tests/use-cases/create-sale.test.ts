/**
 * CreateSale Use Case Tests
 *
 * @vitest-environment node
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Sale } from '@/entities/Sale';
import { ISaleRepository } from '@/repositories/ISaleRepository';
import { CreateSaleUseCase } from '@/use-cases/CreateSale';
import { randomCuid } from '@/shared/randomCuid';

vi.mock('@/shared/randomCuid', () => ({
  randomCuid: vi.fn(),
}));

describe('CreateSaleUseCase', () => {
  let useCase: CreateSaleUseCase;
  let mockSaleRepository: ISaleRepository;

  beforeEach(() => {
    vi.clearAllMocks();

    mockSaleRepository = {
      createWithStockValidation: vi.fn(),
      create: vi.fn(),
      findById: vi.fn(),
      findAll: vi.fn(),
      delete: vi.fn(),
      exists: vi.fn(),
      findByUserId: vi.fn(),
    };

    useCase = new CreateSaleUseCase(mockSaleRepository);
  });

  it('should delegate creation to the sale repository with generated ids', async () => {
    const createdSale = Sale.fromObject({
      id: 'sale-1',
      userId: 'user-123',
      total: 75,
      createdAt: new Date('2026-04-23T12:00:00.000Z'),
      items: [
        {
          id: 'item-1',
          saleId: 'sale-1',
          productId: 'prod-1',
          quantity: 2,
          price: 15,
        },
        {
          id: 'item-2',
          saleId: 'sale-1',
          productId: 'prod-1',
          quantity: 3,
          price: 15,
        },
      ],
    });

    vi.mocked(randomCuid)
      .mockReturnValueOnce('sale-1')
      .mockReturnValueOnce('item-1')
      .mockReturnValueOnce('item-2');
    vi.mocked(mockSaleRepository.createWithStockValidation).mockResolvedValue(createdSale);

    const result = await useCase.execute({
      userId: 'user-123',
      items: [
        { productId: 'prod-1', quantity: 2 },
        { productId: 'prod-1', quantity: 3 },
      ],
    });

    expect(result).toBe(createdSale);
    expect(mockSaleRepository.createWithStockValidation).toHaveBeenCalledTimes(1);
    expect(mockSaleRepository.createWithStockValidation).toHaveBeenCalledWith({
      id: 'sale-1',
      userId: 'user-123',
      createdAt: expect.any(Date),
      items: [
        { id: 'item-1', productId: 'prod-1', quantity: 2 },
        { id: 'item-2', productId: 'prod-1', quantity: 3 },
      ],
    });
  });

  it('should reject a sale without items', async () => {
    await expect(useCase.execute({
      userId: 'user-123',
      items: [],
    })).rejects.toThrow('Sale must have at least one item');

    expect(mockSaleRepository.createWithStockValidation).not.toHaveBeenCalled();
  });

  it('should reject a sale with non-positive quantity', async () => {
    await expect(useCase.execute({
      userId: 'user-123',
      items: [{ productId: 'prod-1', quantity: 0 }],
    })).rejects.toThrow('Quantity must be positive');

    await expect(useCase.execute({
      userId: 'user-123',
      items: [{ productId: 'prod-1', quantity: -1 }],
    })).rejects.toThrow('Quantity must be positive');

    expect(mockSaleRepository.createWithStockValidation).not.toHaveBeenCalled();
  });

  it('should propagate repository failures', async () => {
    vi.mocked(randomCuid)
      .mockReturnValueOnce('sale-1')
      .mockReturnValueOnce('item-1');
    vi.mocked(mockSaleRepository.createWithStockValidation).mockRejectedValue(
      new Error('Database connection failed')
    );

    await expect(useCase.execute({
      userId: 'user-123',
      items: [{ productId: 'prod-1', quantity: 1 }],
    })).rejects.toThrow('Database connection failed');
  });
});
